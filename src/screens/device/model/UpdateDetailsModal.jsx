import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { X } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { updateDetailsById } from "../../../store/action/DeviceAction";
import { getHospitalDataFromAdding } from "../../../store/action/StoreSystem";
import HospitalNameSelect from "./HospitalNameSelect";
import Style from "../../../css/EditDetailsModal.module.css";

const FIELDS = [
  { key: "AliasName", label: "Alias Name", placeholder: "Enter alias name" },
  { key: "DepartmentName", label: "Department", placeholder: "Enter department" },
  {
    key: "HospitalName",
    label: "Hospital Name",
    placeholder: "Search hospital name",
    hospital: true,
  },
  { key: "DocName", label: "Doctor Name", placeholder: "Enter doctor name" },
  { key: "WardNo", label: "Ward Number", placeholder: "Enter ward number" },
  { key: "IMEINo", label: "IMEI Number", placeholder: "Enter IMEI number" },
  { key: "VentiOp", label: "Bio-Med", placeholder: "Enter bio-med name", full: true },
];

const UpdateDetailsModal = (props) => {
  const dispatch = useDispatch();
  const { data: dataHospital } = useSelector((state) => state.getHospitalFromAdding) || {};
  const { data } = useSelector((state) => state.getAllSectionByDeviceId) || {};
  const getAllData = useMemo(() => data?.data, [data?.data]);

  const [details, setDetails] = useState({
    DeviceID1: "",
    DepartmentName: "",
    HospitalName: "",
    DocName: "",
    WardNo: "",
    IMEINo: "",
    VentiOp: "",
    AliasName: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (props.show) dispatch(getHospitalDataFromAdding());
  }, [dispatch, props.show]);

  useEffect(() => {
    if (!getAllData) return;
    setDetails({
      DeviceID1: getAllData.DeviceId || "",
      DepartmentName: getAllData.Department_Name || "",
      HospitalName: getAllData.Hospital_Name || "",
      DocName: getAllData.Doctor_Name || "",
      WardNo: getAllData.Ward_No || "",
      IMEINo: getAllData.IMEI_NO || "",
      VentiOp: getAllData.Bio_Med || "",
      AliasName: getAllData.Alias_Name || "",
    });
  }, [getAllData]);

  const onChange = (key, value) => {
    setDetails((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const missing = FIELDS.find((field) => !String(details[field.key] || "").trim());
    if (missing) {
      toast.error(`Please fill ${missing.label}`);
      return;
    }

    setSubmitting(true);
    dispatch(
      updateDetailsById({
        DeviceId: details.DeviceID1,
        departmentName: details.DepartmentName,
        hospitalName: details.HospitalName,
        Doctor_Name: details.DocName,
        Ward_No: details.WardNo,
        IMEI_NO: details.IMEINo,
        Bio_Med: details.VentiOp,
        Alias_Name: details.AliasName,
      })
    );
    toast.success("Details updated successfully");
    setTimeout(() => {
      setSubmitting(false);
      props.onHide();
      window.location.reload();
    }, 500);
  };

  return (
    <Modal
      {...props}
      size="lg"
      centered
      dialogClassName={Style.regDialog}
      contentClassName={Style.regContent}
      aria-labelledby="update-device-title"
    >
      <Toaster />
      <form onSubmit={handleSubmit}>
        <div className={Style.regHeader}>
          <div>
            <h2 id="update-device-title" className={Style.regTitle}>
              Update Device Details
            </h2>
            <p className={Style.regSub}>Change hospital and clinical details for this device</p>
          </div>
          <button
            type="button"
            className={Style.regClose}
            onClick={props.onHide}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className={Style.regBody}>
          <div className={Style.regId}>
            <span>Device ID</span>
            <strong>{details.DeviceID1 || "—"}</strong>
          </div>

          <div className={Style.regGrid}>
            {FIELDS.map((field) => (
              <label
                key={field.key}
                className={`${Style.regField} ${field.full ? Style.regFieldFull : ""}`}
              >
                <span className={Style.regLabel}>{field.label}</span>
                {field.hospital ? (
                  <HospitalNameSelect
                    value={details[field.key]}
                    hospitals={dataHospital}
                    placeholder={field.placeholder}
                    onChange={(value) => onChange(field.key, value)}
                  />
                ) : (
                  <input
                    className={Style.regInput}
                    type="text"
                    name={field.key}
                    value={details[field.key]}
                    placeholder={field.placeholder}
                    onChange={(e) => onChange(field.key, e.target.value)}
                  />
                )}
              </label>
            ))}
          </div>
        </div>

        <div className={Style.regFooter}>
          <button type="button" className={Style.regCancel} onClick={props.onHide}>
            Cancel
          </button>
          <button type="submit" className={Style.regSubmit} disabled={submitting}>
            {submitting ? "Updating…" : "Update"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UpdateDetailsModal;
