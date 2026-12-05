import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft } from "lucide-react";
import Style from "../../css/DevicePage.module.css";
import { getSingleDeviceIdDetails } from "../../store/action/DeviceAction";
import EventsOfNewDevices from "./components/table/EventsOfNewDevices";
import AlarmsOfNewDevices from "./components/table/AlarmsOfNewDevices";
import LogsOfNewDevices from "./components/table/LogsOfNewDevices";
import TrendsOfNewData from "./components/table/TrendsOfNewData";
import PatientDetailsOfNewData from "./components/table/PatientDetailsOfNewData";
import PatientDischarge from "./components/table/PatientDischarge";
import Trends from "./components/table/Trends";
import DeveloperOptionData from "./components/table/DeveloperOptionData";

const INFO_FIELDS = [
  { label: "Status", key: "message" },
  { label: "Alias Name", key: "Alias_Name" },
  { label: "Department", key: "Department_Name" },
  { label: "Hospital Name", key: "Hospital_Name" },
  { label: "Doctor", key: "Doctor_Name" },
  { label: "Ward Number", key: "Ward_No" },
];

export default function DeviceLogsNew() {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get("code");
  const projectCode = urlParams.get("projectCode");
  const deviceId = urlParams.get("DeviceId");
  const projectName = urlParams.get("projectName");

  const dispatch = useDispatch();
  const { data } = useSelector((state) => state.getAllSectionByDeviceId) || {};
  const deviceLogsData = data?.data;
  const { adminInfo } = useSelector((state) => state.adminLoginReducer) || {};
  const adminProfile = adminInfo?.data?.userType;
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    if (deviceId) dispatch(getSingleDeviceIdDetails(deviceId, projectCode || code));
  }, [code, deviceId, dispatch, projectCode]);

  const tabs = [
    { label: "Events", key: "events" },
    { label: "Alarms", key: "alarms" },
    { label: "Crash Logs", key: "logs" },
    { label: "Trends", key: "trends" },
  ];
  if (adminProfile === "Super-Admin" || adminProfile === "Nurse") {
    tabs.push({ label: "Patient Details", key: "patient" });
  }
  if (projectCode !== "007") {
    tabs.push({ label: "Patient Discharge", key: "discharge" });
  }
  if (adminProfile === "Super-Admin") {
    tabs.push({ label: "Developers", key: "developers" });
  }

  const renderActiveTab = () => {
    const key = tabs[activeTab]?.key;
    if (key === "events") return <EventsOfNewDevices />;
    if (key === "alarms") return <AlarmsOfNewDevices />;
    if (key === "logs") return <LogsOfNewDevices />;
    if (key === "trends") {
      return projectCode === "004" ? <TrendsOfNewData /> : <Trends />;
    }
    if (key === "patient") return <PatientDetailsOfNewData />;
    if (key === "discharge") return <PatientDischarge />;
    if (key === "developers") return <DeveloperOptionData />;
    return null;
  };

  const display = (value) => (value == null || value === "" ? "—" : value);

  return (
    <div className={Style.dsPage}>
      <div className={Style.dsInner}>
        <header className={Style.dsHeader}>
          <div className={Style.dsHeaderLeft}>
            <button
              type="button"
              className={Style.dsBackBtn}
              onClick={() => window.history.back()}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className={Style.dsTitle}>Monitor data</h1>
              <p className={Style.dsSubtitle}>
                {deviceId || "Device"} · events, alarms, trends, and crash logs
              </p>
            </div>
          </div>
          {projectName ? (
            <span className={Style.dsProjectChip}>{projectName}</span>
          ) : null}
        </header>

        <div className={Style.dlInfoRow}>
          <div className={Style.dlInfoCard}>
            <span className={Style.doLabel}>Device ID</span>
            <strong
              className={Style.dlDeviceId}
              title={deviceId || undefined}
            >
              {display(deviceLogsData?.did || deviceLogsData?.DeviceId || deviceId)}
            </strong>
          </div>
          {INFO_FIELDS.filter(({ key }) => {
            const value = deviceLogsData?.[key];
            return value != null && value !== "" && value !== "- - -";
          }).map(({ label, key }) => (
            <div key={key} className={Style.dlInfoCard}>
              <span className={Style.doLabel}>{label}</span>
              <strong>{deviceLogsData[key]}</strong>
            </div>
          ))}
        </div>

        <section className={Style.dsCard}>
          <div className={Style.dlTabs}>
            {tabs.map((tab, idx) => (
              <button
                key={tab.key}
                type="button"
                className={`${Style.dlTab} ${
                  activeTab === idx ? Style.dlTabActive : ""
                }`}
                onClick={() => setActiveTab(idx)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className={Style.dlTabBody}>{renderActiveTab()}</div>
        </section>
      </div>
    </div>
  );
}
