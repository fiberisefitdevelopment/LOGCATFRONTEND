import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Catalog from "../../../css/CreateProject.module.css";
import production from "../../../assets/icons/Production.png";
import productionList from "../../../assets/icons/production-2.png";

function ProductionModel() {
  const { adminInfo } = useSelector((state) => state.adminLoginReducer) || {};
  const isSuperAdmin = adminInfo?.data?.userType === "Super-Admin";

  return (
    <div className={Catalog.catalogPage}>
      <div className={Catalog.catalogInner}>
        <header className={Catalog.catalogHeader}>
          <p className={Catalog.catalogEyebrow}>Inventory</p>
          <h1 className={Catalog.catalogTitle}>Production</h1>
          <p className={Catalog.catalogSubtitle}>
            Record a finished device (DHR + serial/batch), then review it in
            inventory before dispatch.
          </p>
        </header>

        <div
          className={Catalog.catalogGrid}
          style={{
            maxWidth: isSuperAdmin ? 1080 : 720,
            gridTemplateColumns: `repeat(${isSuperAdmin ? 3 : 2}, minmax(0, 1fr))`,
          }}
        >
          <Link to="/production" className={Catalog.cardLink}>
            <article className={Catalog.card}>
              <div className={Catalog.thumb}>
                <img src={production} alt="" />
              </div>
              <div className={Catalog.cardFooter}>
                <div className={Catalog.body}>
                  <h2 className={Catalog.title}>Add production</h2>
                  <p className={Catalog.meta}>
                    Attach a DHR file, enter manufacturing data, and save one
                    device into the production register.
                  </p>
                </div>
              </div>
            </article>
          </Link>

          <Link to="/productionDataModel" className={Catalog.cardLink}>
            <article className={Catalog.card}>
              <div className={Catalog.thumb}>
                <img src={productionList} alt="" />
              </div>
              <div className={Catalog.cardFooter}>
                <div className={Catalog.body}>
                  <h2 className={Catalog.title}>Production inventory</h2>
                  <p className={Catalog.meta}>
                    Search serials, open records, and confirm DHR files before
                    the device moves to dispatch.
                  </p>
                </div>
              </div>
            </article>
          </Link>

          {isSuperAdmin ? (
            <Link to="/manageProductionProducts" className={Catalog.cardLink}>
              <article className={Catalog.card}>
                <div className={Catalog.thumb}>
                  <img src={productionList} alt="" />
                </div>
                <div className={Catalog.cardFooter}>
                  <div className={Catalog.body}>
                    <h2 className={Catalog.title}>Manage products</h2>
                    <p className={Catalog.meta}>
                      Add, rename, or remove product types on the production form.
                    </p>
                  </div>
                </div>
              </article>
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default ProductionModel;
