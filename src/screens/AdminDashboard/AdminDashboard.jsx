import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MoreVertical, RefreshCw } from "lucide-react";
import {
  getDeviceCensusAction,
  getSoldDemoDataAction,
} from "../../store/action/AdminDashboard";
import Style from "../../css/AdminDashboard.module.css";

function n(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function formatNumber(value) {
  return n(value).toLocaleString("en-IN");
}

const ACTIVE_WINDOWS = [
  { key: "last24h", label: "Last 24 hours", hint: "Seen in the last 24 hours" },
  { key: "thisWeek", label: "This week", hint: "Seen in the last 7 days" },
  { key: "thisMonth", label: "This month", hint: "Seen in the last 30 days" },
];

function ActiveKpiCard({ census, busy }) {
  const [windowKey, setWindowKey] = useState("last24h");
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef(null);
  const selected =
    ACTIVE_WINDOWS.find((item) => item.key === windowKey) || ACTIVE_WINDOWS[0];
  const value = census?.live?.[selected.key];

  useEffect(() => {
    const onClick = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <article className={Style.kpi} ref={wrapRef}>
      <div className={Style.kpiHead}>
        <p className={Style.kpiLabel}>Active</p>
        <button
          type="button"
          className={`${Style.kebab} ${menuOpen ? Style.kebabOpen : ""}`}
          aria-label="Change active window"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <MoreVertical size={16} />
        </button>
      </div>
      {menuOpen ? (
        <div className={Style.kpiMenu} role="menu">
          {ACTIVE_WINDOWS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`${Style.kpiMenuItem} ${
                item.key === windowKey ? Style.kpiMenuItemActive : ""
              }`}
              onClick={() => {
                setWindowKey(item.key);
                setMenuOpen(false);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
      <p className={Style.kpiValue}>
        {busy && value == null ? "—" : formatNumber(value)}
      </p>
      <p className={Style.kpiHint}>{selected.hint}</p>
    </article>
  );
}

function share(part, total) {
  if (!total) return "0%";
  return `${Math.round((n(part) / n(total)) * 100)}%`;
}

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { data: inventoryData, error: inventoryError } = useSelector(
    (state) => state.getDemoSoldDataReducer
  );
  const [census, setCensus] = useState(null);
  const [censusError, setCensusError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadStats = useCallback(async () => {
    setBusy(true);
    setCensusError("");
    try {
      const result = await dispatch(getDeviceCensusAction());
      setCensus(result);
      await dispatch(getSoldDemoDataAction());
    } catch (err) {
      setCensusError(
        err?.response?.data?.message || err.message || "Failed to load census"
      );
    } finally {
      setBusy(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const kpis = [
    {
      label: "Unique device IDs",
      value: census?.totalUniqueDeviceIds,
      hint: "Distinct IDs in live device status",
    },
    {
      label: "Locked devices",
      value: census?.lockedDevices,
      hint: "Registered devices currently locked",
    },
    {
      label: "Unlocked devices",
      value: census?.unlockedDevices,
      hint: "Registered devices currently unlocked",
    },
    {
      label: "16-character IDs",
      value: census?.deviceIdsLength16,
      hint: "Typical field ventilator ID length",
    },
    {
      label: "Registered devices",
      value: census?.registeredUniqueDeviceIds,
      hint: "Hospital registration records",
    },
  ];

  const inventory = [
    {
      name: "AgVa Pro",
      row:
        inventoryData?.agvaProData?.[0] ||
        inventoryData?.data?.agvaProData?.[0],
    },
    {
      name: "Suction",
      row:
        inventoryData?.suctionData?.[0] ||
        inventoryData?.data?.suctionData?.[0],
    },
  ].filter((item) => item.row);

  const error = censusError || inventoryError;
  const lengthRows = census?.byIdLength
    ? Object.entries(census.byIdLength)
        .map(([len, count]) => ({ len: Number(len), count }))
        .sort((a, b) => b.count - a.count)
    : [];

  return (
    <div className={Style.page}>
      <header className={Style.header}>
        <div>
          <p className={Style.eyebrow}>Super admin</p>
          <h1 className={Style.title}>Operations overview</h1>
          <p className={Style.subtitle}>
            Counts unique device IDs from live status. The old 175 figure was
            AgVa Pro production rows / an hourly trend snapshot, not every
            device in the field.
          </p>
        </div>
        <button
          type="button"
          className={Style.refresh}
          onClick={loadStats}
          disabled={busy}
        >
          <RefreshCw size={15} />
          {busy ? "Loading…" : "Refresh"}
        </button>
      </header>

      {error ? <p className={Style.error}>{String(error)}</p> : null}

      <section className={Style.kpiGrid}>
        <article className={Style.kpi}>
          <p className={Style.kpiLabel}>{kpis[0].label}</p>
          <p className={Style.kpiValue}>
            {busy && kpis[0].value == null ? "—" : formatNumber(kpis[0].value)}
          </p>
          <p className={Style.kpiHint}>{kpis[0].hint}</p>
        </article>
        <ActiveKpiCard census={census} busy={busy} />
        {kpis.slice(1).map((kpi) => (
          <article className={Style.kpi} key={kpi.label}>
            <p className={Style.kpiLabel}>{kpi.label}</p>
            <p className={Style.kpiValue}>
              {busy && kpi.value == null ? "—" : formatNumber(kpi.value)}
            </p>
            <p className={Style.kpiHint}>{kpi.hint}</p>
          </article>
        ))}
      </section>

      <section className={Style.panel} style={{ marginBottom: "1.15rem" }}>
        <div className={Style.panelHead}>
          <h2 className={Style.panelTitle}>Devices by product</h2>
          <p className={Style.panelHint}>
            Unique deviceId count grouped by product code. Production unique
            IDs: {formatNumber(census?.productionUniqueDeviceIds)}. Offline:{" "}
            {formatNumber(census?.live?.offline)}. Standby:{" "}
            {formatNumber(census?.live?.standby)}.
          </p>
        </div>
        {census?.byProduct?.length ? (
          <table className={Style.table}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Code</th>
                <th>Unique device IDs</th>
              </tr>
            </thead>
            <tbody>
              {census.byProduct.map((row) => (
                <tr key={row.code}>
                  <td className={Style.product}>{row.name}</td>
                  <td className={Style.muted}>{row.code}</td>
                  <td>{formatNumber(row.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={Style.empty}>
            {busy ? "Counting device IDs…" : "No device status records yet."}
          </p>
        )}
      </section>

      <section className={Style.panel} style={{ marginBottom: "1.15rem" }}>
        <div className={Style.panelHead}>
          <h2 className={Style.panelTitle}>Device ID length</h2>
          <p className={Style.panelHint}>
            How many unique IDs exist at each character length. Field Mini /
            Pro IDs are typically 16 characters.
          </p>
        </div>
        {lengthRows.length ? (
          <table className={Style.table}>
            <thead>
              <tr>
                <th>ID length</th>
                <th>Unique devices</th>
              </tr>
            </thead>
            <tbody>
              {lengthRows.map((row) => (
                <tr key={row.len}>
                  <td className={Style.product}>{row.len} characters</td>
                  <td>{formatNumber(row.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={Style.empty}>
            {busy ? "Checking ID lengths…" : "No device IDs to measure."}
          </p>
        )}
      </section>

      <section className={Style.panel}>
        <div className={Style.panelHead}>
          <h2 className={Style.panelTitle}>Production inventory mix</h2>
          <p className={Style.panelHint}>
            Demo / sold / in-house rows in production records — not the same
            as unique devices in the field.
          </p>
        </div>
        {inventory.length ? (
          <table className={Style.table}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Total</th>
                <th>Demo</th>
                <th>Sold</th>
                <th>In house</th>
                <th>Mix</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map(({ name, row }) => {
                const total = n(row.totalCount);
                const demo = n(row.demoCount);
                const sold = n(row.soldCount);
                const house = n(row.inHouseCount);
                return (
                  <tr key={name}>
                    <td className={Style.product}>{name}</td>
                    <td>{formatNumber(total)}</td>
                    <td>
                      {formatNumber(demo)}
                      <span className={Style.muted}> · {share(demo, total)}</span>
                    </td>
                    <td>
                      {formatNumber(sold)}
                      <span className={Style.muted}> · {share(sold, total)}</span>
                    </td>
                    <td>
                      {formatNumber(house)}
                      <span className={Style.muted}> · {share(house, total)}</span>
                    </td>
                    <td>
                      <div className={Style.bar}>
                        <span
                          className={Style.barDemo}
                          style={{ width: share(demo, total) }}
                        />
                        <span
                          className={Style.barSold}
                          style={{ width: share(sold, total) }}
                        />
                        <span
                          className={Style.barHouse}
                          style={{ width: share(house, total) }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className={Style.empty}>
            {busy ? "Loading inventory…" : "No production inventory counts yet."}
          </p>
        )}
      </section>
    </div>
  );
};

export default AdminDashboard;
