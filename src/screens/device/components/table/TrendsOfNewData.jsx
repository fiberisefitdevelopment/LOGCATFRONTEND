import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import Style from "../../../../css/deviceTrends.module.css";
import { getNewDevicesOfTrendsById } from "../../../../store/action/DeviceAction";

const VALUE_ROWS = [
  { label: "HR", field: "hr", unit: "/min" },
  { label: "SpO2", field: "spo2", unit: "%" },
  { label: "Pulse", field: "pr", unit: "/min" },
  { label: "NIBP Sys", field: "nibp_S", unit: "mmHg" },
  { label: "NIBP Dia", field: "nibp_D", unit: "mmHg" },
  { label: "EtCO2", field: "etCo2", unit: "mmHg" },
  { label: "IBP Sys", field: "iBP_S", unit: "mmHg" },
  { label: "IBP Dia", field: "iBP_D", unit: "mmHg" },
  { label: "Temp 1", field: "temp1", unit: "°C" },
  { label: "Temp 2", field: "temp2", unit: "°C" },
  { label: "RR", field: "rr", unit: "/min" },
];

function parseTrendMs(value) {
  if (!value) return 0;
  const text = String(value).trim();
  const dmy = text.match(/^(\d{2})-(\d{2})-(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (dmy) {
    return new Date(
      Number(dmy[3]),
      Number(dmy[2]) - 1,
      Number(dmy[1]),
      Number(dmy[4] || 0),
      Number(dmy[5] || 0),
      Number(dmy[6] || 0)
    ).getTime();
  }
  const parsed = Date.parse(text.replace(" ", "T"));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatTrendTime(value) {
  if (!value) return "—";
  const text = String(value).replace("T", " ").replace(/\.\d+Z?$/, "");
  const [date, time] = text.split(" ");
  if (!time) return text;
  return (
    <div className={Style.timeHead}>
      <div className={Style.timeDate}>{date}</div>
      <div className={Style.timeHour}>{time.slice(0, 5)}</div>
    </div>
  );
}

function cellValue(value) {
  if (value == null || value === "") return "—";
  return String(value);
}

function TrendsOfNewData() {
  const dispatch = useDispatch();
  const { loading, data, error } = useSelector(
    (state) => state.getAllTrendsByNewDevicesIdReducer
  ) || {};

  useEffect(() => {
    dispatch(getNewDevicesOfTrendsById());
  }, [dispatch]);

  const columns = useMemo(() => {
    const rows = data?.data?.findDeviceById || [];
    return [...rows]
      .sort((a, b) => parseTrendMs(b.time) - parseTrendMs(a.time))
      .slice(0, 48);
  }, [data]);

  return (
    <div className={Style.trendsWrap}>
      <div className={Style.trendsToolbar}>
        <p className={Style.trendsHint}>
          AgVa Mini bedside vitals. Latest sample is on the left. Empty cells
          show as — when that sensor did not report.
        </p>
      </div>

      {columns.length > 0 ? (
        <div className={Style.trendsScroller}>
          <table className={Style.trendsTable}>
            <thead>
              <tr>
                <th className={`${Style.stickyCol} ${Style.stickyParam} ${Style.headCell}`}>
                  Parameter
                </th>
                <th className={`${Style.stickyCol} ${Style.stickyUnit} ${Style.headCell}`}>
                  Unit
                </th>
                {columns.map((item, index) => (
                  <th
                    key={`t-${item._id || item.time}-${index}`}
                    className={Style.headCell}
                  >
                    {formatTrendTime(item.time)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {VALUE_ROWS.map((row, rowIndex) => (
                <tr
                  key={row.field}
                  className={rowIndex % 2 === 0 ? Style.rowEven : Style.rowOdd}
                >
                  <th className={`${Style.stickyCol} ${Style.stickyParam}`}>
                    {row.label}
                  </th>
                  <th className={`${Style.stickyCol} ${Style.stickyUnit}`}>
                    {row.unit}
                  </th>
                  {columns.map((item, index) => (
                    <td key={`${item._id || item.time}-${row.field}-${index}`}>
                      {cellValue(item[row.field])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={Style.trendsEmpty}>
          {loading ? <div className={Style.trendsSpinner} role="status" /> : null}
          {error ? <h6>{error}</h6> : null}
          {!loading && !error ? <p>No Mini trend samples for this device yet.</p> : null}
        </div>
      )}
    </div>
  );
}

export default TrendsOfNewData;
