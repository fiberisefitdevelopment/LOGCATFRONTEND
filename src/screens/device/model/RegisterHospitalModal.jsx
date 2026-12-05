import React, { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { Country } from "country-state-city";
import { X } from "lucide-react";
import { toast } from "react-hot-toast";
import { getNewHospitalData, getHospitalDataFromAdding } from "../../../store/action/StoreSystem";
import { getPincodeData } from "../../../store/action/DispatchDetailsAction";
import Style from "../../../css/EditDetailsModal.module.css";

const EMPTY = {
  Hospital_Name: "",
  Hospital_Address: "",
  Country: "India",
  State: "",
  City: "",
  District: "",
  Pincode: "",
};

function hospitalApiMessage(error) {
  const body = error?.response?.data;
  return (
    body?.message ||
    body?.msg ||
    body?.data?.err?.msg ||
    error?.message ||
    "Could not register hospital. Please try again."
  );
}

const RegisterHospitalModal = ({ show, onHide }) => {
  const dispatch = useDispatch();
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const countries = Country.getAllCountries();
  const { data: pincodePayload } = useSelector(
    (state) => state.getPiincodeDatReducer
  ) || {};
  const pincodeRow = pincodePayload?.data?.[0];

  useEffect(() => {
    if (!show) {
      setForm(EMPTY);
      setSubmitting(false);
      setFeedback(null);
    }
  }, [show]);

  useEffect(() => {
    if (!pincodeRow) return;
    setForm((prev) => ({
      ...prev,
      State: pincodeRow.state || prev.State,
      City: pincodeRow.city || prev.City,
      District: pincodeRow.district || prev.District,
    }));
  }, [pincodeRow]);

  const onChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key === "Pincode" && String(value).length === 6) {
      dispatch(getPincodeData(value));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const required = [
      ["Hospital_Name", "Hospital name"],
      ["Hospital_Address", "Address"],
      ["Country", "Country"],
      ["State", "State"],
      ["City", "City"],
      ["District", "District"],
      ["Pincode", "PIN code"],
    ];
    const missing = required.find(([key]) => !String(form[key] || "").trim());
    if (missing) {
      const text = `Please fill ${missing[1]}`;
      setFeedback({ type: "error", text });
      toast.error(text);
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await dispatch(
        getNewHospitalData({
          Hospital_Name: form.Hospital_Name.trim(),
          Hospital_Address: form.Hospital_Address.trim(),
          Country: form.Country.trim(),
          State: form.State.trim(),
          City: form.City.trim(),
          District: form.District.trim(),
          Pincode: String(form.Pincode).trim(),
        })
      );
      const text =
        result?.msg ||
        result?.message ||
        `${form.Hospital_Name.trim()} registered successfully`;
      setFeedback({ type: "success", text });
      toast.success(text);
      dispatch(getHospitalDataFromAdding());
      setTimeout(() => onHide(), 1200);
    } catch (error) {
      const text = hospitalApiMessage(error);
      setFeedback({ type: "error", text });
      toast.error(text);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="lg"
      centered
      dialogClassName={Style.regDialog}
      contentClassName={Style.regContent}
      aria-labelledby="register-hospital-title"
    >
      <form onSubmit={handleSubmit}>
        <div className={Style.regHeader}>
          <div>
            <h2 id="register-hospital-title" className={Style.regTitle}>
              Register Hospital
            </h2>
            <p className={Style.regSub}>
              Add a hospital to the catalog used when registering devices
            </p>
          </div>
          <button
            type="button"
            className={Style.regClose}
            onClick={onHide}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className={Style.regBody}>
          {feedback ? (
            <div
              className={
                feedback.type === "success"
                  ? Style.regAlertSuccess
                  : Style.regAlertError
              }
              role="status"
            >
              {feedback.text}
            </div>
          ) : null}
          <div className={Style.regGrid}>
            <label className={`${Style.regField} ${Style.regFieldFull}`}>
              <span className={Style.regLabel}>Hospital Name</span>
              <input
                className={Style.regInput}
                type="text"
                value={form.Hospital_Name}
                placeholder="Enter hospital or consignee name"
                onChange={(e) => onChange("Hospital_Name", e.target.value)}
              />
            </label>

            <label className={`${Style.regField} ${Style.regFieldFull}`}>
              <span className={Style.regLabel}>Address</span>
              <textarea
                className={`${Style.regInput} ${Style.regTextarea}`}
                rows={2}
                value={form.Hospital_Address}
                placeholder="Enter hospital address"
                onChange={(e) => onChange("Hospital_Address", e.target.value)}
              />
            </label>

            <label className={Style.regField}>
              <span className={Style.regLabel}>Country</span>
              <input
                className={Style.regInput}
                type="text"
                list="country-list-hospital"
                value={form.Country}
                placeholder="Enter country"
                onChange={(e) => onChange("Country", e.target.value)}
              />
            </label>

            <label className={Style.regField}>
              <span className={Style.regLabel}>PIN Code</span>
              <input
                className={Style.regInput}
                type="text"
                inputMode="numeric"
                value={form.Pincode}
                placeholder="Enter PIN code"
                onChange={(e) => onChange("Pincode", e.target.value)}
              />
            </label>

            <label className={Style.regField}>
              <span className={Style.regLabel}>State</span>
              <input
                className={Style.regInput}
                type="text"
                value={form.State}
                placeholder="Enter state"
                onChange={(e) => onChange("State", e.target.value)}
              />
            </label>

            <label className={Style.regField}>
              <span className={Style.regLabel}>City</span>
              <input
                className={Style.regInput}
                type="text"
                value={form.City}
                placeholder="Enter city"
                onChange={(e) => onChange("City", e.target.value)}
              />
            </label>

            <label className={`${Style.regField} ${Style.regFieldFull}`}>
              <span className={Style.regLabel}>District</span>
              <input
                className={Style.regInput}
                type="text"
                value={form.District}
                placeholder="Enter district"
                onChange={(e) => onChange("District", e.target.value)}
              />
            </label>
          </div>
          <datalist id="country-list-hospital">
            {countries.map((country) => (
              <option key={country.isoCode} value={country.name} />
            ))}
          </datalist>
        </div>

        <div className={Style.regFooter}>
          <button type="button" className={Style.regCancel} onClick={onHide}>
            Cancel
          </button>
          <button type="submit" className={Style.regSubmit} disabled={submitting}>
            {submitting ? "Registering…" : "Register Hospital"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default RegisterHospitalModal;
