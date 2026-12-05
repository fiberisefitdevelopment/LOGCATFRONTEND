import React, { useCallback, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import Style from "../../../../css/deviceTrends.module.css";
import { getDeviceTrendsById } from "../../../../store/action/DeviceAction";

const PAGE_SIZE = 48;

const VALUE_ROWS = [
  { label: "Mode", field: "mode" },
  { label: "PIP", field: "pip" },
  { label: "PEEP", field: "peep" },
  { label: "Mean Airway", field: "mean_Airway" },
  { label: "Vti", field: "vti" },
  { label: "Vte", field: "vte" },
  { label: "Mve", field: "mve" },
  { label: "Mvi", field: "mvi" },
  { label: "FiO2", field: "fio2" },
  { label: "RR", field: "respiratory_Rate" },
  { label: "I:E", field: "ie" },
  { label: "Tinsp", field: "tinsp" },
  { label: "Texp", field: "texp" },
  { label: "AverageLeak", field: "averageLeak" },
  { label: "SpO2", field: "sPo2" },
  { label: "PR", field: "pr" },
];

const UNITS = {
  mode: "Mode Type",
  pip: "cmH20",
  peep: "cmH20",
  mean_Airway: "cmH20",
  vti: "ml",
  vte: "ml",
  mve: "Litre",
  mvi: "Litre",
  fio2: "%",
  respiratory_Rate: "BPM",
  ie: "Ratio",
  tinsp: "sec",
  texp: "sec",
  averageLeak: "%",
  sPo2: "%",
  pr: "BPM",
};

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

function Trends() {
  const dispatch = useDispatch();
  const { loading, loadingMore, data, error } = useSelector(
    (state) => state.getAllTrendsByDeviceIdReducer
  ) || {};

  const columns = data?.data?.findDeviceById || [];
  const canLoadOlder = data?.hasMore === true;

  const scrollRef = useRef(null);
  const pageRef = useRef(1);
  const loadingMoreRef = useRef(false);
  const hasMoreRef = useRef(true);
  const didShowLatest = useRef(false);

  useEffect(() => {
    if (data) {
      hasMoreRef.current = data.hasMore === true;
    }
    loadingMoreRef.current = !!loadingMore;
  }, [data, loadingMore]);

  const loadOlder = useCallback(() => {
    if (loadingMoreRef.current || !hasMoreRef.current) return;
    loadingMoreRef.current = true;
    pageRef.current += 1;
    dispatch(
      getDeviceTrendsById({
        page: pageRef.current,
        limit: PAGE_SIZE,
        append: true,
      })
    );
  }, [dispatch]);

  useEffect(() => {
    pageRef.current = 1;
    didShowLatest.current = false;
    hasMoreRef.current = true;
    dispatch(getDeviceTrendsById({ page: 1, limit: PAGE_SIZE }));
  }, [dispatch]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !columns.length || didShowLatest.current) return;
    el.scrollLeft = 0;
    didShowLatest.current = true;
  }, [columns.length]);

  const onScroll = (event) => {
    const el = event.currentTarget;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 48) {
      loadOlder();
    }
  };

  return (
    <div className={Style.trendsWrap}>
      <div className={Style.trendsToolbar}>
        <p className={Style.trendsHint}>
          Latest reading first (left). Scroll right to see older samples.
        </p>
        <button
          type="button"
          className={Style.trendsLoadBtn}
          onClick={loadOlder}
          disabled={!canLoadOlder || loadingMore}
        >
          {loadingMore ? "Loading earlier…" : "Load earlier samples"}
        </button>
      </div>

      {columns.length > 0 ? (
        <div
          ref={scrollRef}
          className={Style.trendsScroller}
          onScroll={onScroll}
        >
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
                    {UNITS[row.field]}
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
          {!loading && !error ? <p>No trend samples yet.</p> : null}
        </div>
      )}
    </div>
  );
}

export default Trends;
