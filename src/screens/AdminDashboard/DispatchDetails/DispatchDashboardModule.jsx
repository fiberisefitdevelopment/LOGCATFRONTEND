import React, { useEffect, useState } from "react";
import Style from "../../../css/DispatchProcess.module.css";
import ReadyToDispatch from "./ReadyToDispatch";
import AwatingShipmentModule from "./AwatingShipmentModule";
import DispatchDataModule from "./DispatchDataModule";

const STEPS = [
  {
    title: "Ready for dispatch",
    hint: "Production units waiting for invoice, e-way bill, and consignee details.",
  },
  {
    title: "Awaiting shipment",
    hint: "Documents are in. Confirm the shipment to move the device out.",
  },
  {
    title: "Dispatched",
    hint: "Shipped units. Open the record, track history, or start a return.",
  },
];

function DispatchDashboardModule() {
  const [activeTab, setActiveTab] = useState(0);
  const urlTab = parseInt(new URLSearchParams(window.location.search).get("activeTab"), 10);

  useEffect(() => {
    if (urlTab === 0 || urlTab === 1 || urlTab === 2) {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  return (
    <div className={Style.page}>
      <p className={Style.eyebrow}>Operations</p>
      <h1 className={Style.title}>Dispatch</h1>
      <p className={Style.subtitle}>
        Move a finished device through documents, then shipment, then the
        dispatched register. Work left to right.
      </p>

      <div className={Style.steps}>
        {STEPS.map((step, index) => (
          <button
            key={step.title}
            type="button"
            className={`${Style.step} ${activeTab === index ? Style.stepActive : ""}`}
            onClick={() => setActiveTab(index)}
          >
            <span className={Style.stepNum}>{index + 1}</span>
            <p className={Style.stepTitle}>{step.title}</p>
            <p className={Style.stepHint}>{step.hint}</p>
          </button>
        ))}
      </div>

      {activeTab === 0 && <ReadyToDispatch />}
      {activeTab === 1 && <AwatingShipmentModule />}
      {activeTab === 2 && <DispatchDataModule />}
    </div>
  );
}

export default DispatchDashboardModule;
