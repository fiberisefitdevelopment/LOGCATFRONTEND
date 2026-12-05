import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Style from "../../../css/SingleProductionDataEdit.module.css";
import back from "../../../assets/images/back.png";
import { useDispatch, useSelector } from "react-redux";
import { getSingleProductionDataAction } from "../../../store/action/DeviceAction";

function val(value) {
  if (value === undefined || value === null || value === "" || value === "NA") {
    return null;
  }
  return value;
}

function Field({ label, value, mono }) {
  const shown = val(value);
  return (
    <div className={Style.field}>
      <label>{label}</label>
      <p className={shown ? (mono ? Style.mono : undefined) : Style.muted}>
        {shown || "—"}
      </p>
    </div>
  );
}

function SingleProductionDataWithEdit() {
  const getSingleProductionDataReducer = useSelector(
    (state) => state.getSingleProductionDataReducer
  );
  const { loading, data } = getSingleProductionDataReducer;

  const urlParams = new URLSearchParams(window.location.search);
  const serialNumber = urlParams.get("serialNo");
  const deviceId = urlParams.get("deviceId");

  const history = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    if (serialNumber) dispatch(getSingleProductionDataAction(serialNumber));
  }, [dispatch, serialNumber]);

  const dhr = data && (data.DhrPdf || data.location);

  return (
    <div className={Style.page}>
      <div className={Style.headerRow}>
        <div className={Style.headerLeft}>
          <Link to="/productionDataModel" className={Style.backBtn}>
            <img src={back} alt="Back" />
          </Link>
          <div>
            <p className={Style.eyebrow}>Production record</p>
            <h1 className={Style.title}>{deviceId || serialNumber || "Device"}</h1>
            <p className={Style.subtitle}>
              Manufacturing register for this unit. Dispatch and hospital fields
              stay empty until the device is shipped.
            </p>
          </div>
        </div>
        <button
          type="button"
          className={Style.editBtn}
          onClick={() =>
            history(`/editProductionData?deviceId=${deviceId}&serialNo=${serialNumber}`)
          }
        >
          Edit
        </button>
      </div>

      {loading && !data && <div className={Style.status}>Loading record…</div>}

      {!loading && data && (
        <div className={Style.layout}>
          <div className={Style.stack}>
            <section className={Style.card}>
              <h2 className={Style.cardTitle}>Identity</h2>
              <div className={Style.grid}>
                <Field label="Device ID" value={data.deviceId} mono />
                <Field label="Serial number" value={data.serialNumber} />
                <Field label="Product type" value={data.productType} />
                <div className={Style.field}>
                  <label>Purpose</label>
                  {val(data.purpose) ? (
                    <span className={Style.pill}>{data.purpose}</span>
                  ) : (
                    <p className={Style.muted}>—</p>
                  )}
                </div>
              </div>
            </section>

            <section className={Style.card}>
              <h2 className={Style.cardTitle}>Manufacturing</h2>
              <div className={Style.grid}>
                <Field label="Batch number" value={data.batchNumber} />
                <Field label="Manufacturing date" value={data.manufacturingDate} />
                <Field label="SIM number" value={data.simNumber} />
                <Field label="Display number" value={data.displayNumber} />
                <Field label="Turbine number" value={data.turbineNumber} />
                <Field label="Hardware version" value={data.hw_version} />
                <Field label="Software version" value={data.sw_version} />
              </div>
            </section>

            <section className={Style.card}>
              <h2 className={Style.cardTitle}>Sign-off</h2>
              <div className={Style.grid}>
                <Field label="Parts issued by" value={data.partsIssuedBy} />
                <Field label="QA done by" value={data.qaDoneBy} />
                <Field label="Testing done by" value={data.testingDoneBy} />
                <Field label="Data entered by" value={data.dataEnteredBy} />
              </div>
            </section>

            <section className={Style.card}>
              <h2 className={Style.cardTitle}>Dispatch</h2>
              <div className={Style.grid}>
                <Field label="Dispatch date" value={data.dispatchDate} />
                <Field label="Hospital" value={data.hospitalName} />
                <Field label="Address" value={data.address} />
                <Field label="Warranty" value={data.dateOfWarranty} />
              </div>
            </section>
          </div>

          <section className={Style.card}>
            <div className={Style.dhrHead}>
              <h2 className={Style.cardTitle} style={{ margin: 0 }}>
                Device History Record
              </h2>
              {dhr && (
                <a className={Style.dhrLink} href={dhr} target="_blank" rel="noreferrer">
                  Open file
                </a>
              )}
            </div>
            {dhr ? (
              <iframe
                className={Style.preview}
                title="DHR"
                src={dhr}
                loading="lazy"
              />
            ) : (
              <div className={Style.emptyDoc}>No DHR file on this record.</div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default SingleProductionDataWithEdit;
