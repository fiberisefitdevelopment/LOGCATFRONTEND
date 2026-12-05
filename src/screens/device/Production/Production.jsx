import React, { useEffect, useRef, useState } from "react";
import Style from "../../../css/Production.module.css";
import { toast, Toaster } from "react-hot-toast";
import { productionDetailsAction } from "../../../store/action/DispatchDetailsAction";
import { useDispatch, useSelector } from "react-redux";
import back from "../../../assets/images/back.png";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "universal-cookie";
import { format, parse } from "date-fns";
import { listProductionProducts } from "./productionProductsApi";

const cookies = new Cookies();
const fieldClass = Style.input;

function Production() {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    deviceId: "",
    productType: "",
    serialNumber: "",
    manufacturingDate: "",
    batchNumber: "",
    simNumber: "",
    hardwareV: "",
    softwareV: "",
    displayNumber: "",
    turbineNumber: "",
    qaDoneBy: "",
    dataEnterBy: "",
    testingDoneBy: "",
    partsIssuedBy: "",
    purpose: "",
  });
  const [loadinState, setLoadingState] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [dhrSelect, setdhrSelect] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [suggestStatus, setSuggestStatus] = useState("");
  const [products, setProducts] = useState([]);
  const suggestTimer = useRef(null);
  const suggestAbort = useRef(null);
  const suggestSeq = useRef(0);
  const { adminInfo } = useSelector((state) => state.adminLoginReducer) || {};
  const isSuperAdmin = adminInfo?.data?.userType === "Super-Admin";

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    return () => {
      if (suggestTimer.current) clearTimeout(suggestTimer.current);
    };
  }, []);

  useEffect(() => {
    listProductionProducts()
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  const searchDeviceIds = (query) => {
    if (suggestTimer.current) clearTimeout(suggestTimer.current);
    if (suggestAbort.current) {
      suggestAbort.current.abort();
      suggestAbort.current = null;
    }
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      setShowSuggest(false);
      setSuggestStatus("");
      return;
    }
    const seq = ++suggestSeq.current;
    setShowSuggest(true);
    setSuggestStatus("Searching…");
    suggestTimer.current = setTimeout(async () => {
      const controller = new AbortController();
      suggestAbort.current = controller;
      try {
        const token = cookies.get("ddAdminToken");
        const { data } = await axios.get(
          `${process.env.REACT_APP_BASE_URL}/production/search-devices?q=${encodeURIComponent(
            query.trim()
          )}`,
          {
            headers: {
              "Content-type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );
        if (seq !== suggestSeq.current) return;
        const rows = Array.isArray(data?.data) ? data.data : [];
        setSuggestions(rows);
        setShowSuggest(true);
        setSuggestStatus(rows.length ? "" : "No matching devices");
      } catch (err) {
        if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") return;
        if (seq !== suggestSeq.current) return;
        setSuggestions([]);
        setShowSuggest(true);
        setSuggestStatus("Could not search devices. Check that the API is running.");
      }
    }, 120);
  };

  const dispatchHandler = (e) => {
    e.preventDefault();
    if (!form.deviceId) return toast.error("Enter Device Id");
    if (!form.productType || form.productType === "Select Product Type") {
      return toast.error("Select Product Type");
    }
    if (!form.purpose || form.purpose === "Select Purpose") {
      return toast.error("Select Purpose");
    }
    if (!form.serialNumber) return toast.error("Enter Serial Number");
    if (!form.batchNumber) return toast.error("Enter Batch No.");
    if (!form.manufacturingDate) return toast.error("Enter Date Of Manufacturing");
    if (!form.simNumber) return toast.error("Enter SIM Number");
    if (!form.displayNumber) return toast.error("Enter Display Number");
    if (!form.turbineNumber) return toast.error("Enter Turbine Number");
    if (dhrSelect === false) return toast.error("Please upload the DHR file");
    if (!form.hardwareV) return toast.error("Enter Hardware Version");
    if (!form.softwareV) return toast.error("Enter Software Version");
    if (!form.qaDoneBy) return toast.error("Enter QA Name");
    if (!form.dataEnterBy) return toast.error("Enter Data Entered By");
    if (!form.testingDoneBy) return toast.error("Enter Testing Done By");
    if (!form.partsIssuedBy) return toast.error("Enter Parts Issued By");

    dispatch(
      productionDetailsAction({
        deviceId: form.deviceId,
        productType: form.productType,
        purpose: form.purpose,
        batchNumber: form.batchNumber,
        manufacturingDate: form.manufacturingDate,
        serialNumber: form.serialNumber,
        qaDoneBy: form.qaDoneBy,
        dataEnteredBy: form.dataEnterBy,
        testingDoneBy: form.testingDoneBy,
        partsIssuedBy: form.partsIssuedBy,
        simNumber: form.simNumber,
        hw_version: form.hardwareV,
        sw_version: form.softwareV,
        turbineNumber: form.turbineNumber,
        displayNumber: form.displayNumber,
      })
    );
  };

  const handleImageSelect = (event) => {
    setSelectedImage(event.target.files[0]);
    setdhrSelect(false);
  };

  const generateDhrFile = async (e) => {
    e.preventDefault();
    if (!selectedImage) {
      toast.error("Please select a DHR file");
      return;
    }
    if (!form.deviceId) {
      toast.error("Enter Device Id before uploading DHR");
      return;
    }
    const formData = new FormData();
    formData.append("file", selectedImage);
    try {
      setLoadingState(true);
      await axios.post(
        `${process.env.REACT_APP_BASE_URL}/production/upload-production-file/${form.deviceId}/DHR-FILE`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setdhrSelect(true);
      toast.success("Uploaded DHR file");
    } catch (error) {
      toast.error("DHR upload failed");
    } finally {
      setLoadingState(false);
    }
  };

  const handleDateChange = (event) => {
    const dateValue = event.target.value;
    setSelectedDate(dateValue);
    if (dateValue) {
      const parsedDate = parse(dateValue, "yyyy-MM-dd", new Date());
      setField("manufacturingDate", format(parsedDate, "d MMMM yyyy"));
    } else {
      setField("manufacturingDate", "");
    }
  };

  return (
    <>
      <Toaster />
      <div className={Style.page}>
        <div className={Style.card}>
          <div className={Style.header}>
            <Link to="/productionModel" className={Style.backBtn}>
              <img src={back} alt="Back" />
            </Link>
            <h1 className={Style.title}>Add production</h1>
          </div>
          <p className={Style.subtitle}>
            Upload the DHR first, then submit manufacturing details. Saving
            writes one row in the production register for this device ID (updates
            if it already exists).
            {isSuperAdmin ? (
              <>
                {" "}
                <Link to="/manageProductionProducts">Manage products</Link>
              </>
            ) : null}
          </p>

          <form onSubmit={dispatchHandler}>
            <div className={Style.grid}>
              <div className={Style.field}>
                <label htmlFor="deviceId">Device Id</label>
                <input
                  id="deviceId"
                  className={fieldClass}
                  autoComplete="off"
                  placeholder="Type at least 2 characters to search"
                  value={form.deviceId}
                  onChange={(e) => {
                    setField("deviceId", e.target.value);
                    searchDeviceIds(e.target.value);
                  }}
                  onFocus={() => {
                    if (form.deviceId.trim().length >= 2) setShowSuggest(true);
                  }}
                  onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
                />
                {showSuggest && (
                  <ul className={Style.suggestList}>
                    {suggestStatus ? (
                      <li className={Style.suggestEmpty}>{suggestStatus}</li>
                    ) : null}
                    {suggestions.map((item) => {
                      const id = item.deviceId || item.DeviceId;
                      if (!id) return null;
                      return (
                        <li key={id}>
                          <button
                            type="button"
                            className={Style.suggestItem}
                            onMouseDown={(ev) => {
                              ev.preventDefault();
                              setField("deviceId", id);
                              setShowSuggest(false);
                            }}
                          >
                            {id}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <span className={Style.hint}>
                  Matches registered devices. Suggestions appear as you type.
                </span>
              </div>

              <div className={Style.field}>
                <label htmlFor="productType">Product Type</label>
                <select
                  id="productType"
                  className={Style.select}
                  value={form.productType}
                  onChange={(e) => setField("productType", e.target.value)}
                >
                  <option value="">Select Product Type</option>
                  {products.map((item) => (
                    <option key={item._id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={Style.field}>
                <label htmlFor="purpose">Purpose</label>
                <select
                  id="purpose"
                  className={Style.select}
                  value={form.purpose}
                  onChange={(e) => setField("purpose", e.target.value)}
                >
                  <option value="">Select Purpose</option>
                  <option>Sold</option>
                  <option>Demo</option>
                </select>
              </div>

              <div className={Style.field}>
                <label htmlFor="serialNumber">Serial Number</label>
                <input
                  id="serialNumber"
                  className={fieldClass}
                  placeholder="Enter Serial Number"
                  value={form.serialNumber}
                  onChange={(e) => setField("serialNumber", e.target.value)}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="batchNumber">Batch Number</label>
                <input
                  id="batchNumber"
                  className={fieldClass}
                  placeholder="Enter Batch Number"
                  value={form.batchNumber}
                  onChange={(e) => setField("batchNumber", e.target.value)}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="qaDoneBy">QA Done By</label>
                <input
                  id="qaDoneBy"
                  className={fieldClass}
                  placeholder="Enter QA Name"
                  value={form.qaDoneBy}
                  onChange={(e) => setField("qaDoneBy", e.target.value)}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="dataEnterBy">Data Entered By</label>
                <input
                  id="dataEnterBy"
                  className={fieldClass}
                  placeholder="Enter Data Entered By"
                  value={form.dataEnterBy}
                  onChange={(e) => setField("dataEnterBy", e.target.value)}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="testingDoneBy">Testing Done By</label>
                <input
                  id="testingDoneBy"
                  className={fieldClass}
                  placeholder="Enter Testing Done By"
                  value={form.testingDoneBy}
                  onChange={(e) => setField("testingDoneBy", e.target.value)}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="partsIssuedBy">Parts Issued By</label>
                <input
                  id="partsIssuedBy"
                  className={fieldClass}
                  placeholder="Enter Parts Issued By"
                  value={form.partsIssuedBy}
                  onChange={(e) => setField("partsIssuedBy", e.target.value)}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="mfgDate">Manufacturing Date</label>
                <input
                  id="mfgDate"
                  type="date"
                  className={fieldClass}
                  value={selectedDate}
                  onChange={handleDateChange}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="turbineNumber">Turbine Number</label>
                <input
                  id="turbineNumber"
                  className={fieldClass}
                  placeholder="Enter Turbine Number"
                  value={form.turbineNumber}
                  onChange={(e) => setField("turbineNumber", e.target.value)}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="simNumber">Sim Number</label>
                <input
                  id="simNumber"
                  className={fieldClass}
                  placeholder="Enter Sim Number"
                  value={form.simNumber}
                  onChange={(e) => setField("simNumber", e.target.value)}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="displayNumber">Display Number</label>
                <input
                  id="displayNumber"
                  className={fieldClass}
                  placeholder="Enter Display Number"
                  value={form.displayNumber}
                  onChange={(e) => setField("displayNumber", e.target.value)}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="hardwareV">Hardware Version</label>
                <input
                  id="hardwareV"
                  className={fieldClass}
                  placeholder="e.g. 1.2"
                  value={form.hardwareV}
                  onChange={(e) => setField("hardwareV", e.target.value)}
                />
              </div>

              <div className={Style.field}>
                <label htmlFor="softwareV">Software Version</label>
                <input
                  id="softwareV"
                  className={fieldClass}
                  placeholder="e.g. 3.4.1"
                  value={form.softwareV}
                  onChange={(e) => setField("softwareV", e.target.value)}
                />
              </div>
            </div>

            <div className={Style.field} style={{ marginTop: "1.15rem" }}>
              <label htmlFor="dhrFile">DHR File</label>
              <div className={Style.dhrRow}>
                <input
                  id="dhrFile"
                  type="file"
                  className={fieldClass}
                  onChange={handleImageSelect}
                />
                <button type="button" className={Style.uploadBtn} onClick={generateDhrFile}>
                  {loadinState ? "Uploading…" : "Upload"}
                </button>
              </div>
              {dhrSelect && <p className={Style.ok}>DHR uploaded for this device ID.</p>}
            </div>

            <button type="submit" className={Style.submitBtn}>
              Submit
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default Production;
