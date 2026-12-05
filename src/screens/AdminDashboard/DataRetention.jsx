import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import Cookies from "universal-cookie";
import { toast, Toaster } from "react-hot-toast";
import Style from "../../css/DataRetention.module.css";

const cookies = new Cookies();
const ACTIVE_KEY = "dataRetentionActiveJob";
const AUTO_TRIES = 5;
const ALL = [
  { key: "events", label: "Events" },
  { key: "alarms", label: "Alarms" },
  { key: "trends", label: "Trends" },
  { key: "crashLogs", label: "Crash logs" },
];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function monthAgoIsoDate() {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 10);
}

function authHeaders() {
  return {
    "Content-type": "application/json",
    Authorization: `Bearer ${cookies.get("ddAdminToken")}`,
  };
}

function pct(done, total) {
  if (!total) return done ? 100 : 0;
  return Math.min(100, Math.round((done / total) * 100));
}

function fmt(value) {
  return value ? new Date(value).toLocaleString() : "—";
}

function isTerminal(status) {
  return ["success", "error", "interrupted"].includes(status);
}

function toJobView(run, extra = {}) {
  const progress = run.progress || {};
  const datasets = {};
  Object.entries(progress).forEach(([key, row]) => {
    datasets[key] = {
      label: row.label || key,
      total: row.total || 0,
      done: row.done || 0,
    };
  });
  const status =
    run.status === "success" ? "done" : run.status === "running" || run.status === "queued" ? "running" : "error";
  return {
    id: run._id,
    mode: run.mode,
    status,
    serverStatus: run.status,
    datasets,
    lines: run.lines || [],
    message: run.message || "",
    ...extra,
  };
}

function waitUntilOnline() {
  if (navigator.onLine) return Promise.resolve();
  return new Promise((resolve) => {
    const onOnline = () => {
      window.removeEventListener("online", onOnline);
      resolve();
    };
    window.addEventListener("online", onOnline);
  });
}

async function readSse(response, onEvent) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() || "";
    chunks.forEach((chunk) => {
      if (!chunk.trim()) return;
      let eventName = "message";
      const dataLines = [];
      chunk.split("\n").forEach((line) => {
        if (line.startsWith("event:")) eventName = line.slice(6).trim();
        if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
      });
      if (!dataLines.length) return;
      onEvent(eventName, JSON.parse(dataLines.join("\n")));
    });
  }
}

