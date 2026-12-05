import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAwaitingShipmentAction } from "../../../store/action/DispatchDetailsAction";
import Style from "../../../css/DispatchProcess.module.css";
import { useNavigate } from "react-router-dom";

const PAGE_SIZE = 10;

function cell(value) {
  return value || <span className={Style.muted}>—</span>;
}

function AwatingShipmentModule() {
  const dispatch = useDispatch();
  const history = useNavigate();
  const [query, setQuery] = useState("");
  const { loading, data, error } = useSelector(
    (state) => state.getShipmentAwatingReducer
  ) || {};
  const rows = data?.data || [];
  const incPage = parseInt(data?.currentPage, 10) || 1;
  const totalPage = parseInt(data?.totalPages, 10) || 1;

  useEffect(() => {
    dispatch(getAwaitingShipmentAction({ page: 1, limit: PAGE_SIZE, searchData: "" }));
  }, [dispatch]);

  const runSearch = () => {
    dispatch(
      getAwaitingShipmentAction({
        page: 1,
        limit: PAGE_SIZE,
        searchData: query.trim(),
      })
    );
  };

  const loadPage = (page) => {
    dispatch(
      getAwaitingShipmentAction({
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
          placeholder="Search serial number"
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value === "") {
              dispatch(
                getAwaitingShipmentAction({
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
              <th>Invoice</th>
              <th>E-way bill</th>
              <th>Consignee</th>
              <th>Billed to</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {!loading &&
              rows.map((item) => {
                const acc = item.accountsData || {};
                return (
                  <tr key={item.serialNumber || item.deviceId}>
                    <td>{cell(item.serialNumber)}</td>
                    <td>{cell(acc.invoiceNo)}</td>
                    <td>{cell(acc.ewaybillNo)}</td>
                    <td>{cell(acc.consinee)}</td>
                    <td>{cell(acc.billedTo)}</td>
                    <td>
                      {item.shipmentMode === "awaiting_for_shipped" ? (
                        <button
                          type="button"
                          className={Style.viewBtn}
                          onClick={() =>
                            history(`/shipment-details?serialNumber=${item.serialNumber}`)
                          }
                        >
                          Mark shipped
                        </button>
                      ) : (
                        <span className={Style.muted}>Shipped</span>
                      )}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      {loading && <div className={Style.status}>Loading units awaiting shipment…</div>}
      {error && !loading && <div className={Style.status}>{error}</div>}
      {!loading && !error && rows.length === 0 && (
        <div className={Style.status}>Nothing is waiting to ship.</div>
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

export default AwatingShipmentModule;
