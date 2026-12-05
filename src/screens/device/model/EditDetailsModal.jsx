import React, { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { X } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import { registerNewDevice } from "../../../store/action/DeviceAction";
import { getHospitalDataFromAdding } from "../../../store/action/StoreSystem";
import HospitalNameSelect from "./HospitalNameSelect";
import Style from "../../../css/EditDetailsModal.module.css";

const FIELDS = [
  { key: "Alias_Name", label: "Alias Name", placeholder: "Enter alias name" },
  { key: "Department_Name", label: "Department", placeholder: "Enter department" },
  { key: "Hospital_Name", label: "Hospital Name", placeholder: "Search hospital name", hospital: true },
  { key: "Doctor_Name", label: "Doctor Name", placeholder: "Enter doctor name" },
  { key: "Ward_No", label: "Ward Number", placeholder: "Enter ward number" },
  { key: "IMEI_No", label: "IMEI Number", placeholder: "Enter IMEI number" },
  { key: "Bio_Med", label: "Bio-Med", placeholder: "Enter bio-med name", full: true },
];

const EditDetailsModal = (props) => {
  const { item } = props;
  const dispatch = useDispatch();
  const [details, setDetails] = useState({
    DeviceId: item,
    Department_Name: "",
    Hospital_Name: "",
    Doctor_Name: "",
    Ward_No: "",
    IMEI_No: "",
    Bio_Med: "",
    Alias_Name: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const { data: dataHospital } = useSelector(
    (state) => state.getHospitalFromAdding
  ) || {};

  useEffect(() => {
    if (props.show) dispatch(getHospitalDataFromAdding());
  }, [dispatch, props.show]);

  useEffect(() => {
    setDetails((prev) => ({ ...prev, DeviceId: item }));
  }, [item]);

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
      registerNewDevice({
        DeviceId: item,
        DepartmentName: details.Department_Name,
        HospitalName: details.Hospital_Name,
        DoctorName: details.Doctor_Name,
        Wardno: details.Ward_No,
        IMEINumber: details.IMEI_No,
        VentiOperator: details.Bio_Med,
        AliasName: details.Alias_Name,
        deviceType: props?.projectName,
      })
    );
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
      aria-labelledby="register-device-title"
    >
      <Toaster />
      <form onSubmit={handleSubmit}>
        <div className={Style.regHeader}>
          <div>
            <h2 id="register-device-title" className={Style.regTitle}>
              Register Device
            </h2>
            <p className={Style.regSub}>Add hospital and clinical details for this device</p>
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
            <strong>{item || "—"}</strong>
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
            {submitting ? "Registering…" : "Register"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditDetailsModal;