function DataRetention() {
  const navigate = useNavigate();
  const { adminInfo } = useSelector((state) => state.adminLoginReducer) || {};
  const isSuperAdmin = adminInfo?.data?.userType === "Super-Admin";
  const [before, setBefore] = useState(monthAgoIsoDate());
  const [from, setFrom] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [selected, setSelected] = useState(["events", "alarms", "trends"]);
  const [summary, setSummary] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [dialog, setDialog] = useState(null);
  const [job, setJob] = useState(null);
  const [history, setHistory] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [scheduleForm, setScheduleForm] = useState({
    name: "Monthly archive",
    olderThanDays: 30,
    frequency: "monthly",
    hour: 2,
    weekday: 0,
    monthDay: 1,
  });
  const watchToken = useRef(0);

  const api = useMemo(
    () => `${process.env.REACT_APP_BASE_URL}/api/logger/data-retention`,
    []
  );

  const loadSchedules = async () => {
    try {
      const { data } = await axios.get(`${api}/schedules`, { headers: authHeaders() });
      setSchedules(data.data || []);
    } catch (err) {
      /* ignore */
    }
  };

  const loadHistory = async () => {
    try {
      const { data } = await axios.get(`${api}/runs`, { headers: authHeaders() });
      setHistory(data.data || []);
    } catch (err) {
      /* ignore */
    }
  };

  const applyRun = (run, extra = {}) => {
    setJob((prev) => ({ ...(prev || {}), ...toJobView(run, extra) }));
  };

  const watchRun = async (jobId) => {
    const token = ++watchToken.current;
    const still = () => token === watchToken.current;
    sessionStorage.setItem(ACTIVE_KEY, jobId);
    setBusy(true);
    let autoTries = 0;

    const poll = async () => {
      const { data } = await axios.get(`${api}/runs/${jobId}`, { headers: authHeaders() });
      if (still()) applyRun(data.data);
      return data.data;
    };

    while (still()) {
      if (!navigator.onLine) {
        if (still()) {
          setJob((prev) =>
            prev ? { ...prev, connection: "paused", message: "Paused until the network reconnects" } : prev
          );
        }
        await waitUntilOnline();
        autoTries = 0;
        continue;
      }

      try {
        const response = await fetch(`${api}/runs/${jobId}/events`, {
          headers: { ...authHeaders(), Accept: "text/event-stream" },
        });
        if (!response.ok || !response.body) throw new Error("Could not attach to job");
        autoTries = 0;
        if (still()) {
          setJob((prev) => (prev ? { ...prev, connection: "live" } : prev));
        }
        await readSse(response, (eventName, payload) => {
          if (!still()) return;
          if (eventName === "snapshot") applyRun(payload, { connection: "live" });
          if (eventName === "retry") {
            setJob((prev) =>
              prev
                ? {
                    ...prev,
                    lines: [...(prev.lines || []), `Server retry ${payload.attempt}: ${payload.message}`].slice(-40),
                  }
                : prev
            );
          }
        });
        const snap = await poll();
        if (!still()) return;
        if (isTerminal(snap.status)) {
          sessionStorage.removeItem(ACTIVE_KEY);
          setBusy(false);
          await loadHistory();
          if (snap.status === "success") toast.success(snap.message || "Job finished");
          else toast.error(snap.message || "Job failed");
          return;
        }
        throw new Error("Live connection dropped");
      } catch (err) {
        if (!still()) return;
        if (!navigator.onLine) continue;
        autoTries += 1;
        if (autoTries >= AUTO_TRIES) {
          setJob((prev) =>
            prev
              ? {
                  ...prev,
                  connection: "needs_retry",
                  message: "Auto-retry timed out. Use Retry to reconnect or resume.",
                }
              : prev
          );
          setBusy(false);
          return;
        }
        setJob((prev) =>
          prev
            ? {
                ...prev,
                connection: "retrying",
                message: `Connection lost. Auto-retry ${autoTries}/${AUTO_TRIES}…`,
              }
            : prev
        );
        await new Promise((resolve) => setTimeout(resolve, Math.min(15000, 2000 * autoTries)));
      }
    }
  };

  const retryJob = async (id) => {
    const jobId = id || job?.id;
    if (!jobId) return;
    try {
      const { data } = await axios.get(`${api}/runs/${jobId}`, { headers: authHeaders() });
      const current = data.data;
      if (current.status === "running" || current.status === "queued") {
        toast.success("Reconnecting to the running job");
        return watchRun(current._id);
      }
      const retried = await axios.post(`${api}/runs/${jobId}/retry`, {}, { headers: authHeaders() });
      const nextId = retried.data.data.jobId;
      toast.success("Retry started on the server");
      return watchRun(nextId);
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Retry failed");
    }
  };

  useEffect(() => {
    if (adminInfo && !isSuperAdmin) navigate("/adminDashboard");
  }, [adminInfo, isSuperAdmin, navigate]);

  useEffect(() => {
    if (!isSuperAdmin) return;
    loadSchedules();
    loadHistory();
    const saved = sessionStorage.getItem(ACTIVE_KEY);
    if (saved) watchRun(saved);
  }, [isSuperAdmin, api]);

  if (adminInfo && !isSuperAdmin) return null;

  const toggle = (key) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const loadSummary = async () => {
    if (!before) return toast.error("Choose a cutoff date");
    if (!selected.length) return toast.error("Select at least one dataset");
    setBusy(true);
    setPreview({
      status: "running",
      current: "Connecting…",
      rows: selected.map((key) => ({
        key,
        label: ALL.find((item) => item.key === key)?.label || key,
        status: "queued",
      })),
    });
    try {
      const params = new URLSearchParams({
        before: `${before}T00:00:00.000Z`,
        datasets: selected.join(","),
        stream: "1",
      });
      if (from) params.set("from", `${from}T00:00:00.000Z`);
      if (deviceId.trim()) params.set("deviceId", deviceId.trim());
      const response = await fetch(`${api}/summary?${params.toString()}`, {
        headers: { ...authHeaders(), Accept: "text/event-stream" },
      });
      if (!response.ok || !response.body) {
        throw new Error("Could not start count");
      }
      let finalRows = [];
      await readSse(response, (eventName, payload) => {
        if (eventName === "start") {
          setPreview((prev) =>
            prev ? { ...prev, current: "Counting matching rows in MongoDB…" } : prev
          );
        }
        if (eventName === "counting") {
          setPreview((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              current: payload.message,
              rows: prev.rows.map((row) =>
                row.key === payload.key ? { ...row, status: "counting" } : row
              ),
            };
          });
        }
        if (eventName === "row") {
          finalRows = [...finalRows.filter((row) => row.key !== payload.key), payload];
          setPreview((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              current: `${payload.label} counted`,
              rows: prev.rows.map((row) =>
                row.key === payload.key ? { ...payload, status: "done" } : row
              ),
            };
          });
        }
        if (eventName === "done") {
          finalRows = payload.rows || finalRows;
          setPreview((prev) =>
            prev ? { ...prev, status: "done", current: "Counts ready" } : prev
          );
        }
        if (eventName === "error") {
          setPreview((prev) =>
            prev ? { ...prev, status: "error", current: payload.message } : prev
          );
        }
      });
      setSummary({ rows: finalRows });
    } catch (err) {
      setPreview((prev) =>
        prev ? { ...prev, status: "error", current: err.message } : prev
      );
      toast.error(err.message || "Could not load counts");
    } finally {
      setBusy(false);
    }
  };

  const run = async (mode) => {
    if (!before) return toast.error("Choose a cutoff date");
    if (!selected.length) return toast.error("Select at least one dataset");
    if (mode === "delete" && confirm !== "DELETE") {
      return toast.error("Type DELETE in the confirm field first");
    }
    const labels = selected
      .map((key) => ALL.find((item) => item.key === key)?.label || key)
      .join(", ");
    const matching = (summary?.rows || [])
      .filter((row) => selected.includes(row.key))
      .reduce((sum, row) => sum + Number(row.matchCount || 0), 0);
    const matchText = matching
      ? `${matching.toLocaleString()} matching rows`
      : "matching rows";
    setDialog({
      kind: mode,
      title: mode === "archive" ? "Transfer to archive?" : "Delete permanently?",
      body:
        mode === "archive"
          ? `This will copy ${matchText} from ${labels} into archive collections, then remove them from live. The job keeps running on the server even if you leave this page.`
          : `This will permanently delete ${matchText} from ${labels}. This cannot be undone.`,
      confirmLabel: mode === "archive" ? "Start transfer" : "Delete now",
      danger: mode === "delete",
    });
  };

  const startRun = async (mode) => {
    setDialog(null);
    setBusy(true);
    setJob({
      mode,
      status: "running",
      serverStatus: "running",
      connection: "live",
      lines: ["Starting job on the server…"],
      datasets: selected.reduce((acc, key) => {
        acc[key] = { label: ALL.find((item) => item.key === key)?.label || key, total: 0, done: 0 };
        return acc;
      }, {}),
    });

    try {
      const { data } = await axios.post(
        `${api}/run`,
        {
          mode,
          datasets: selected,
          before: `${before}T00:00:00.000Z`,
          from: from ? `${from}T00:00:00.000Z` : "",
          deviceId: deviceId.trim(),
          confirm: mode === "delete" ? confirm : "",
        },
        { headers: authHeaders() }
      );
      await watchRun(data.data.jobId);
    } catch (err) {
      setJob((prev) =>
        prev
          ? {
              ...prev,
              status: "error",
              connection: "needs_retry",
              message: err?.response?.data?.message || err.message,
              lines: [...(prev.lines || []), err.message],
            }
          : prev
      );
      toast.error(err?.response?.data?.message || err.message || "Job failed");
      setBusy(false);
    }
  };

  const saveSchedule = async () => {
    if (!selected.length) return toast.error("Select at least one dataset");
    try {
      await axios.post(
        `${api}/schedules`,
        {
          ...scheduleForm,
          datasets: selected,
          deviceId: deviceId.trim(),
        },
        { headers: authHeaders() }
      );
      toast.success("Schedule saved. The server will run it in India time.");
      await loadSchedules();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not save schedule");
    }
  };

  const toggleSchedule = async (item) => {
    try {
      await axios.put(
        `${api}/schedules/${item._id}`,
        { enabled: !item.enabled },
        { headers: authHeaders() }
      );
      await loadSchedules();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not update schedule");
    }
  };

  const removeSchedule = (item) => {
    setDialog({
      kind: "removeSchedule",
      title: "Remove schedule?",
      body: `“${item.name}” will stop running. Past transfer history is kept.`,
      confirmLabel: "Remove schedule",
      danger: true,
      scheduleItem: item,
    });
  };

  const confirmDialog = async () => {
    if (!dialog) return;
    if (dialog.kind === "removeSchedule") {
      const item = dialog.scheduleItem;
      setDialog(null);
      try {
        await axios.delete(`${api}/schedules/${item._id}`, { headers: authHeaders() });
        await loadSchedules();
      } catch (err) {
        toast.error(err?.response?.data?.message || "Could not remove schedule");
      }
      return;
    }
    await startRun(dialog.kind);
  };

  const connectionLabel =
    job?.connection === "paused"
      ? "Network offline — paused until you reconnect"
      : job?.connection === "retrying"
      ? job.message
      : job?.connection === "needs_retry"
      ? job.message || "Auto-retry timed out"
      : job?.status === "running"
      ? "Live on the server — closing this tab will not stop the job"
      : job?.message || "";

  return (
    <>
      <Toaster />
      <div className={Style.page}>
        <div className={Style.card}>
          <p className={Style.eyebrow}>Super Admin</p>
          <h1 className={Style.title}>Archive device logs</h1>
          <p className={Style.subtitle}>
            Transfer and delete run on the server and are saved in history.
            If the browser loses network, watching pauses and auto-retries;
            the job itself keeps going.
          </p>

          <div className={Style.grid}>
            <div className={Style.field}>
              <label>Older than (cutoff)</label>
              <input
                className={Style.input}
                type="date"
                value={before}
                onChange={(e) => setBefore(e.target.value)}
              />
            </div>
            <div className={Style.field}>
              <label>From date (optional range start)</label>
              <input
                className={Style.input}
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
            <div className={Style.field}>
              <label>Device ID (optional)</label>
              <input
                className={Style.input}
                value={deviceId}
                placeholder="All devices"
                onChange={(e) => setDeviceId(e.target.value)}
              />
            </div>
            <div className={Style.field}>
              <label>Permanent delete confirm</label>
              <input
                className={Style.input}
                value={confirm}
                placeholder="Type DELETE only for destroy"
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
          </div>

          <div className={Style.checks}>
            {ALL.map((item) => (
              <label key={item.key} className={Style.check}>
                <input
                  type="checkbox"
                  checked={selected.includes(item.key)}
                  onChange={() => toggle(item.key)}
                />
                {item.label}
              </label>
            ))}
          </div>

          <div className={Style.actions}>
            <button type="button" className={Style.primary} disabled={busy} onClick={loadSummary}>
              {preview?.status === "running" ? "Calculating…" : "Preview counts"}
            </button>
            <button type="button" className={Style.ghost} disabled={busy} onClick={() => run("archive")}>
              Transfer to archive
            </button>
            <button type="button" className={Style.danger} disabled={busy} onClick={() => run("delete")}>
              Delete permanently
            </button>
          </div>

          {preview ? (
            <div className={Style.previewBox}>
              <p className={Style.previewStatus}>
                {preview.status === "running" ? <span className={Style.spinner} /> : null}
                {preview.current}
              </p>
              {preview.rows.map((row) => (
                <div key={row.key} className={Style.progressRow}>
                  <div className={Style.progressMeta}>
                    <span>{row.label}</span>
                    <span>
                      {row.status === "counting"
                        ? "Calculating…"
                        : row.status === "done"
                        ? `${Number(row.matchCount || 0).toLocaleString()} matching / ${Number(
                            row.liveTotal || 0
                          ).toLocaleString()} live`
                        : "Waiting"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {job ? (
            <div className={Style.progressBox}>
              <p className={Style.progressTitle}>
                {job.status === "running"
                  ? job.mode === "archive"
                    ? "Transfer in progress…"
                    : "Delete in progress…"
                  : job.status === "done"
                  ? "Job completed"
                  : "Job stopped"}
              </p>
              {connectionLabel ? (
                <div className={Style.reconnect}>
                  <span>{connectionLabel}</span>
                  {job.connection === "needs_retry" || job.status === "error" ? (
                    <button type="button" className={Style.tiny} onClick={retryJob}>
                      Retry
                    </button>
                  ) : null}
                </div>
              ) : null}
              {Object.entries(job.datasets || {}).map(([key, row]) => (
                <div key={key} className={Style.progressRow}>
                  <div className={Style.progressMeta}>
                    <span>{row.label}</span>
                    <span>
                      {Number(row.done || 0).toLocaleString()} / {Number(row.total || 0).toLocaleString()} (
                      {pct(row.done, row.total)}%)
                    </span>
                  </div>
                  <div className={Style.bar}>
                    <div className={Style.barFill} style={{ width: `${pct(row.done, row.total)}%` }} />
                  </div>
                </div>
              ))}
              <div className={Style.log}>
                {(job.lines || []).slice().reverse().map((line, index) => (
                  <div key={`${line}-${index}`}>{line}</div>
                ))}
              </div>
            </div>
          ) : null}

          {summary?.rows?.length ? (
            <table className={Style.table}>
              <thead>
                <tr>
                  <th>Dataset</th>
                  <th>Live total</th>
                  <th>Matching</th>
                  <th>Already archived</th>
                  <th>Oldest match</th>
                </tr>
              </thead>
              <tbody>
                {summary.rows.map((row) => (
                  <tr key={row.key}>
                    <td>{row.label}</td>
                    <td>{row.liveTotal}</td>
                    <td>{row.matchCount}</td>
                    <td>{row.archiveCount}</td>
                    <td>{row.oldest ? new Date(row.oldest).toLocaleString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}

          <div className={Style.history}>
            <h2>Transfer history</h2>
            <p className={Style.subtitle}>
              Manual and scheduled runs are kept here, including retries.
            </p>
            {history.length ? (
              <table className={Style.table}>
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Type</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Result</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((row) => (
                    <tr key={row._id}>
                      <td>{fmt(row.startedAt || row.createdAt)}</td>
                      <td>{row.mode === "archive" ? "Transfer" : "Delete"}</td>
                      <td>{row.source === "schedule" ? "Schedule" : "Manual"}</td>
                      <td className={row.status === "success" ? Style.ok : row.status === "running" ? "" : Style.bad}>
                        {row.status}
                      </td>
                      <td>
                        {(row.results || [])
                          .map((item) => `${item.label}: ${item.deleted || 0}`)
                          .join(" · ") || row.message || "—"}
                      </td>
                      <td>
                        {row.status === "running" ? (
                          <button type="button" className={Style.tiny} onClick={() => watchRun(row._id)}>
                            Watch
                          </button>
                        ) : row.status === "error" || row.status === "interrupted" ? (
                          <button type="button" className={Style.tiny} onClick={() => retryJob(row._id)}>
                            Retry
                          </button>
                        ) : (
                          <button type="button" className={Style.tiny} onClick={() => setJob(toJobView(row))}>
                            View
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className={Style.note}>No runs yet. Transfer or delete to create the first history row.</p>
            )}
          </div>

          <div className={Style.schedule}>
            <h2>Scheduled transfer</h2>
            <p className={Style.subtitle}>
              This does not write Linux crontab. Super Admin saves a job here;
              the backend checks every minute and runs archive in India time.
              Scheduled jobs can only <b>transfer</b>, never delete.
            </p>
            <div className={Style.grid}>
              <div className={Style.field}>
                <label>Schedule name</label>
                <input
                  className={Style.input}
                  value={scheduleForm.name}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, name: e.target.value })}
                />
              </div>
              <div className={Style.field}>
                <label>Move data older than (days)</label>
                <input
                  className={Style.input}
                  type="number"
                  min="7"
                  value={scheduleForm.olderThanDays}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, olderThanDays: Number(e.target.value) })
                  }
                />
              </div>
              <div className={Style.field}>
                <label>Frequency</label>
                <select
                  className={Style.input}
                  value={scheduleForm.frequency}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, frequency: e.target.value })}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div className={Style.field}>
                <label>Hour (IST)</label>
                <input
                  className={Style.input}
                  type="number"
                  min="0"
                  max="23"
                  value={scheduleForm.hour}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, hour: Number(e.target.value) })
                  }
                />
              </div>
              {scheduleForm.frequency === "weekly" ? (
                <div className={Style.field}>
                  <label>Weekday</label>
                  <select
                    className={Style.input}
                    value={scheduleForm.weekday}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, weekday: Number(e.target.value) })
                    }
                  >
                    {WEEKDAYS.map((day, index) => (
                      <option key={day} value={index}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
              {scheduleForm.frequency === "monthly" ? (
                <div className={Style.field}>
                  <label>Day of month</label>
                  <input
                    className={Style.input}
                    type="number"
                    min="1"
                    max="28"
                    value={scheduleForm.monthDay}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, monthDay: Number(e.target.value) })
                    }
                  />
                </div>
              ) : null}
            </div>
            <div className={Style.actions}>
              <button type="button" className={Style.ghost} disabled={busy} onClick={saveSchedule}>
                Save archive schedule
              </button>
            </div>
            <div className={Style.scheduleList}>
              {schedules.map((item) => (
                <div key={item._id} className={Style.scheduleItem}>
                  <div className={Style.scheduleTop}>
                    <div>
                      <p className={Style.scheduleName}>{item.name}</p>
                      <p className={Style.scheduleMeta}>
                        {item.enabled ? "Enabled" : "Paused"} · {item.frequency} at {item.hour}:00 IST
                        {item.frequency === "weekly" ? ` · ${WEEKDAYS[item.weekday]}` : ""}
                        {item.frequency === "monthly" ? ` · day ${item.monthDay}` : ""} · older than{" "}
                        {item.olderThanDays} days · {(item.datasets || []).join(", ")}
                        <br />
                        Next: {fmt(item.nextRunAt)} · Last: {fmt(item.lastRunAt)}
                        {item.lastRunStatus ? (
                          <span className={item.lastRunStatus === "success" ? Style.ok : Style.bad}>
                            {" "}
                            ({item.lastRunStatus}
                            {item.lastRunMessage ? `: ${item.lastRunMessage}` : ""})
                          </span>
                        ) : null}
                      </p>
                    </div>
                    <div className={Style.actions}>
                      <button type="button" className={Style.tiny} onClick={() => toggleSchedule(item)}>
                        {item.enabled ? "Pause" : "Enable"}
                      </button>
                      <button type="button" className={Style.tiny} onClick={() => removeSchedule(item)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {dialog ? (
        <div className={Style.overlay} onClick={() => setDialog(null)}>
          <div
            className={Style.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="retention-dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            <p className={Style.modalEyebrow}>Please confirm</p>
            <h2 id="retention-dialog-title" className={Style.modalTitle}>
              {dialog.title}
            </h2>
            <p className={Style.modalBody}>{dialog.body}</p>
            <div className={Style.modalActions}>
              <button type="button" className={Style.ghost} onClick={() => setDialog(null)}>
                Cancel
              </button>
              <button
                type="button"
                className={dialog.danger ? Style.danger : Style.primary}
                onClick={confirmDialog}
              >
                {dialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default DataRetention;
