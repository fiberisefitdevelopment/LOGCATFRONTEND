import React, { useEffect, useState } from "react";
import Style from "../../../css/DispatchProcess.module.css";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getCompleteDispatchedDataAction } from "../../../store/action/DispatchDetailsAction";

const PAGE_SIZE = 10;

function cell(value) {
  return value || <span className={Style.muted}>—</span>;
}

function DispatchDataModule() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [navDeviceId, setNavDeviceId] = useState("");
  const [navSerialNo, setNavSerialNo] = useState("");
  const [navProduct, setNavProduct] = useState("");
  const [returnDevice, setReturnDevice] = useState(false);

  const { loading, data, error } = useSelector(
    (state) => state.getCompleteDispatchedReducer
  ) || {};
  const rows = data?.data || [];
  const incPage = parseInt(data?.currentPage, 10) || 1;
  const totalPage = parseInt(data?.totalPages, 10) || 1;

  useEffect(() => {
    dispatch(getCompleteDispatchedDataAction({ page: 1, limit: PAGE_SIZE, searchData: "" }));
  }, [dispatch]);

  const runSearch = () => {
    dispatch(
      getCompleteDispatchedDataAction({
        page: 1,
        limit: PAGE_SIZE,
        searchData: query.trim(),
      })
    );
  };

  const loadPage = (page) => {
    dispatch(
      getCompleteDispatchedDataAction({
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
          placeholder="Search serial, device ID, or hospital"
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value === "") {
              dispatch(
                getCompleteDispatchedDataAction({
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
              <th>Destination</th>
              <th>Purpose</th>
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
                  <td>{cell(item.hospitalName)}</td>
                  <td>
                    {item.purpose ? <span className={Style.pill}>{item.purpose}</span> : "—"}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={Style.viewBtn}
                      onClick={() => {
                        setNavDeviceId(item.deviceId);
                        setNavSerialNo(item.serialNumber);
                        setNavProduct(item.productType);
                        setReturnDevice(item.return);
                        setOpenModal(true);
                      }}
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {loading && <div className={Style.status}>Loading dispatched devices…</div>}
      {error && !loading && <div className={Style.status}>{error}</div>}
      {!loading && !error && rows.length === 0 && (
        <div className={Style.status}>No dispatched records match this search.</div>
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

      {openModal && (
        <div className={Style.overlay} onClick={() => setOpenModal(false)}>
          <div className={Style.modal} onClick={(e) => e.stopPropagation()}>
            <div className={Style.modalTop}>
              <div>
                <h2 className={Style.modalTitle}>Dispatched device</h2>
                <p className={Style.modalMeta}>
                  {navSerialNo}
                  {navDeviceId ? ` · ${navDeviceId}` : ""}
                </p>
              </div>
              <button type="button" className={Style.closeBtn} onClick={() => setOpenModal(false)}>
                ×
              </button>
            </div>
            <div className={Style.options}>
              <button
                type="button"
                className={Style.option}
                onClick={() => navigate(`/dispatchModel?serialNo=${navSerialNo}`)}
              >
                <span className={Style.optionLabel}>Shipment record</span>
                <span className={Style.optionHint}>Invoice, consignee, and dispatch fields.</span>
              </button>
              <button
                type="button"
                className={Style.option}
                onClick={() =>
                  navigate(`/singleDispatchDataModule?deviceId=${navDeviceId}`)
                }
              >
                <span className={Style.optionLabel}>Track history</span>
                <span className={Style.optionHint}>Movement of this unit after dispatch.</span>
              </button>
              <button
                type="button"
                className={Style.option}
                onClick={() =>
                  navigate(
                    `/returnFormModule?deviceId=${navDeviceId}&serialNo=${navSerialNo}&product=${navProduct}`
                  )
                }
              >
                <span className={Style.optionLabel}>Return device</span>
                <span className={Style.optionHint}>Start a return into production.</span>
              </button>
              {returnDevice === true || returnDevice === "true" ? (
                <button
                  type="button"
                  className={Style.option}
                  onClick={() => navigate(`/previousHistoryData?deviceId=${navDeviceId}`)}
                >
                  <span className={Style.optionLabel}>Previous history</span>
                  <span className={Style.optionHint}>Earlier dispatch cycles for this ID.</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DispatchDataModule;
