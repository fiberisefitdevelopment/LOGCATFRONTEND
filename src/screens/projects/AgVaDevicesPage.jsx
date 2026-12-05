import React, { useState, useEffect, Fragment } from "react";
import Cookies from 'universal-cookie';
import Style from "../../css/CreateProject.module.css";
import { useDispatch, useSelector } from "react-redux";
import AgVaDevicesCard from "./AgVaDevices";
import AgVaDevicesTable from "./AgVaDevicesTable";
import {
  clearProjectData,
  getAllProject,
} from "../../store/action/ProjectAction";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Spinner from "../../container/Spinner";

const cookies = new Cookies();

function AgVaDevicesPage() {
  const Dispatch = useDispatch();
  const getAllProjectReducer = useSelector(
    (state) => state.getAllProjectReducer
  );
  const { allProjectData: ProjectData, allProjectData } = getAllProjectReducer;

  // GETTING USER NAME
  const adminLoginReducer = useSelector((state) => state.adminLoginReducer);
  const { adminInfo } = adminLoginReducer;

  const createNewProjectReducer = useSelector(
    (state) => state.createNewProjectReducer
  );
  const { data } = createNewProjectReducer;
  if (data && data.data) {
    toast.success("Project Created Successfully");
    Dispatch(clearProjectData());
  }
  const navigate = useNavigate();

  // State to track which device type is selected
  const [selectedDevice, setSelectedDevice] = useState(null);

  useEffect(() => {
    if (!cookies.get('ddAdminToken')) {
      navigate("/");
    }
    if (localStorage.getItem("project_type")) {
      localStorage.removeItem("project_type");
    }
    if (localStorage.getItem("selected_date")) {
      localStorage.removeItem("selected_date");
    }
    Dispatch(getAllProject());
  }, []);

  // @@ REMOVING PROJECT TYPE FROM LOCALHOST ----
  useEffect(() => {
    localStorage.removeItem("project_type");
    localStorage.removeItem("page_no");
  }, []);

  return (
    <>
      {/*Logout functionality */}
      {ProjectData && ProjectData.data && ProjectData.data.data ? (
        <>
          <div className={Style.catalogPage}>
            <div className={Style.catalogInner}>
              {!selectedDevice ? (
                <>
                  <header className={Style.catalogHeader}>
                    <p className={Style.catalogEyebrow}>Product catalog</p>
                    <h1 className={Style.catalogTitle}>Choose a device family</h1>
                    <p className={Style.catalogSubtitle}>
                      Open AgVa Pro or AgVa Mini to review devices.
                    </p>
                  </header>
                  {allProjectData?.data?.data?.length
                    ? allProjectData.data.data.map((data, i) => (
                        <Fragment key={i}>
                          <AgVaDevicesCard
                            data={data}
                            onDeviceClick={(deviceType) =>
                              setSelectedDevice(deviceType)
                            }
                          />
                        </Fragment>
                      ))
                    : null}
                </>
              ) : null}
            </div>
          </div>

          {/* Device Tables Section - Show only selected device */}
          {selectedDevice && (
            <div style={{ marginTop: "2rem", width: "100%" }}>
              {selectedDevice === "agvaPro" && (
                <AgVaDevicesTable 
                  projectCode="008" 
                  deviceName="AgVa Pro"
                  onBack={() => setSelectedDevice(null)}
                />
              )}
              {selectedDevice === "agvaMini" && (
                <AgVaDevicesTable 
                  projectCode="007" 
                  deviceName="AgVa Mini"
                  onBack={() => setSelectedDevice(null)}
                />
              )}
            </div>
          )}
        </>
      ) : (
        <Spinner />
      )}
    </>
  );
}

export default AgVaDevicesPage;

