import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Boxes,
  CreditCard,
  Factory,
  LayoutDashboard,
  Lock,
  MonitorSmartphone,
  PanelLeftClose,
  PanelLeftOpen,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  Headset,
  Warehouse,
  Archive,
} from "lucide-react";
import Style from "../css/SuperAdminSidebar.module.css";

const SuperAdminSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { adminInfo } = useSelector((state) => state.adminLoginReducer) || {};
  const role = adminInfo?.data?.userType;
  const isMarketing = role === "Marketing-Admin";

  const groups = [
    {
      label: "Overview",
      items: [
        { to: "/adminDashboard", label: "Dashboard", icon: LayoutDashboard },
        {
          to: isMarketing ? "/marketing_head_screen" : "/manageUsers",
          label: isMarketing ? "Marketing" : "Manage users",
          icon: Users,
        },
        { to: "/home", label: "Devices", icon: MonitorSmartphone },
        ...(role === "Super-Admin"
          ? [{ to: "/dataRetention", label: "Archive logs", icon: Archive }]
          : []),
      ],
    },
    {
      label: "Inventory",
      items: [
        { to: "/productionModel", label: "Production", icon: Factory },
        { to: "/productionDataModel", label: "Production inventory", icon: Warehouse },
        { to: "/production", label: "Add production", icon: Boxes },
        ...(role === "Super-Admin"
          ? [{ to: "/manageProductionProducts", label: "Manage products", icon: Boxes }]
          : []),
      ],
    },
    {
      label: "Operations",
      items: [
        { to: "/dispatchDashboardModule", label: "Dispatch", icon: Truck },
        { to: "/accountDasboard", label: "Account", icon: Wallet },
        { to: "/paymentDashboard", label: "Payment", icon: CreditCard },
        { to: "/Support_eng_dashboard", label: "Support", icon: Headset },
        {
          to: "/salesSideBar?name=Agva Pro ATP&projectCode=008",
          label: "Sales",
          icon: ShoppingCart,
        },
        {
          to: "/agvaMinidevice?name=Agva Pro ATP&projectCode=008",
          label: "Lock devices",
          icon: Lock,
        },
      ],
    },
  ];

  return (
    <aside
      className={`${Style.sidebar} ${collapsed ? Style.sidebarCollapsed : ""}`}
    >
      <div className={Style.brand}>
        {!collapsed ? <p className={Style.brandTitle}>Admin</p> : <span />}
        <button
          type="button"
          className={Style.toggle}
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      {groups.map((group) => (
        <div className={Style.group} key={group.label}>
          {!collapsed ? <p className={Style.groupLabel}>{group.label}</p> : null}
          {group.items.map((item) => {
            const Icon = item.icon;
            const pathOnly = item.to.split("?")[0];
            const active =
              location.pathname === pathOnly ||
              (pathOnly === "/adminDashboard" &&
                location.pathname === "/adminDashboard");
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={item.label}
                className={`${Style.link} ${active ? Style.linkActive : ""}`}
              >
                <Icon className={Style.icon} size={18} />
                <span className={collapsed ? Style.labelHidden : ""}>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      ))}
    </aside>
  );
};

export default SuperAdminSidebar;
