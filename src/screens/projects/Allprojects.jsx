/* eslint-disable */

import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useSelector } from "react-redux";
import Style from "../../css/CreateProject.module.css";
import agvaVenti from "../../assets/images/AgVaCrop.png";
import sedation from "../../assets/icons/sedation.png";
import emergency from "../../assets/icons/emergency.png";
import agvamini from "../../assets/icons/AgVaMini.png";
import patientMonitor from "../../assets/images/patientMonitor.png";

export function ProductCard({ to, onClick, img, title, subtitle }) {
  const inner = (
    <article className={Style.card}>
      <div className={Style.thumb}>
        <img src={img} alt={title} />
      </div>
      <div className={Style.cardFooter}>
        <div className={Style.body}>
          <h3 className={Style.title}>{title}</h3>
          {subtitle ? <p className={Style.meta}>{subtitle}</p> : null}
        </div>
        <span className={Style.arrow} aria-hidden="true">
          <ChevronRight size={18} />
        </span>
      </div>
    </article>
  );

  if (onClick) {
    return (
      <button type="button" className={Style.cardBtn} onClick={onClick}>
        {inner}
      </button>
    );
  }

  return (
    <Link to={to} className={Style.cardLink}>
      {inner}
    </Link>
  );
}

const Allprojects = (props) => {
  const { adminInfo } = useSelector((state) => state.adminLoginReducer) || {};
  const userType = adminInfo?.data?.userType;
  const code = props.data?.code;

  const products = [
    {
      title: "AgVa Pro",
      subtitle: "Ventilator",
      img: agvaVenti,
      to: `/newDevice?code=${code}&name=AgVa Pro&projectCode=008`,
    },
    {
      title: "Oxy Plus",
      subtitle: "Oxygen therapy",
      img: agvaVenti,
      to: `/newDevice?code=${code}&name=Oxy Plus&projectCode=003`,
    },
    {
      title: "Patient Monitor",
      subtitle: "Monitoring",
      img: patientMonitor,
      to: `/newDevice?code=${code}&name=Patient Monitor&projectCode=004`,
    },
    {
      title: "Sedation",
      subtitle: "Anaesthesia",
      img: sedation,
      to: `/newDevice?code=${code}&name=Sedation&projectCode=005`,
    },
    {
      title: "Emergency",
      subtitle: "Critical care",
      img: emergency,
      to: `/newDevice?code=${code}&name=Emergency&projectCode=006`,
    },
    {
      title: "AgVa Mini",
      subtitle: "Compact ventilator",
      img: agvamini,
      to: `/newDevice?code=${code}&name=AgVa Mini&projectCode=007`,
    },
  ];

  const visible = userType === "User" ? products.slice(0, 1) : products;

  return (
    <div className={Style.catalogGrid}>
      {visible.map((item) => (
        <ProductCard key={item.title} {...item} />
      ))}
    </div>
  );
};

export default Allprojects;
