/* eslint-disable */

import React from "react";
import { useSelector } from "react-redux";
import Style from "../../css/CreateProject.module.css";
import { ProductCard } from "./Allprojects";
import agvaVenti from "../../assets/images/AgVaCrop.png";
import agvamini from "../../assets/icons/AgVaMini.png";

const AgVaDevices = (props) => {
  const { adminInfo } = useSelector((state) => state.adminLoginReducer) || {};
  const userType = adminInfo?.data?.userType;

  const handleAgVaProClick = (e) => {
    e.preventDefault();
    if (props.onDeviceClick) props.onDeviceClick("agvaPro");
  };

  const handleAgVaMiniClick = (e) => {
    e.preventDefault();
    if (props.onDeviceClick) props.onDeviceClick("agvaMini");
  };

  return (
    <div className={Style.catalogGrid}>
      <ProductCard
        onClick={handleAgVaProClick}
        img={agvaVenti}
        title="AgVa Pro"
        subtitle="Ventilator"
      />
      {userType !== "User" ? (
        <ProductCard
          onClick={handleAgVaMiniClick}
          img={agvamini}
          title="AgVa Mini"
          subtitle="Compact ventilator"
        />
      ) : null}
    </div>
  );
};

export default AgVaDevices;
