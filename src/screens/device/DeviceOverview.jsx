import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast, Toaster } from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { Button, Modal } from "flowbite-react";
import { io } from "socket.io-client";
import {
  Activity,
  ArrowLeft,
  Clock,
  CreditCard,
  HeartPulse,
  History,
  Info,
  Loader2,
  Lock,
  MapPin,
  Radio,
  Stethoscope,
  Unlock,
  UserPlus,
  Wrench,
} from "lucide-react";
import {
  getSingleDeviceIdDetails,
  postLockToDeviceIdAction,
  updatePaymentLockStatusAction,
} from "../../store/action/DeviceAction";
import Otpinput from "../auth/OtpInput";
import shield from "../../assets/icons/shield.png";
import Style from "../../css/DevicePage.module.css";

const displayValue = (value) => {
  if (value == null || value === "" || value === "NA") return "—";
  return value;
};

function parseDuration(value) {
  if (value == null || value === "" || value === "NA") return null;
  const raw = String(value).trim();
  const colon = raw.match(/^(\d+):(\d+):(\d+)$/);
  if (colon) {
    return { hrs: Number(colon[1]), mins: Number(colon[2]), secs: Number(colon[3]) };
  }
  const labeled = raw.match(
    /(\d+)\s*(?:hrs?|hours?)[^\d]*(\d+)\s*(?:mins?|minutes?)[^\d]*(\d+)\s*(?:secs?|seconds?)?/i
  );
  if (labeled) {
    return { hrs: Number(labeled[1]), mins: Number(labeled[2]), secs: Number(labeled[3]) };
  }
  return null;
}

function DurationValue({ value, fallback }) {
  const parts = parseDuration(value);
  if (!parts) {
    return <strong>{fallback || displayValue(value)}</strong>;
  }
  return (
    <span className={Style.doDuration}>
      <span>
        <b>{parts.hrs}</b> Hrs
      </span>
      <span>
        <b>{parts.mins}</b> Mins
      </span>
      <span>
        <b>{parts.secs}</b> Secs
      </span>
    </span>
  );
}

function StatusBadge({ status }) {
  const key = String(status || "").toUpperCase();
  if (key === "ACTIVE") {
    return (
      <span className={`${Style.dsStatus} ${Style.dsStatusActive}`}>
        <span className={Style.dsStatusDot} />
        Active
      </span>
    );
  }
  if (key === "STANDBY") {
    return (
      <span className={`${Style.dsStatus} ${Style.dsStatusStandby}`}>
        <span className={Style.dsStatusDot} />
        Standby
      </span>
    );
  }
  return (
    <span className={`${Style.dsStatus} ${Style.dsStatusOffline}`}>
      <span className={Style.dsStatusDot} />
      Offline
    </span>
  );
}

function formatLastSeen(lastActive) {
  if (!lastActive || lastActive === "--") return "No recent telemetry";
  return `Last seen ${lastActive}`;
}

