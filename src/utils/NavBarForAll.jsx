import React, { useEffect, useState } from "react";
import { Navbar } from "./NavBar";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Style from "../css/NavBarForAll.module.css";
import logo from "../assets/icons/logo.png";

function formatClock(now) {
  const date = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  return { date, time };
}

function NavBarForAll() {
  const navigate = useNavigate();
  const { adminInfo } = useSelector((state) => state.adminLoginReducer) || {};
  const userRole = adminInfo?.data?.userType;
  const [clock, setClock] = useState(() => formatClock(new Date()));

  useEffect(() => {
    const timerId = setInterval(() => setClock(formatClock(new Date())), 1000);
    return () => clearInterval(timerId);
  }, []);

  return (
    <nav className={Style.navBar}>
      <div className={Style.container}>
        <button
          type="button"
          onClick={() =>
            navigate(userRole === "Super-Admin" ? "/adminDashboard" : "/")
          }
          className={Style.logoButton}
          aria-label="Go to dashboard"
        >
          <img src={logo} alt="AGVAC" className={Style.logo} />
        </button>

        <div className={Style.meta}>
          <div className={Style.clock}>
            <span className={Style.clockDate}>{clock.date}</span>
            <span className={Style.clockTime}>{clock.time}</span>
          </div>
          <span className={Style.divider} aria-hidden="true" />
          <Navbar />
        </div>
      </div>
    </nav>
  );
}

export default NavBarForAll;
