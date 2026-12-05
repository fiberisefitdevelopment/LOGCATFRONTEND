import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast, Toaster } from "react-hot-toast";
import Style from "../../../css/Production.module.css";
import back from "../../../assets/images/back.png";
import {
  createProductionProduct,
  deleteProductionProduct,
  listProductionProducts,
  updateProductionProduct,
} from "./productionProductsApi";

function ManageProductionProducts() {
  const navigate = useNavigate();
  const { adminInfo } = useSelector((state) => state.adminLoginReducer) || {};
  const isSuperAdmin = adminInfo?.data?.userType === "Super-Admin";
  const [rows, setRows] = useState([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editName, setEditName] = useState("");
  const [editCode, setEditCode] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      setRows(await listProductionProducts());
    } catch (err) {
      toast.error("Could not load products");
    }
  };

  useEffect(() => {
    if (!isSuperAdmin) {
      navigate("/productionModel");
      return;
    }
    load();
  }, [isSuperAdmin, navigate]);

  const addProduct = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Enter a product name");
    setBusy(true);
    try {
      await createProductionProduct({ name: name.trim(), code: code.trim() });
      toast.success("Product added");
      setName("");
      setCode("");
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not add product");
    } finally {
      setBusy(false);
    }
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) return toast.error("Enter a product name");
    setBusy(true);
    try {
      await updateProductionProduct(id, { name: editName.trim(), code: editCode.trim() });
      toast.success("Product updated");
      setEditingId("");
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not update product");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id, productName) => {
    if (!window.confirm(`Remove “${productName}” from the production list?`)) return;
    setBusy(true);
    try {
      await deleteProductionProduct(id);
      toast.success("Product removed");
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not remove product");
    } finally {
      setBusy(false);
    }
  };

  if (!isSuperAdmin) return null;

  return (
    <>
      <Toaster />
      <div className={Style.page}>
        <div className={`${Style.card} ${Style.wideCard}`}>
          <div className={Style.header}>
            <Link to="/productionModel" className={Style.backBtn}>
              <img src={back} alt="Back" />
            </Link>
            <h1 className={Style.title}>Production products</h1>
          </div>
          <p className={Style.subtitle}>
            These names appear on Add production. Code is optional and used when
            opening monitor data (002 Pro, 007 Mini, and so on).
          </p>

          <form className={Style.addRow} onSubmit={addProduct}>
            <input
              className={Style.input}
              placeholder="Product name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className={Style.input}
              placeholder="Code (optional)"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <button type="submit" className={Style.submitBtn} disabled={busy} style={{ margin: 0 }}>
              Add product
            </button>
          </form>

          <table className={Style.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Code</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item._id}>
                  <td>
                    {editingId === item._id ? (
                      <input
                        className={Style.input}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    ) : (
                      item.name
                    )}
                  </td>
                  <td>
                    {editingId === item._id ? (
                      <input
                        className={Style.input}
                        value={editCode}
                        onChange={(e) => setEditCode(e.target.value)}
                      />
                    ) : (
                      item.code || "—"
                    )}
                  </td>
                  <td>
                    <div className={Style.rowActions}>
                      {editingId === item._id ? (
                        <>
                          <button
                            type="button"
                            className={Style.ghostBtn}
                            disabled={busy}
                            onClick={() => saveEdit(item._id)}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className={Style.ghostBtn}
                            onClick={() => setEditingId("")}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className={Style.ghostBtn}
                            onClick={() => {
                              setEditingId(item._id);
                              setEditName(item.name);
                              setEditCode(item.code || "");
                            }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className={Style.dangerBtn}
                            disabled={busy}
                            onClick={() => remove(item._id, item.name)}
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default ManageProductionProducts;
