import React from "react";
import { useSelector } from "react-redux";
import SuperAdminSidebar from "./SuperAdminSidebar";
import Style from "../css/SuperAdminSidebar.module.css";

export default function SuperAdminShell({ children }) {
  const { adminInfo } = useSelector((state) => state.adminLoginReducer) || {};
  const role = adminInfo?.data?.userType;
  const hasToken = Boolean(localStorage.getItem("ddAdminToken"));
  const showSidebar =
    hasToken && (role === "Super-Admin" || role === "Marketing-Admin");

  if (!showSidebar) return children;

  return (
    <div className={Style.shell}>
      <SuperAdminSidebar />
      <div className={Style.main}>{children}</div>
    </div>
  );
}
