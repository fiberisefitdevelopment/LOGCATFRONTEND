import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ManageAdminModule from "./ManageAdminModule";
import ManageUsers from "../ManageUsers";
import AddRegisterUser from "../AddRegisterUser";
import AddEmploye from "./AddEmploye";
import Style from "../../../css/ManagerUsers.module.css";

function ManageAdminUserModel() {
  const [activeTab, setActiveTab] = useState(0);
  const navigate = useNavigate();

  const tabs = [
    { id: 0, label: "Active admin" },
    { id: 1, label: "Users" },
    { id: 3, label: "Employees" },
  ];

  return (
    <div className={Style.page}>
      <div className={Style.header}>
        <div className={Style.headerLeft}>
          <button
            type="button"
            className={Style.backBtn}
            onClick={() => navigate("/adminDashboard")}
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className={Style.title}>Manage users</h1>
            <p className={Style.subtitle}>
              Review admins, users, and employees.
            </p>
          </div>
        </div>
      </div>

      <div className={Style.toolbar}>
        <div className={Style.tabs}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`${Style.tab} ${
                activeTab === tab.id ? Style.tabActive : ""
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`${Style.addBtn} ${
            activeTab === 2 ? "" : Style.addBtnGhost
          }`}
          onClick={() => setActiveTab(2)}
        >
          Add user
        </button>
      </div>

      {activeTab === 0 && <ManageAdminModule />}
      {activeTab === 1 && <ManageUsers />}
      {activeTab === 2 && <AddRegisterUser />}
      {activeTab === 3 && <AddEmploye />}
    </div>
  );
}

export default ManageAdminUserModel;