function ActionTile({ to, onClick, label, icon, tone, disabled }) {
  const className = `${Style.doTile} ${tone ? Style[tone] : ""} ${
    disabled ? Style.doTileDisabled : ""
  }`;
  const content = (
    <>
      <span className={Style.doTileIcon}>{icon}</span>
      <span className={Style.doTileLabel}>{label}</span>
    </>
  );

  if (to && !disabled) {
    return (
      <Link to={to} className={className} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      disabled={disabled}
    >
      {content}
    </button>
  );
}

function DeviceOverview() {
  const serverUrl = `${process.env.REACT_APP_BASE_URL}/`;
  const socketRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    socketRef.current = io(serverUrl, {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });
    return () => {
      socketRef.current?.disconnect();
    };
  }, [serverUrl]);

  const getAllSectionByDeviceId = useSelector(
    (state) => state.getAllSectionByDeviceId
  );
  const { loading, data, error } = getAllSectionByDeviceId;
  const overviewData = data && data.data;

  const adminLoginReducer = useSelector((state) => state.adminLoginReducer);
  const { adminInfo } = adminLoginReducer;
  const adminProfile = adminInfo && adminInfo.data && adminInfo.data.userType;

  const projectName = searchParams.get("projectName");
  const listCode = searchParams.get("code");
  const projectKey = searchParams.get("projectCode") || searchParams.get("code");
  const deviceid = searchParams.get("DeviceId");
  const page = searchParams.get("page");

  const status = overviewData?.liveStatus || overviewData?.message;
  const lastHours = overviewData && overviewData.last_hours;
  const totalHours = overviewData && overviewData.total_hours;
  const health = overviewData && overviewData.health;
  const address = overviewData && overviewData.address;
  const isLocked = overviewData?.isLocked;
  const lockedStatus = overviewData?.lockedStatus;
  const paymentDoneInPercent = overviewData?.paymentDoneInPercent;
  const kioskSupported = overviewData?.kioskSupported === true;
  const isRegistered = overviewData?.isRegistered !== false && !!overviewData?._id;
  const shownDeviceId = overviewData?.DeviceId || deviceid;
  const canLockAndPayment = adminProfile === "Super-Admin" || adminProfile === "Admin";
  const canViewLockStatus =
    canLockAndPayment || adminProfile === "Marketing-Admin";

  const [optimisticLockStatus, setOptimisticLockStatus] = useState(null);
  const [lockBusy, setLockBusy] = useState(false);
  const [openModal, setOpenModal] = useState();
  const [state, setState] = useState({ otp: null });
  const props = { openModal, setOpenModal };

  const alertHandel = (e) => {
    e.preventDefault();
    toast.error("Device Inactive");
  };

  const handleLive = (e) => {
    e.preventDefault();
    navigate(
      `/live?code=${projectKey}&projectName=${projectName}&DeviceId=${deviceid}`
    );
  };

  useEffect(() => {
    if (deviceid) {
      dispatch(getSingleDeviceIdDetails(deviceid, projectKey));
    }
  }, [dispatch, deviceid, projectKey]);

  const handlePaymentStatusClick = async () => {
    const current = Number(paymentDoneInPercent);
    const next = current === 100 ? "0" : "100";
    await dispatch(updatePaymentLockStatusAction(deviceid, next, projectKey));
    const emitStatus = () => {
      socketRef.current?.emit("ReactRequestForPaymentStatus", deviceid);
      socketRef.current?.emit("DeviceRequestForPaymentStatus", deviceid);
    };
    if (socketRef.current?.connected) emitStatus();
    else socketRef.current?.once("connect", emitStatus);
  };

  const [kioskEnabled, setKioskEnabled] = useState(
    () => sessionStorage.getItem(`kiosk:${deviceid}`) === "1"
  );

  const handleKioskClick = () => {
    const next = !kioskEnabled;
    const command = next ? "Hide Bar" : "Unhide Bar";
    socketRef.current?.emit("ReactSendingCommand", `${deviceid}^${command}`);
    sessionStorage.setItem(`kiosk:${deviceid}`, next ? "1" : "0");
    setKioskEnabled(next);
    toast.success(next ? "Kiosk enabled" : "Kiosk disabled");
  };

  const handleBackBtn = () => {
    const fromSummary = searchParams.get("from") === "summary";
    const summaryCodes = ["002", "003", "004", "005", "006", "007", "008"];
    const openSummary = (key, label) => {
      navigate(
        `/newDevice?code=${listCode}&name=${encodeURIComponent(
          label || "AgVa Pro"
        )}&projectCode=${key}&page=${page || 1}`
      );
    };

    if (adminProfile === "Assistant") {
      window.history.go(-1);
      return;
    }
    if (projectKey === "009") {
      navigate(`/salesSideBar?name=AgVa Pro ATP&projectCode=008`);
      return;
    }
    if (projectKey === "008" && !fromSummary) {
      navigate(
        `/agvaMinidevice?code=${listCode}&name=${projectName}&projectCode=${projectKey}&page=${page}`
      );
      return;
    }
    if (fromSummary || summaryCodes.includes(projectKey)) {
      openSummary(projectKey, projectName);
      return;
    }
    openSummary("008", projectName || "AgVa Pro");
  };

  const getCurrentStatus = () => {
    if (optimisticLockStatus) return optimisticLockStatus;
    if (lockedStatus) return lockedStatus;
    return isLocked ? "Locked" : "Unlocked";
  };

  useEffect(() => {
    if (lockedStatus && (lockedStatus === "Locked" || lockedStatus === "Unlocked")) {
      setOptimisticLockStatus(null);
    }
  }, [lockedStatus]);

  const handelLock = async () => {
    const currentState = getCurrentStatus();
    let email = "masoom@agvahealthtech.com";
    let nextState = null;
    let isLockedValue = null;
    let isPaymentDoneValue = null;

    switch (currentState) {
      case "Locked":
      case "Lock Pending":
        nextState = "Unlock Pending";
        isLockedValue = false;
        isPaymentDoneValue = "true";
        break;
      case "Unlocked":
      case "Unlock Pending":
      default:
        nextState = "Lock Pending";
        isLockedValue = true;
        isPaymentDoneValue = "false";
        break;
    }

    setOptimisticLockStatus(nextState);
    setLockBusy(true);
    toast.success(
      nextState === "Unlock Pending"
        ? "Device unlock request has been sent successfully"
        : "Device lock request has been sent successfully"
    );

    try {
      await dispatch(
        postLockToDeviceIdAction({
          DeviceId: deviceid,
          isPaymentDone: isPaymentDoneValue,
          isLocked: isLockedValue,
          lockedStatus: nextState,
          email,
          socket: socketRef.current,
        })
      );
      setTimeout(() => {
        dispatch(getSingleDeviceIdDetails(deviceid, projectKey));
      }, 500);
    } catch (err) {
      setOptimisticLockStatus(null);
      toast.error(
        err?.response?.data?.message || "Failed to update device lock status"
      );
      dispatch(getSingleDeviceIdDetails(deviceid, projectKey));
    } finally {
      setLockBusy(false);
    }
  };

  const handleSubmitOtp = (e) => {
    e.preventDefault();
    if (!state.otp) {
      toast.error("Enter OTP");
    }
  };

  const lockState = getCurrentStatus();
  const lockClass =
    lockState === "Locked"
      ? Style.doToneDanger
      : lockState === "Unlocked"
      ? Style.doToneSuccess
      : Style.doTonePending;
  const paymentClass =
    paymentDoneInPercent === 100 || paymentDoneInPercent === "100"
      ? Style.doToneSuccess
      : paymentDoneInPercent === 0 || paymentDoneInPercent === "0"
      ? Style.doToneDanger
      : "";
  const monitorPath =
    projectKey === "003" ||
    projectKey === "004" ||
    projectKey === "007" ||
    projectKey === "008"
      ? `/newDeviceEvents?code=${projectKey}&projectName=${projectName}&DeviceId=${deviceid}&projectCode=${projectKey}`
      : `/deviceEvents?projectCode=009&projectName=${projectName}&DeviceId=${deviceid}`;

  return (
    <div className={Style.dsPage}>
      <Toaster />
      <div className={Style.dsInner}>
        <header className={Style.dsHeader}>
          <div className={Style.dsHeaderLeft}>
            <button
              type="button"
              className={Style.dsBackBtn}
              onClick={handleBackBtn}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className={Style.dsTitle}>Device Overview</h1>
              <p className={Style.dsSubtitle}>
                Live status, lock control, and device records
              </p>
            </div>
          </div>
          <div className={Style.doHeaderMeta}>
            {projectName ? (
              <span className={Style.dsProjectChip}>{projectName}</span>
            ) : null}
            {overviewData && !isRegistered ? (
              <span className={Style.doUnregisteredChip}>Not registered</span>
            ) : null}
          </div>
        </header>

        <section className={Style.dsCard}>
          {loading && !overviewData ? (
            <div className={Style.dsEmpty}>
              <Loader2 size={22} className={Style.dsSpinner} />
              Loading device…
            </div>
          ) : (
            <>
              <div className={Style.doIdentity}>
                <div>
                  <span className={Style.doLabel}>Device ID</span>
                  <p className={Style.doDeviceId}>{shownDeviceId || "—"}</p>
                </div>
                <div>
                  <div className={Style.doIdentityBadges}>
                    <StatusBadge status={status} />
                    <span
                      className={`${Style.dsStatus} ${
                        lockState === "Locked" || lockState === "Lock Pending"
                          ? Style.dsLockLocked
                          : Style.dsLockUnlocked
                      }`}
                    >
                      {lockState === "Locked" || lockState === "Lock Pending" ? (
                        <Lock size={12} />
                      ) : (
                        <Unlock size={12} />
                      )}
                      {lockState || "Unlocked"}
                    </span>
                  </div>
                  <span className={Style.dsLastSeen}>
                    {formatLastSeen(overviewData?.lastActive)}
                  </span>
                </div>
              </div>

              {error && !overviewData ? (
                <p className={Style.doError}>{error}</p>
              ) : null}

              <div className={Style.doStats}>
                <div className={`${Style.doStat} ${Style.doStatWide}`}>
                  <Clock size={16} />
                  <div>
                    <span className={Style.doLabel}>Last hours</span>
                    {status === "ACTIVE" ? (
                      <strong>In Ventilation</strong>
                    ) : (
                      <DurationValue value={lastHours} />
                    )}
                  </div>
                </div>
                <div className={`${Style.doStat} ${Style.doStatWide}`}>
                  <Activity size={16} />
                  <div>
                    <span className={Style.doLabel}>Total ventilation hours</span>
                    <DurationValue value={totalHours} />
                  </div>
                </div>
                <div className={Style.doStat}>
                  <HeartPulse size={16} />
                  <div>
                    <span className={Style.doLabel}>Health</span>
                    <strong>{displayValue(health)}</strong>
                  </div>
                </div>
                <div className={Style.doStat}>
                  <MapPin size={16} />
                  <div>
                    <span className={Style.doLabel}>Address</span>
                    <strong>{displayValue(address)}</strong>
                  </div>
                </div>
              </div>

              {canViewLockStatus ? (
                <div className={Style.doControls}>
                  {canLockAndPayment ? (
                    <button
                      type="button"
                      className={`${Style.doControlBtn} ${lockClass}`}
                      onClick={handelLock}
                      disabled={lockBusy}
                    >
                      {lockBusy ? (
                        <Loader2 size={16} className={Style.dsSpinner} />
                      ) : lockState === "Locked" || lockState === "Lock Pending" ? (
                        <Lock size={16} />
                      ) : (
                        <Unlock size={16} />
                      )}
                      {lockState}
                    </button>
                  ) : (
                    <div
                      className={`${Style.doControlBtn} ${Style.doControlReadOnly} ${lockClass}`}
                      aria-disabled="true"
                    >
                      {lockState === "Locked" || lockState === "Lock Pending" ? (
                        <Lock size={16} />
                      ) : (
                        <Unlock size={16} />
                      )}
                      {lockState}
                    </div>
                  )}
                  {canLockAndPayment ? (
                    <button
                      type="button"
                      className={`${Style.doControlBtn} ${paymentClass}`}
                      onClick={handlePaymentStatusClick}
                    >
                      <CreditCard size={16} />
                      Payment {paymentDoneInPercent !== undefined && paymentDoneInPercent !== null ? `${paymentDoneInPercent}%` : "N/A"}
                    </button>
                  ) : null}
                  {canLockAndPayment && kioskSupported ? (
                    <button
                      type="button"
                      className={`${Style.doControlBtn} ${
                        kioskEnabled ? Style.doToneSuccess : Style.doToneDanger
                      }`}
                      onClick={handleKioskClick}
                    >
                      {kioskEnabled ? "Disable Kiosk" : "Enable Kiosk"}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </>
          )}
        </section>

        <section className={Style.doActionsCard}>
          <div className={Style.doActionsHead}>
            <h2>Device data</h2>
            <p>Open logs, live view, and service tools for this ventilator</p>
          </div>
          <div className={Style.doGrid}>
            {adminProfile !== "Assistant" ? (
              <ActionTile
                to={`/about?code=${projectKey}&projectName=${projectName}&DeviceId=${deviceid}&page=${page}`}
                label="About"
                icon={<Info size={18} />}
              />
            ) : null}
            <ActionTile
              to={monitorPath}
              onClick={() => localStorage.setItem("deviceid", deviceid)}
              label="Monitor Data"
              icon={<Radio size={18} />}
            />
            <ActionTile
              label="Live"
              icon={<Activity size={18} />}
              onClick={status === "ACTIVE" ? handleLive : alertHandel}
            />
            {adminProfile === "Super-Admin" || adminProfile === "Marketing-Admin" ? (
              <ActionTile
                to={`/service?code=${projectKey}&projectName=${projectName}&DeviceId=${deviceid}`}
                label="Service Records"
                icon={<Wrench size={18} />}
              />
            ) : null}
            {adminProfile === "Super-Admin" || adminProfile === "Marketing-Admin" ? (
              <ActionTile
                to={`/agvaMiniTrack?code=${projectKey}&projectName=${projectName}&DeviceId=${deviceid}`}
                label="Track History"
                icon={<History size={18} />}
              />
            ) : null}
            {status !== "ACTIVE" &&
            (adminProfile === "Super-Admin" || adminProfile === "Marketing-Admin") ? (
              <ActionTile
                to={`/diagnosticCheck?code=${projectKey}&projectName=${projectName}&DeviceId=${deviceid}&projectCode=${projectKey}`}
                label="Diagnostic Check"
                icon={<Stethoscope size={18} />}
              />
            ) : null}
            {adminProfile === "Doctor" ? (
              <ActionTile
                to={`/deviceAssignToUserModel?code=${projectKey}&projectName=${projectName}&DeviceId=${deviceid}`}
                label="Assign"
                icon={<UserPlus size={18} />}
              />
            ) : null}
            {adminProfile === "Hospital-Admin" ? (
              <ActionTile
                to={`/hospitalAdmoinRemoveDoctor?code=${projectKey}&projectName=${projectName}&DeviceId=${deviceid}`}
                label="Assigned Owner"
                icon={<UserPlus size={18} />}
              />
            ) : null}
            {adminProfile === "Assistant" ? (
              <ActionTile
                to={`/nurse_add_diagnose?deviceId=${deviceid}`}
                label="Add Patient"
                icon={<UserPlus size={18} />}
              />
            ) : null}
          </div>
        </section>
      </div>

      <Modal
        show={props.openModal === "pop-up"}
        size="md"
        popup
        onClose={() => props.setOpenModal(undefined)}
      >
        <Modal.Header />
        <Modal.Body>
          <div className="text-center">
            <div className="mb-6">
              <img
                src={shield}
                alt=""
                loading="lazy"
                style={{
                  height: "3rem",
                  display: "block",
                  margin: "10px auto",
                }}
              />
              <label
                htmlFor="large-input"
                className="block mb-2 text-sm font-medium text-gray-900 "
              >
                Enter OTP Code
              </label>
              <div className="flex items-center" style={{ gap: "20px" }}>
                <Otpinput setState={setState} state={state} />
              </div>
            </div>
            <div className="flex justify-center gap-4">
              <Button onClick={handleSubmitOtp} color="failure">
                Verify OTP
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default DeviceOverview;
