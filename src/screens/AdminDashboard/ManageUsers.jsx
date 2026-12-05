import React, { useState } from "react";
import back from "../../assets/images/back.png";
import { Link, useNavigate } from "react-router-dom";
import Style from "../../css/ManagerUsers.module.css";
import { getAllUsersDetalisById, updateAllUsersDetailsById, userDeleteAction } from "../../store/action/AdminDashboard";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast, Toaster } from "react-hot-toast";
function ManageUsers() {
  const allUsersDetailsReducer = useSelector(
    (state) => state.allUsersDetailsReducer
  );
  const { loading, data } = allUsersDetailsReducer;
  const dispatch = useDispatch();
  const incPage = parseInt(data && data.currentPage)
  const totalPage = parseInt(data && data.totalPages)
  const [currentPage, setCurrentPage] = useState(1)
  const recordsPerPage = 5;
  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const records = data && data.data.slice(firstIndex, lastIndex);
  const npage = Math.ceil(data && data.data.length / recordsPerPage)
  const numbers = Array.from({ length: npage }, (_, i) => i + 1).slice(1)
  const page=1;
  let limit=recordsPerPage;
  useEffect(() => {
    dispatch(getAllUsersDetalisById( page, limit ));
  }, [dispatch]);

  const history = useNavigate()
  return (
    <>
      <Toaster />
      <div
      >
        {/* Heading Section */}
        <div
          className="topHeading"
          style={{ display: "flex", flexDirection: "column" }}
        >
        </div>
        <div className={Style.card}>
          {records && records.length > 0 ? (
            <>
              <table className={Style.table}>
                <thead>
                  <tr>
                    <th>User name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Resources</th>
                    <th>Hospital</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((item1) => {
                    const name = `${item1.firstName || ""} ${item1.lastName || ""}`.trim();
                    return (
                      <tr key={item1._id}>
                        <td className={Style.name}>{name || "—"}</td>
                        <td>{item1.email || "—"}</td>
                        <td>{item1.department || "—"}</td>
                        <td>{item1.resourse || "—"}</td>
                        <td>{item1.hospitalName || "—"}</td>
                        <td>
                          <select
                            className={Style.roleSelect}
                            defaultValue={item1.userType}
                            onChange={(e) => {
                              dispatch(
                                updateAllUsersDetailsById({
                                  userType: e.target.value,
                                  _id: item1._id,
                                })
                              );
                              toast.success("Role Module Changed");
                              history("/manageUsers");
                            }}
                          >
                            <option>{item1.userType}</option>
                            {item1.userType === "User" ? (
                              <option value="Hospital-Admin">Hospital Admin</option>
                            ) : (
                              <option value="User">User</option>
                            )}
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={Style.dangerBtn}
                            onClick={() => {
                              dispatch(userDeleteAction({ userId: item1._id }));
                              toast.success("User Delete Sucessfully");
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <nav aria-label="Page navigation example" style={{ padding: "0.75rem 1rem" }}>
                <ul className="pagination justify-content-end" style={{ display: "flex", alignItems: "center", margin: 0 }}>
                  {incPage > 1 ? (
                    <button onClick={prePage} style={{ border: "0px", backgroundColor: "white" }}>
                      <img src={back} style={{ width: "3rem" }} alt="Previous" />
                    </button>
                  ) : " "}
                  {numbers.map((n, i) => (
                    <li key={i} className={`page-item ${incPage === n ? "active" : ""}`}>
                      <button style={{ borderRadius: "100px", margin: "5px" }} className="page-link" onClick={() => changeCPage(n)}>{n}</button>
                    </li>
                  ))}
                  {incPage !== totalPage ? (
                    <button onClick={nextPage} style={{ border: "0px", backgroundColor: "white" }}>
                      <img src={back} style={{ width: "3rem", transform: "rotate(180deg)" }} alt="Next" />
                    </button>
                  ) : " "}
                </ul>
              </nav>
            </>
          ) : (
            <p className={Style.empty}>
              {loading ? "Loading users…" : "No users found."}
            </p>
          )}
        </div>
      </div>
    </>
  );
  function prePage() {
    dispatch(getAllUsersDetalisById({ page: incPage - 1, limit: recordsPerPage }))
  }
  function changeCPage(id) {
    setCurrentPage(id)
  }
  function nextPage() {
    dispatch(getAllUsersDetalisById({ page: incPage + 1, limit: recordsPerPage }))
  }
}

export default ManageUsers;