import React, { useEffect, useState } from "react";
import Style from "../../../css/DispatchProcess.module.css";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getReadyToDispatchDetailsAction } from "../../../store/action/DispatchDetailsAction";

const PAGE_SIZE = 10;

function cell(value) {
  return value || <span className={Style.muted}>—</span>;
}

function ReadyToDispatch() {
  const dispatch = useDispatch();
  const history = useNavigate();
  const [query, setQuery] = useState("");
  const { loading, data, error } = useSelector(
    (state) => state.getReadyForDispatchDataReducer
  ) || {};
  const rows = data?.data || [];
  const incPage = parseInt(data?.currentPage, 10) || 1;
  const totalPage = parseInt(data?.totalPages, 10) || 1;

  useEffect(() => {
    dispatch(getReadyToDispatchDetailsAction({ page: 1, limit: PAGE_SIZE, searchData: "" }));
  }, [dispatch]);

  const runSearch = () => {
    dispatch(
      getReadyToDispatchDetailsAction({
        page: 1,
        limit: PAGE_SIZE,
        searchData: query.trim(),
      })
    );
  };

  const loadPage = (page) => {
    dispatch(
      getReadyToDispatchDetailsAction({
        page,
        limit: PAGE_SIZE,
        searchData: query.trim(),
      })
    );
  };

  return (
    <div className={Style.panel}>
      <div className={Style.toolbar}>
        <input
          className={Style.search}
          value={query}
          placeholder="Search serial or device ID"
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value === "") {
              dispatch(
                getReadyToDispatchDetailsAction({
                  page: 1,
                  limit: PAGE_SIZE,
                  searchData: "",
                })
              );
            }
          }}
          onKeyDown={(e) => e.key === "Enter" && runSearch()}
        />
        <button type="button" className={Style.searchBtn} onClick={runSearch}>
          Search
        </button>
      </div>
      <div className={Style.tableWrap}>
        <table className={Style.table}>
          <thead>
            <tr>
              <th>Serial</th>
              <th>Device ID</th>
              <th>Product</th>
              <th>Purpose</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {!loading &&
              rows.map((item) => (
                <tr key={item.deviceId || item.serialNumber}>
                  <td>{cell(item.serialNumber)}</td>
                  <td className={Style.mono}>{item.deviceId || "—"}</td>
                  <td>{cell(item.productType)}</td>
                  <td>
                    {item.purpose ? <span className={Style.pill}>{item.purpose}</span> : "—"}
                  </td>
                  <td>
                    {item.shipmentMode === "inprocess" ? "Docs in process" : "Needs documents"}
                  </td>
                  <td>
                    {item.shipmentMode === "req_doc" ? (
                      <button
                        type="button"
                        className={Style.viewBtn}
                        onClick={() =>
                          history(
                            `/dispatchDevice?deviceId=${item.deviceId}&serialNum=${item.serialNumber}&product=${item.productType}&purpose=${item.purpose}`
                          )
                        }
                      >
                        Request documents
                      </button>
                    ) : (
                      <span className={Style.muted}>Waiting on accounts</span>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {loading && <div className={Style.status}>Loading devices ready for dispatch…</div>}
      {error && !loading && <div className={Style.status}>{error}</div>}
      {!loading && !error && rows.length === 0 && (
        <div className={Style.status}>
          No devices are waiting for dispatch documents.
        </div>
      )}
      {!loading && !error && rows.length > 0 && (
        <div className={Style.pager}>
          <span className={Style.pageLabel}>
            Page {incPage} of {totalPage}
          </span>
          <button type="button" className={Style.pageBtn} disabled={incPage <= 1} onClick={() => loadPage(incPage - 1)}>
            Previous
          </button>
          <button
            type="button"
            className={Style.pageBtn}
            disabled={incPage >= totalPage}
            onClick={() => loadPage(incPage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default ReadyToDispatch;
