import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Modal } from "flowbite-react";
import {
  appDisapprovePendingDataAction,
  getActiveAdminDataAction,
} from "../../../store/action/AdminDashboard";
import Style from "../../../css/ManagerUsers.module.css";

function displayValue(value) {
  if (value == null || value === "") return "—";
  return value;
}

function formatDate(value) {
  if (!value) return "—";
  const raw = String(value);
  if (raw.includes("GMT")) {
    const parts = raw.split("GMT")[0].trim().split(" ");
    return parts.slice(0, 4).join(" ");
  }
  return raw;
}

function ManageAdminModule() {
  const [openModal, setOpenModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const { loading, data } = useSelector((state) => state.getActiveAdminReducer);
  const adminData = data?.data || [];
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getActiveAdminDataAction());
  }, [dispatch]);

  const selectedId = selected?._id;

  return (
    <div className={Style.card}>
      {adminData.length > 0 ? (
        <table className={Style.table}>
          <thead>
            <tr>
              <th>User name</th>
              <th>Department</th>
              <th>Contact</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {adminData.map((item) => (
              <tr key={item._id}>
                <td className={Style.name}>{displayValue(item.firstName)}</td>
                <td>{displayValue(item.department)}</td>
                <td>{displayValue(item.contactNumber)}</td>
                <td>
                  <button
                    type="button"
                    className={Style.moreBtn}
                    onClick={() => {
                      setSelected(item);
                      setOpenModal(true);
                    }}
                  >
                    More
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className={Style.empty}>
          {loading ? "Loading admins…" : "No admins found."}
        </p>
      )}

      <Modal show={openModal} size="xl" onClose={() => setOpenModal(false)} popup>
        <Modal.Header />
        <h3 className="mb-2 text-center text-lg font-semibold text-gray-900">
          Admin details
        </h3>
        <Modal.Body>
          {selected ? (
            <div className={Style.modalGrid}>
              <div className={Style.modalItem}>
                <label>Name</label>
                <span>{displayValue(selected.firstName)}</span>
              </div>
              <div className={Style.modalItem}>
                <label>Email</label>
                <span>{displayValue(selected.email)}</span>
              </div>
              <div className={Style.modalItem}>
                <label>Department</label>
                <span>{displayValue(selected.department)}</span>
              </div>
              <div className={Style.modalItem}>
                <label>Hospital</label>
                <span>{displayValue(selected.hospitalName)}</span>
              </div>
              <div className={Style.modalItem}>
                <label>Contact</label>
                <span>{displayValue(selected.contactNumber)}</span>
              </div>
              <div className={Style.modalItem}>
                <label>User type</label>
                <span>{displayValue(selected.userType)}</span>
              </div>
              <div className={Style.modalItem}>
                <label>Last login</label>
                <span>{formatDate(selected.lastLogin)}</span>
              </div>
              <div className={Style.modalItem}>
                <label>Registered on</label>
                <span>{formatDate(selected.requestedOn)}</span>
              </div>
              <div className={Style.modalItem}>
                <label>Country</label>
                <span>{displayValue(selected.countryName)}</span>
              </div>
              <div className={Style.modalItem}>
                <label>State</label>
                <span>{displayValue(selected.stateName)}</span>
              </div>
              <div className={Style.modalItem}>
                <label>Account status</label>
                <span>{displayValue(selected.accountStatus)}</span>
              </div>
            </div>
          ) : null}
        </Modal.Body>
        <Modal.Footer>
          <div className={Style.footerActions}>
            {selected?.accountStatus === "Active" ? (
              <button
                type="button"
                className={Style.removeBtn}
                onClick={() => {
                  dispatch(
                    appDisapprovePendingDataAction({
                      accountStatus: "Inactive",
                      _id: selectedId,
                    })
                  );
                  setOpenModal(false);
                  alert("Remove access successfully");
                }}
              >
                Remove access
              </button>
            ) : (
              <button
                type="button"
                className={Style.grantBtn}
                onClick={() => {
                  dispatch(
                    appDisapprovePendingDataAction({
                      accountStatus: "Active",
                      _id: selectedId,
                    })
                  );
                  setOpenModal(false);
                  alert("Grant access successfully");
                }}
              >
                Grant access
              </button>
            )}
          </div>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ManageAdminModule;
