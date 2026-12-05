/* eslint-disable */
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Building2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  MoreVertical,
  Pencil,
  Search,
  UserPlus,
  Lock,
  Unlock,
} from "lucide-react";
import {
  getRegisteredDetailsById,
  getRequestUserDataAction,
  getSingleDeviceIdDetails,
  newDeviceAction,
  trackHistorydataAction,
} from "../../store/action/DeviceAction";
import EditDetailsModal from "./model/EditDetailsModal";
import UpdateDetailsModal from "./model/UpdateDetailsModal";
import RegisterHospitalModal from "./model/RegisterHospitalModal";
import { Toaster } from "react-hot-toast";
import Style from "../../css/DevicePage.module.css";

const RECORDS_PER_PAGE = 20;
const COLUMNS = [
  "Device ID",
  "Status",
  "Last Active",
  "Lock",
  "Hospital Name",
  "Ward No.",
  "Doctor",
  "Actions",
];

const displayValue = (value) => {
  if (value == null || value === "") return "—";
  return value;
};

function formatLastActive(value) {
  if (value == null || value === "" || value === "--") return "—";
  const raw = String(value).trim();
  const isoish = raw.includes("T") ? raw : raw.replace(" ", "T");
  let date = new Date(isoish);
  if (Number.isNaN(date.getTime())) {
    const dmy = raw.match(
      /^(\d{2})-(\d{2})-(\d{4})[ T](\d{2}):(\d{2})(?::(\d{2}))?/
    );
    if (dmy) {
      date = new Date(
        `${dmy[3]}-${dmy[2]}-${dmy[1]}T${dmy[4]}:${dmy[5]}:${dmy[6] || "00"}`
      );
    }
  }
  if (Number.isNaN(date.getTime())) return raw;
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
}

const getDeviceInfo = (item) => item?.deviceInfo?.[0] || null;

function resolveLock(item) {
  const info = getDeviceInfo(item);
  const isLocked = info?.isLocked ?? item?.isLocked;
  const lockedStatus = String(info?.lockedStatus || item?.lockedStatus || "").trim();
  const key = lockedStatus.toLowerCase();
  if (key.includes("unlock pending")) return { locked: false, label: "Unlock Pending" };
  if (key.includes("lock pending")) return { locked: true, label: "Lock Pending" };
  if (key === "locked") return { locked: true, label: "Locked" };
  if (key === "unlocked") return { locked: false, label: "Unlocked" };
  const locked =
    isLocked === true || isLocked === 1 || isLocked === "1" || String(isLocked).toLowerCase() === "true";
  return { locked, label: locked ? "Locked" : "Unlocked" };
}

function LockBadge({ item }) {
  const lock = resolveLock(item);
  return (
    <span
      className={`${Style.dsStatus} ${
        lock.locked ? Style.dsLockLocked : Style.dsLockUnlocked
      }`}
    >
      {lock.locked ? <Lock size={12} /> : <Unlock size={12} />}
      {lock.label}
    </span>
  );
}

function StatusBadge({ status, lastActive }) {
  const key = String(status || "").toUpperCase();
  if (key === "ACTIVE") {
    return (
      <span className={`${Style.dsStatus} ${Style.dsStatusActive}`}>
        <span className={Style.dsStatusDot} />
        Active
      </span>
    );
  }
  if (key === "STANDBY") {
    return (
      <span className={`${Style.dsStatus} ${Style.dsStatusStandby}`}>
        <span className={Style.dsStatusDot} />
        Standby
      </span>
    );
  }
  if (key === "OFFLINE" || key === "INACTIVE") {
    return (
      <span className={`${Style.dsStatus} ${Style.dsStatusOffline}`}>
        <span className={Style.dsStatusDot} />
        {key === "INACTIVE" ? "Inactive" : "Offline"}
      </span>
    );
  }
  return <span className={Style.dsMuted}>—</span>;
}

function getVisiblePages(current, total) {
  if (!total || total < 1 || Number.isNaN(total)) return [];
  const delta = 2;
  const start = Math.max(1, current - delta);
  const end = Math.min(total, current + delta);
  const pages = [];
  for (let i = start; i <= end; i += 1) pages.push(i);
  return pages;
}

