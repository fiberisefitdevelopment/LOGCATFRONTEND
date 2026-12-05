import React, { useEffect, useState } from "react";
import Style from "../../../css/ProductionDataModul.module.css";
import { Link, useNavigate } from "react-router-dom";
import back from "../../../assets/images/back.png";
import { useDispatch, useSelector } from "react-redux";
import { getproductionDetailsAction } from "../../../store/action/DispatchDetailsAction";
import { listProductionProducts } from "./productionProductsApi";

const PAGE_SIZE = 10;

function productCodeFor(type, catalog) {
  const match = (catalog || []).find((item) => item.name === type);
  if (match?.code) return match.code;
  if (type === "Suction" || type === "Oxy Plus") return "003";
  if (type === "Agva Pro" || type === "AgVa Pro") return "002";
  if (type === "AgVa Mini") return "007";
  return "004";
}

function ProductionDataModule() {
  const dispatch = useDispatch();
  const history = useNavigate();
  const [openModal, setOpenModal] = useState(false);
  const [query, setQuery] = useState("");
  const [dhrFileLink, setDhrFileLink] = useState("");
  const [deviceIdForReport, setdeviceIdForReport] = useState("");
  const [serialNoForSingle, setSerialNoForSingle] = useState("");
  const [productType, setProductType] = useState("");
  const [productCode, setProductCode] = useState("");
  const [catalog, setCatalog] = useState([]);

  const productionAllDetailsReducer = useSelector(
    (state) => state.productionAllDetailsReducer
  );
  const { loading, data, error } = productionAllDetailsReducer;
  const rows = data && data.data ? data.data : [];
  const incPage = parseInt(data && data.currentPage, 10) || 1;
  const totalPage = parseInt(data && data.totalPages, 10) || 1;

  useEffect(() => {
    dispatch(getproductionDetailsAction({ page: 1, limit: PAGE_SIZE, searchData: "" }));
    listProductionProducts().then(setCatalog).catch(() => setCatalog([]));
  }, [dispatch]);

  const runSearch = () => {
    dispatch(
      getproductionDetailsAction({
        page: 1,
        limit: PAGE_SIZE,
        searchData: query.trim(),
      })
    );
  };

  const openRow = (item) => {
    setDhrFileLink(item.location || "");
    setdeviceIdForReport(item.deviceId);
    setSerialNoForSingle(item.serialNumber);
    setProductType(item.productType);
    setProductCode(productCodeFor(item.productType, catalog));
    setOpenModal(true);
  };

  return (
    <div className={Style.page}>
      <div className={Style.headerRow}>
        <div className={Style.headerLeft}>
          <Link to="/productionModel" className={Style.backBtn}>
            <img src={back} alt="Back" />
          </Link>
          <div>
            <p className={Style.eyebrow}>Inventory</p>
            <h1 className={Style.title}>Production inventory</h1>
            <p className={Style.subtitle}>
              Devices already entered on the production form. Search by device
              ID or serial, then open DHR, service reports, or live data.
            </p>
          </div>
        </div>
        <Link to="/production" className={Style.addLink}>
          Add production
        </Link>
      </div>

      <div className={Style.panel}>
        <div className={Style.toolbar}>
          <input
            className={Style.search}
            type="text"
            value={query}
            placeholder="Search device ID or serial number"
            onChange={(e) => {
              const value = e.target.value;
              setQuery(value);
              if (value === "") {
                dispatch(
                  getproductionDetailsAction({
                    page: 1,
                    limit: PAGE_SIZE,
                    searchData: "",
                  })
                );
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") runSearch();
            }}
          />
          <button type="button" className={Style.searchBtn} onClick={runSearch}>
            Search
          </button>
        </div>

        <div className={Style.tableWrap}>
          <table className={Style.table}>
            <thead>
              <tr>
                <th>Device ID</th>
                <th>Serial</th>
                <th>Product</th>
                <th>SIM</th>
                <th>HW</th>
                <th>SW</th>
                <th>Manufactured</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                rows.map((item) => (
                  <tr key={item.deviceId || item._id}>
                    <td className={Style.mono}>{item.deviceId}</td>
                    <td>{item.serialNumber || <span className={Style.muted}>—</span>}</td>
                    <td>{item.productType || <span className={Style.muted}>—</span>}</td>
                    <td>{item.simNumber || <span className={Style.muted}>—</span>}</td>
                    <td>{item.hw_version || <span className={Style.muted}>—</span>}</td>
                    <td>{item.sw_version || <span className={Style.muted}>—</span>}</td>
                    <td>{item.manufacturingDate || <span className={Style.muted}>—</span>}</td>
                    <td>
                      <button type="button" className={Style.viewBtn} onClick={() => openRow(item)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {loading && <div className={Style.status}>Loading production records…</div>}
        {error && !loading && <div className={Style.status}>{error}</div>}
        {!loading && !error && rows.length === 0 && (
          <div className={Style.status}>No production records match this search.</div>
        )}

        {!loading && !error && rows.length > 0 && (
          <div className={Style.pager}>
            <span className={Style.pageLabel}>
              Page {incPage} of {totalPage}
            </span>
            <button
              type="button"
              className={Style.pageBtn}
              disabled={incPage <= 1}
              onClick={() =>
                dispatch(
                  getproductionDetailsAction({
                    page: incPage - 1,
                    limit: PAGE_SIZE,
                    searchData: query.trim(),
                  })
                )
              }
            >
              Previous
            </button>
            <button
              type="button"
              className={Style.pageBtn}
              disabled={incPage >= totalPage}
              onClick={() =>
                dispatch(
                  getproductionDetailsAction({
                    page: incPage + 1,
                    limit: PAGE_SIZE,
                    searchData: query.trim(),
                  })
                )
              }
            >
              Next
            </button>
          </div>
        )}
      </div>

      {openModal && (
        <div className={Style.overlay} onClick={() => setOpenModal(false)}>
          <div className={Style.modal} onClick={(e) => e.stopPropagation()}>
            <div className={Style.modalTop}>
              <div>
                <h2 className={Style.modalTitle}>Open this device</h2>
                <p className={Style.modalMeta}>
                  {deviceIdForReport}
                  {serialNoForSingle ? ` · ${serialNoForSingle}` : ""}
                </p>
              </div>
              <button type="button" className={Style.closeBtn} onClick={() => setOpenModal(false)}>
                ×
              </button>
            </div>
            <div className={Style.options}>
              {dhrFileLink ? (
                <a
                  className={Style.option}
                  href={dhrFileLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className={Style.optionLabel}>DHR / master file</span>
                  <span className={Style.optionHint}>Open the uploaded Device History Record.</span>
                </a>
              ) : (
                <div className={Style.optionDisabled}>
                  <span className={Style.optionLabel}>DHR / master file</span>
                  <span className={Style.optionHint}>No file uploaded for this device yet.</span>
                </div>
              )}
              <button
                type="button"
                className={Style.option}
                onClick={() =>
                  history(`/reportDataForProduction?deviceId=${deviceIdForReport}`)
                }
              >
                <span className={Style.optionLabel}>Service report</span>
                <span className={Style.optionHint}>Tickets and service notes for this unit.</span>
              </button>
              <button
                type="button"
                className={Style.option}
                onClick={() =>
                  history(
                    `/singleProductionDataWithEdit?serialNo=${serialNoForSingle}&deviceId=${deviceIdForReport}`
                  )
                }
              >
                <span className={Style.optionLabel}>Production record</span>
                <span className={Style.optionHint}>Full manufacturing fields and edit.</span>
              </button>
              <Link
                className={Style.option}
                to={`/newDeviceEvents?code=${productCode}&projectName=${encodeURIComponent(
                  productType || ""
                )}&DeviceId=${deviceIdForReport}&projectCode=${productCode}`}
                onClick={() => localStorage.setItem("deviceid", deviceIdForReport)}
              >
                <span className={Style.optionLabel}>Monitor data</span>
                <span className={Style.optionHint}>Live logs, trends, and events.</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductionDataModule;
