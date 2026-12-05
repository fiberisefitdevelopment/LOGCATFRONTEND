import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ChevronLeft, ChevronRight, Download, Loader2 } from "lucide-react";
import { CSVLink } from "react-csv";
import { getNewDevicesAlarmsById } from "../../../../store/action/DeviceAction";
import Style from "../../../../css/DevicePage.module.css";

const PAGE_SIZES = [20, 50, 100];

const priorityClass = (priority) => {
  if (priority === "ALARM_HIGH_LEVEL" || priority === "ALARM_CRITICAL_LEVEL") {
    return Style.dlPriorityHigh;
  }
  if (priority === "ALARM_LOW_LEVEL" || priority === "ALARM_MEDIUM_LEVEL") {
    return Style.dlPriorityMed;
  }
  return Style.dlPriorityLow;
};

const priorityLabel = (priority) => {
  if (priority === "ALARM_CRITICAL_LEVEL") return "Critical";
  if (priority === "ALARM_HIGH_LEVEL") return "High";
  if (priority === "ALARM_MEDIUM_LEVEL") return "Medium";
  if (priority === "ALARM_LOW_LEVEL") return "Low";
  return "—";
};

export default function AlarmsOfNewDevices() {
  const dispatch = useDispatch();
  const { loading, data } = useSelector(
    (state) => state.getAllAlarmsByNewDeviceIdReducer
  );
  const [pageSize, setPageSize] = useState(20);
  const records = data?.data?.findDeviceById || [];
  const currentPage = parseInt(data?.currentPage, 10) || 1;
  const totalPages = parseInt(data?.totalPages, 10) || 1;
  const totalCount = parseInt(data?.totalDataCount, 10) || records.length;

  useEffect(() => {
    dispatch(getNewDevicesAlarmsById({ page: 1, limit: pageSize }));
  }, [dispatch, pageSize]);

  const goTo = (page) => {
    if (page < 1 || page > totalPages || loading) return;
    dispatch(getNewDevicesAlarmsById({ page, limit: pageSize }));
  };

  const csvData = records.map((item) => ({
    deviceId: item.did,
    code: item.ack?.code,
    message: item.ack?.msg,
    priority: item.priority,
    date: item.ack?.date,
    time: item.ack?.time,
  }));

  return (
    <div className={Style.dlPanel}>
      <div className={Style.dlToolbar}>
        <span className={Style.dlCount}>
          {loading
            ? "Loading…"
            : `${records.length} of ${totalCount} alarms`}
        </span>
        <div className={Style.dlToolbarRight}>
          {records.length > 0 ? (
            <CSVLink data={csvData} filename="device-alarms.csv" className={Style.dlDownload}>
              <Download size={14} />
              Download
            </CSVLink>
          ) : null}
        </div>
      </div>

      {loading && records.length === 0 ? (
        <div className={Style.dsEmpty}>
          <Loader2 size={22} className={Style.dsSpinner} />
          Loading alarms…
        </div>
      ) : records.length === 0 ? (
        <div className={Style.dsEmpty}>No alarms found</div>
      ) : (
        <div className={Style.dsTableWrap}>
          <table className={Style.dsTable}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Alert Message</th>
                <th>Priority</th>
                <th>Date</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {records.map((item, index) => (
                <tr key={item._id || index}>
                  <td>{item.ack?.code || "—"}</td>
                  <td>{item.ack?.msg || "—"}</td>
                  <td>
                    <span className={`${Style.dlPriority} ${priorityClass(item.priority)}`}>
                      {priorityLabel(item.priority)}
                    </span>
                  </td>
                  <td>{item.ack?.date || "—"}</td>
                  <td>{item.ack?.time || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {records.length > 0 ? (
        <div className={Style.dlFooter}>
          <label className={Style.dlPageSize}>
            Per page
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              disabled={loading}
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <nav className={Style.dlPager} aria-label="Alarms pages">
            <button
              type="button"
              className={Style.dsPageBtn}
              disabled={currentPage <= 1 || loading}
              onClick={() => goTo(currentPage - 1)}
            >
              <ChevronLeft size={16} />
            </button>
            <span className={Style.dlPageMeta}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              className={Style.dsPageBtn}
              disabled={currentPage >= totalPages || loading}
              onClick={() => goTo(currentPage + 1)}
            >
              <ChevronRight size={16} />
            </button>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