const MENU_WIDTH = 176;

function ActionMenu({ open, items, onToggle, onClose }) {
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const menuHeight = items.length * 40 + 12;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow < menuHeight + 12
        ? rect.top - menuHeight - 6
        : rect.bottom + 6;
    const left = Math.max(8, rect.right - MENU_WIDTH);
    setPosition({ top, left });
  }, [open, items.length]);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event) => {
      if (
        !buttonRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        onClose();
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    const handleViewport = () => onClose();
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    window.addEventListener("resize", handleViewport);
    window.addEventListener("scroll", handleViewport, true);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("resize", handleViewport);
      window.removeEventListener("scroll", handleViewport, true);
    };
  }, [open, onClose]);

  return (
    <div className={Style.dsMenuWrap}>
      <button
        ref={buttonRef}
        type="button"
        className={`${Style.dsKebab} ${open ? Style.dsKebabOpen : ""}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open actions"
        onClick={onToggle}
      >
        <MoreVertical size={16} />
      </button>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              className={Style.dsMenu}
              role="menu"
              style={{ top: position.top, left: position.left, width: MENU_WIDTH }}
            >
              {items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  className={Style.dsMenuItem}
                  onClick={() => {
                    onClose();
                    item.onSelect();
                  }}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>,
            document.body
          )
        : null}
    </div>
  );
}

export default function DeviceNew() {
  const [query, setQuery] = useState("");
  const [lockFilter, setLockFilter] = useState("all");
  const [liveFilter, setLiveFilter] = useState("all");
  const [sendDataToEdit, setSendDataToEdit] = useState();
  const [deviceIDToEdit, setDeviceIdToEdit] = useState();
  const [formData, setFormData] = useState({
    deviceId: "",
    state: "",
    city: "",
    ASM_RSM: "",
    hospitalName: "",
    purpose: "",
    serialNumber: "",
  });
  const [showModal, setShowModal] = useState(false);
  const [modalShow, setModalShow] = useState(false);
  const [modalShow1, setModalShow1] = useState(false);
  const [hospitalModal, setHospitalModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const closeMenu = useCallback(() => setOpenMenuId(null), []);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const newDeviceReducer = useSelector((state) => state.newDeviceReducer);
  const { loading, data, error } = newDeviceReducer;
  const adminLoginReducer = useSelector((state) => state.adminLoginReducer);
  const { adminInfo } = adminLoginReducer;
  const adminProfile = adminInfo?.data?.userType;

  const code = searchParams.get("code");
  const projectName = searchParams.get("name");
  const projectCode = searchParams.get("projectCode");

  const currentPage = parseInt(data?.currentPage, 10) || 1;
  const totalPages = parseInt(data?.totalPages, 10) || 0;

  const records = useMemo(() => {
    const list = data?.data?.data;
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    return list.filter((item) => {
      if (!item?.deviceId || seen.has(item.deviceId)) return false;
      seen.add(item.deviceId);
      return true;
    });
  }, [data]);

  const fetchDevices = useCallback(
    (page = 1, searchData = query, nextLock = lockFilter, nextLive = liveFilter) => {
      dispatch(
        newDeviceAction({
          page,
          limit: RECORDS_PER_PAGE,
          searchData,
          projectCode,
          lockStatus: nextLock,
          liveStatus: nextLive,
        })
      );
    },
    [dispatch, projectCode, query, lockFilter, liveFilter]
  );

  useEffect(() => {
    dispatch(
      newDeviceAction({
        page: 1,
        limit: RECORDS_PER_PAGE,
        searchData: "",
        projectCode,
        lockStatus: "all",
        liveStatus: "all",
      })
    );
    dispatch(getRegisteredDetailsById(code));
  }, [code, dispatch, projectCode]);

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setQuery(value);
    if (value === "") {
      fetchDevices(1, "", lockFilter, liveFilter);
    }
  };

  const handleSearch = (event) => {
    if (event.key === "Enter") {
      fetchDevices(1, event.target.value.trim());
    }
  };

  const handleClickSearch = () => {
    fetchDevices(1, query.trim());
  };

  const handleInputChange = (event) => {
    const { id, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [id]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    dispatch(
      trackHistorydataAction({
        deviceId: formData?.deviceId,
        state: formData?.state,
        city: formData?.city,
        ASM_RSM: formData?.ASM_RSM,
        hospitalName: formData?.hospitalName,
        purpose: formData?.purpose,
        serialNumber: formData?.serialNumber,
      })
    );
  };

  const goToOverview = (deviceId) => {
    navigate(
      `/deviceOverview?code=${code}&projectName=${projectName}&DeviceId=${deviceId}&projectCode=${projectCode}&page=${currentPage}&from=summary`
    );
  };

  const handleEdit = (item) => {
    setModalShow1(true);
    setSendDataToEdit(item);
    setDeviceIdToEdit(item?.deviceId);
    dispatch(getSingleDeviceIdDetails(item?.deviceId));
    localStorage.setItem("item1", JSON.stringify(item));
  };

  const handleRegister = (item) => {
    setModalShow(true);
    localStorage.setItem("DeviceId", JSON.stringify(item.deviceId));
  };

  const restrictedRoles = ["User", "Doctor", "Assistant"];
  const canRegisterHospital =
    !!adminProfile &&
    !restrictedRoles.includes(adminProfile) &&
    adminProfile !== "Hospital-Admin";
  const visiblePages = getVisiblePages(currentPage, totalPages);

  const getActionItems = (item, hasInfo) => {
    const items = [];

    if (!hasInfo) {
      const registerIsPrimary =
        !restrictedRoles.includes(adminProfile) &&
        adminProfile !== "Hospital-Admin";
      if (registerIsPrimary) {
        items.push({
          label: "More",
          icon: <Eye size={15} />,
          onSelect: () => goToOverview(item.deviceId),
        });
      }
    }

    if (restrictedRoles.includes(adminProfile)) {
      if (hasInfo && item.isAssigned !== true) {
        items.push({
          label: "Request",
          icon: <UserPlus size={15} />,
          onSelect: () => dispatch(getRequestUserDataAction(item.deviceId)),
        });
      }
    } else if (adminProfile !== "Hospital-Admin") {
      if (hasInfo) {
        items.push({
          label: "Edit",
          icon: <Pencil size={15} />,
          onSelect: () => handleEdit(item),
        });
      }
    }

    return items;
  };

  return (
    <div className={Style.dsPage}>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          success: { style: { background: "#065f46", color: "#fff" } },
          error: { style: { background: "#9f1239", color: "#fff" } },
        }}
      />
      <div className={Style.dsInner}>
        <header className={Style.dsHeader}>
          <div className={Style.dsHeaderLeft}>
            <button
              type="button"
              className={Style.dsBackBtn}
              onClick={() => navigate("/home")}
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className={Style.dsTitle}>Device Summary</h1>
              <p className={Style.dsSubtitle}>
                Search, review, and manage registered devices
              </p>
            </div>
          </div>
          {projectName ? (
            <span className={Style.dsProjectChip}>{projectName}</span>
          ) : null}
        </header>

        <section className={Style.dsCard}>
          <div className={Style.dsToolbar}>
            <div className={Style.dsSearchWrap}>
              <Search size={16} className={Style.dsSearchIcon} />
              <input
                className={Style.dsSearchInput}
                type="text"
                value={query}
                placeholder="Search by device ID"
                onChange={handleSearchChange}
                onKeyDown={handleSearch}
              />
              <button
                type="button"
                className={Style.dsSearchBtn}
                onClick={handleClickSearch}
              >
                Search
              </button>
            </div>
            <div className={Style.dsToolbarActions}>
              {canRegisterHospital ? (
                <button
                  type="button"
                  className={Style.dsHospitalBtn}
                  onClick={() => setHospitalModal(true)}
                >
                  <Building2 size={15} />
                  Register Hospital
                </button>
              ) : null}
              <span className={Style.dsResultMeta}>
                {loading
                  ? "Loading…"
                  : `${data?.totalDataCount ?? records.length} device${
                      (data?.totalDataCount ?? records.length) === 1 ? "" : "s"
                    }`}
              </span>
            </div>
          </div>
          <div className={Style.dsFilterRow}>
            <div className={Style.dsFilterGroup}>
              <span className={Style.dsFilterLabel}>Live</span>
              {[
                { key: "all", label: "All" },
                { key: "active", label: "Active" },
                { key: "standby", label: "Standby" },
                { key: "offline", label: "Offline" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`${Style.dsFilterChip} ${
                    liveFilter === item.key ? Style.dsFilterChipActive : ""
                  }`}
                  onClick={() => {
                    setLiveFilter(item.key);
                    fetchDevices(1, query.trim(), lockFilter, item.key);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className={Style.dsFilterGroup}>
              <span className={Style.dsFilterLabel}>Lock</span>
              {[
                { key: "all", label: "All" },
                { key: "locked", label: "Locked" },
                { key: "unlocked", label: "Unlocked" },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`${Style.dsFilterChip} ${
                    lockFilter === item.key ? Style.dsFilterChipActive : ""
                  }`}
                  onClick={() => {
                    setLockFilter(item.key);
                    fetchDevices(1, query.trim(), item.key, liveFilter);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className={Style.dsTableWrap}>
            <table className={Style.dsTable}>
              <colgroup>
                <col className={Style.dsColId} />
                <col className={Style.dsColStatus} />
                <col className={Style.dsColLastActive} />
                <col className={Style.dsColDept} />
                <col className={Style.dsColHospital} />
                <col className={Style.dsColWard} />
                <col className={Style.dsColDoctor} />
                <col className={Style.dsColActions} />
              </colgroup>
              <thead>
                <tr>
                  {COLUMNS.map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.length > 0 ? (
                  records.map((item) => {
                    const info = getDeviceInfo(item);
                    const hasInfo = item?.deviceInfo?.length > 0;
                    const canRegisterDevice =
                      !hasInfo &&
                      !restrictedRoles.includes(adminProfile) &&
                      adminProfile !== "Hospital-Admin";
                    const menuItems = getActionItems(item, hasInfo);
                    return (
                      <tr key={item.deviceId}>
                        <td>
                          <span
                            className={Style.dsDeviceId}
                            title={item.deviceId}
                          >
                            {item.deviceId}
                          </span>
                        </td>
                        <td>
                          <StatusBadge status={item.liveStatus || item.message} />
                        </td>
                        <td>
                          <span
                            className={Style.dsLastActive}
                            title={item.lastActive || ""}
                          >
                            {formatLastActive(item.lastActive)}
                          </span>
                        </td>
                        <td>
                          <LockBadge item={item} />
                        </td>
                        <td>
                          <span
                            className={Style.dsClamp}
                            title={info?.Hospital_Name || ""}
                          >
                            {displayValue(info?.Hospital_Name)}
                          </span>
                        </td>
                        <td>{displayValue(info?.Ward_No)}</td>
                        <td>{displayValue(info?.Doctor_Name)}</td>
                        <td>
                          <div className={Style.dsActionCell}>
                            {canRegisterDevice ? (
                              <button
                                type="button"
                                className={Style.dsRowBtnPrimary}
                                onClick={() => handleRegister(item)}
                              >
                                Register Device
                              </button>
                            ) : (
                              <button
                                type="button"
                                className={Style.dsRowBtn}
                                onClick={() => goToOverview(item.deviceId)}
                              >
                                More
                              </button>
                            )}
                            {menuItems.length > 0 ? (
                              <ActionMenu
                                open={openMenuId === item.deviceId}
                                items={menuItems}
                                onToggle={() =>
                                  setOpenMenuId((current) =>
                                    current === item.deviceId ? null : item.deviceId
                                  )
                                }
                                onClose={closeMenu}
                              />
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={COLUMNS.length}>
                      <div className={Style.dsEmpty}>
                        {loading ? (
                          <>
                            <Loader2
                              size={22}
                              className={Style.dsSpinner}
                            />
                            Loading devices…
                          </>
                        ) : (
                          error || "No devices found"
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && !error ? (
            <nav className={Style.dsPagination} aria-label="Device list pages">
              <button
                type="button"
                className={Style.dsPageBtn}
                disabled={currentPage <= 1 || loading}
                onClick={() => fetchDevices(currentPage - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              {visiblePages[0] > 1 ? (
                <>
                  <button
                    type="button"
                    className={Style.dsPageNum}
                    onClick={() => fetchDevices(1)}
                  >
                    1
                  </button>
                  {visiblePages[0] > 2 ? (
                    <span className={Style.dsPageEllipsis}>…</span>
                  ) : null}
                </>
              ) : null}
              {visiblePages.map((page) => (
                <button
                  key={page}
                  type="button"
                  className={`${Style.dsPageNum} ${
                    page === currentPage ? Style.dsPageNumActive : ""
                  }`}
                  onClick={() => fetchDevices(page)}
                >
                  {page}
                </button>
              ))}
              {visiblePages[visiblePages.length - 1] < totalPages ? (
                <>
                  {visiblePages[visiblePages.length - 1] < totalPages - 1 ? (
                    <span className={Style.dsPageEllipsis}>…</span>
                  ) : null}
                  <button
                    type="button"
                    className={Style.dsPageNum}
                    onClick={() => fetchDevices(totalPages)}
                  >
                    {totalPages}
                  </button>
                </>
              ) : null}
              <button
                type="button"
                className={Style.dsPageBtn}
                disabled={currentPage >= totalPages || loading}
                onClick={() => fetchDevices(currentPage + 1)}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </nav>
          ) : null}
        </section>
      </div>

      <RegisterHospitalModal
        show={hospitalModal}
        onHide={() => setHospitalModal(false)}
      />
      <UpdateDetailsModal
        show={modalShow1}
        onHide={() => setModalShow1(false)}
        {...sendDataToEdit}
        devicdId={deviceIDToEdit}
      />
      <EditDetailsModal
        show={modalShow}
        projectName={projectName}
        onHide={() => setModalShow(false)}
        {...sendDataToEdit}
        item={JSON.parse(localStorage.getItem("DeviceId"))}
      />

      {showModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-96 shadow-lg">
            <div className="flex justify-between items-center px-4 py-2 border-b">
              <h2 className="text-lg font-semibold">Add History</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-600 hover:text-gray-900"
              >
                &times;
              </button>
            </div>
            <form className="p-4 space-y-4" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="purpose" className="block text-sm font-medium">
                  Purpose
                </label>
                <select
                  className="w-full mt-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                  id="purpose"
                  value={formData.purpose}
                  onChange={handleInputChange}
                >
                  <option>Select purpose</option>
                  <option value="Demo">Demo</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>
              <div>
                <label htmlFor="serialNumber" className="block text-sm font-medium">
                  Serial Number
                </label>
                <input
                  type="text"
                  id="serialNumber"
                  value={formData.serialNumber}
                  onChange={handleInputChange}
                  className="w-full mt-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label htmlFor="state" className="block text-sm font-medium">
                  State
                </label>
                <input
                  type="text"
                  id="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="w-full mt-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label htmlFor="hospitalName" className="block text-sm font-medium">
                  Hospital Name
                </label>
                <input
                  type="text"
                  id="hospitalName"
                  value={formData.hospitalName}
                  onChange={handleInputChange}
                  className="w-full mt-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label htmlFor="city" className="block text-sm font-medium">
                  City Name
                </label>
                <input
                  type="text"
                  id="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full mt-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label htmlFor="ASM_RSM" className="block text-sm font-medium">
                  ASM / RSM
                </label>
                <input
                  type="text"
                  id="ASM_RSM"
                  value={formData.ASM_RSM}
                  onChange={handleInputChange}
                  className="w-full mt-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition duration-300"
              >
                Submit
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
