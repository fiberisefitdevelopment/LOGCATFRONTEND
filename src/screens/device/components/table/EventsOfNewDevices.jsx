import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ChevronLeft, ChevronRight, Download, Loader2 } from "lucide-react";
import { CSVLink } from "react-csv";
import { getNewDevicesEventsById } from "../../../../store/action/DeviceAction";
import Style from "../../../../css/DevicePage.module.css";

const PAGE_SIZES = [20, 50, 100];

export default function Events() {
  const dispatch = useDispatch();
  const { loading, data } = useSelector(
    (state) => state.getAllEventsByNewDeviceIdReducer
  );
  const [pageSize, setPageSize] = useState(20);
  const records = data?.data?.findDeviceById || [];
  const currentPage = parseInt(data?.currentPage, 10) || 1;
  const totalPages = parseInt(data?.totalPages, 10) || 1;
  const totalCount = parseInt(data?.totalDataCount, 10) || records.length;

  useEffect(() => {
    dispatch(getNewDevicesEventsById({ page: 1, limit: pageSize }));
  }, [dispatch, pageSize]);

  const goTo = (page) => {
    if (page < 1 || page > totalPages || loading) return;
    dispatch(getNewDevicesEventsById({ page, limit: pageSize }));
  };

  return (
    <div className={Style.dlPanel}>
      <div className={Style.dlToolbar}>
        <span className={Style.dlCount}>
          {loading
            ? "Loading…"
            : `${records.length} of ${totalCount} events`}
        </span>
        <div className={Style.dlToolbarRight}>
          {records.length > 0 ? (
            <CSVLink data={records} filename="device-events.csv" className={Style.dlDownload}>
              <Download size={14} />
              Download
            </CSVLink>
          ) : null}
        </div>
      </div>

      {loading && records.length === 0 ? (
        <div className={Style.dsEmpty}>
          <Loader2 size={22} className={Style.dsSpinner} />
          Loading events…
        </div>
      ) : records.length === 0 ? (
        <div className={Style.dsEmpty}>No events found</div>
      ) : (
        <div className={Style.dsTableWrap}>
          <table className={Style.dsTable}>
            <thead>
              <tr>
                <th>Message</th>
                <th>Type</th>
                <th>Date</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {records.map((item, index) => (
                <tr key={item._id || index}>
                  <td>{item.message || "—"}</td>
                  <td>{item.type || "—"}</td>
                  <td>{item.date || "—"}</td>
                  <td>{item.time || "—"}</td>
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
          <nav className={Style.dlPager} aria-label="Events pages">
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
