import React, { useEffect, Fragment } from "react";
import Cookies from "universal-cookie";
import Style from "../../css/CreateProject.module.css";
import { useDispatch, useSelector } from "react-redux";
import ProjectCard, { ProductCard } from "./Allprojects";
import {
  clearProjectData,
  getAllProject,
} from "../../store/action/ProjectAction";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Spinner from "../../container/Spinner";
import dispatch from "../../assets/icons/dispatch.png";
import dispatchList from "../../assets/icons/dispatchList.png";

const cookies = new Cookies();

function CreateProject() {
  const Dispatch = useDispatch();
  const getAllProjectReducer = useSelector(
    (state) => state.getAllProjectReducer
  );
  const { allProjectData: ProjectData, allProjectData } = getAllProjectReducer;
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

  useEffect(() => {
    if (!cookies.get("ddAdminToken")) {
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

  useEffect(() => {
    localStorage.removeItem("project_type");
    localStorage.removeItem("page_no");
  }, []);

  const projects = allProjectData?.data?.data || [];
  const showProjectLabels = projects.length > 1;
  const isDispatch = adminInfo?.data?.userType === "Dispatch";

  return (
    <>
      {ProjectData && ProjectData.data && ProjectData.data.data ? (
        <div className={Style.catalogPage}>
          <div className={Style.catalogInner}>
            <header className={Style.catalogHeader}>
              <p className={Style.catalogEyebrow}>Product catalog</p>
              <h1 className={Style.catalogTitle}>
                {isDispatch ? "Dispatch" : "Choose a device family"}
              </h1>
              <p className={Style.catalogSubtitle}>
                {isDispatch
                  ? "Open dispatch tools and shipped device records."
                  : "Open a product to search, review, and manage devices."}
              </p>
            </header>

            {isDispatch ? (
              <div className={Style.catalogGrid}>
                <ProductCard
                  to="/dispatchDevice"
                  img={dispatch}
                  title="Dispatch"
                  subtitle="Create and track shipments"
                />
                <ProductCard
                  to="/allDispatchDeviceData"
                  img={dispatchList}
                  title="Dispatched devices"
                  subtitle="Shipped device records"
                />
              </div>
            ) : (
              projects.map((item, i) => (
                <Fragment key={item.code || i}>
                  <section className={Style.projectBlock}>
                    {showProjectLabels ? (
                      <p className={Style.projectLabel}>{item.name}</p>
                    ) : null}
                    <ProjectCard data={item} />
                  </section>
                </Fragment>
              ))
            )}
          </div>
        </div>
      ) : (
        <Spinner />
      )}
    </>
  );
}

export default CreateProject;
