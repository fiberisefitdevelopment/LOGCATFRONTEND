import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { adminLogout } from "../store/action/AdminAction";
import Style from "../css/NavBar.module.css";
import { IoMdNotificationsOutline } from "react-icons/io";
import { FiLogOut, FiUser } from "react-icons/fi";

function getInitials(name) {
  if (!name) return "U";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  const letters = (parts[0]?.[0] || "") + (parts[1]?.[0] || "");
  return letters.toUpperCase() || "U";
}

function formatRole(role) {
  if (!role) return "User";
  return String(role).replace(/-/g, " ");
}

export function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { adminInfo } = useSelector((state) => state.adminLoginReducer);
  const { data } =
    useSelector((state) => state.getHospitalAdminUserRequestReducer) || {};

  const [userInfo, setUserInfo] = useState(false);
  const dropdownRef = useRef(null);
  const userRole = adminInfo?.data?.userType;
  const displayName =
    adminInfo?.data?.name || localStorage.getItem("name") || "Account";
  const displayEmail =
    adminInfo?.data?.email || localStorage.getItem("email") || "";
  const roleLabel = formatRole(userRole);
  const nameLooksLikeRole =
    String(displayName).replace(/-/g, " ").toLowerCase() ===
    String(roleLabel).toLowerCase();
  const profileSubtitle = nameLooksLikeRole
    ? displayEmail
    : roleLabel;
  const initials = getInitials(
    nameLooksLikeRole ? displayEmail || displayName : displayName
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserInfo(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(adminLogout(navigate));
    localStorage.setItem("userrole", userRole);
    localStorage.setItem("checkNav", true);
    setUserInfo(false);
  };

  const handleManageAccount = () => {
    if (userRole === "User" || userRole === "Doctor") {
      navigate("/update_profile_details");
    } else {
      navigate("/profileComponent");
    }
    setUserInfo(false);
  };

  return (
    <section className={Style.NavbarOuter} ref={dropdownRef}>
      <section className={Style.detailSection}>
        {userRole === "Support" ? (
          <button
            onClick={() => navigate("/notificationHandle")}
            type="button"
            className={Style.notifyBtn}
            aria-label="Notifications"
          >
            <IoMdNotificationsOutline size={18} />
          </button>
        ) : userRole === "Hospital-Admin" ? (
          <button
            type="button"
            onClick={() => navigate("/hospitalAdminUserRequest")}
            className={Style.notifyBtn}
            aria-label="User requests"
          >
            <IoMdNotificationsOutline size={18} />
            {data?.data?.length ? (
              <span className={Style.notifyCount}>{data.data.length}</span>
            ) : null}
          </button>
        ) : null}

        <button
          type="button"
          className={`${Style.profileBtn} ${userInfo ? Style.profileBtnOpen : ""}`}
          onClick={() => setUserInfo((open) => !open)}
          aria-haspopup="menu"
          aria-expanded={userInfo}
        >
          <span className={Style.avatar}>{initials}</span>
          <span className={Style.profileCopy}>
            <span className={Style.profileName}>{displayName}</span>
            <span
              className={
                nameLooksLikeRole ? Style.profileEmail : Style.profileRole
              }
            >
              {profileSubtitle}
            </span>
          </span>
        </button>
      </section>

      {userInfo && (
        <div className={Style.menu} role="menu">
          <div className={Style.menuHead}>
            <span className={Style.menuAvatar}>{initials}</span>
            <div>
              <p className={Style.menuName}>
                {userRole === "Super-Admin" ? `Dr. ${displayName}` : displayName}
              </p>
              <p className={Style.menuEmail}>{displayEmail}</p>
              {userRole === "Doctor" && adminInfo?.data?.securityCode ? (
                <p className={Style.menuKey}>
                  Profile key · {adminInfo.data.securityCode}
                </p>
              ) : null}
            </div>
          </div>

          <div className={Style.menuActions}>
            <button
              type="button"
              className={Style.menuItem}
              onClick={handleManageAccount}
            >
              <FiUser size={15} />
              Manage account
            </button>
            <button
              type="button"
              className={`${Style.menuItem} ${Style.menuItemDanger}`}
              onClick={handleLogout}
            >
              <FiLogOut size={15} />
              Logout
            </button>
          </div>

          <div className={Style.menuFooter}>
            <button
              type="button"
              className={Style.menuLink}
              onClick={() => {
                navigate("/privacyPolicy");
                setUserInfo(false);
              }}
            >
              Privacy policy
            </button>
            <span className={Style.dot} aria-hidden="true" />
            <button
              type="button"
              className={Style.menuLink}
              onClick={() => {
                navigate("/termsOfServices");
                setUserInfo(false);
              }}
            >
              Terms of service
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
