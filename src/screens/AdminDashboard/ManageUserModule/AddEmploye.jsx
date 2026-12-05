import React, { useState } from 'react'
import Style from "../../../css/ManagerUsers.module.css";
import back from "../../../assets/images/back.png";
import { Link, useNavigate } from "react-router-dom";
import { Row } from "react-bootstrap";
import { getAllUsersDetalisById, getEmployeeListAction, updateAllUsersDetailsById, userDeleteAction } from "../../../store/action/AdminDashboard";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast, Toaster } from "react-hot-toast";
function AddEmploye() {

    const getEmployeeListReducer = useSelector(
        (state) => state.getEmployeeListReducer
    );
    const { loading, data } = getEmployeeListReducer;
    const dispatch = useDispatch();
    const incPage = parseInt(data && data.currentPage)
    const totalPage = parseInt(data && data.totalPages)
    const [currentPage, setCurrentPage] = useState(1)
    const recordsPerPage = 5;
    const lastIndex = currentPage * recordsPerPage;
    const firstIndex = lastIndex - recordsPerPage;
    const records = data && data.data.slice(firstIndex, lastIndex);
    useEffect(() => {
        dispatch(getEmployeeListAction({ page: 1, limit: recordsPerPage }));
    }, [dispatch]);

    const history = useNavigate()
    return (
        <div
        >
            <Toaster />
            {/* Heading Section */}
            <div
                className="topHeading"
                style={{ display: "flex", flexDirection: "column" }}
            >
            </div>
            <div className={Style.card}>
                    <table className={Style.table}>
                        <thead>
                            <tr>
                                    <th>User name</th>
                                    <th>Email</th>
                                    <th>Department</th>
                                    <th>Employee ID</th>
                                    <th>Role</th>
                                    <th>Actions</th>
                            </tr>
                        </thead>
                            <tbody>
                                {data && data.data && data.data.map((item1, index) => {
                                    var firstname = item1.firstName
                                    var name = firstname + " " + item1.lastName
                                    return (
                                        <tr key={item1._id || index}>
                                            <td className={Style.name}>{name}</td>
                                            <td>{item1.email}</td>
                                            <td>{!item1.userType ? "—" : item1.userType}</td>
                                            <td>{!item1.employeeId ? "—" : item1.employeeId}</td>
                                            <td>
                                                <select className={Style.roleSelect}
                                                    onChange={(e) => {
                                                        dispatch(updateAllUsersDetailsById({ userType: e.target.value, _id: item1._id }))
                                                        toast.success('Role Module Changed')
                                                        history('/manageUsers')
                                                    }}>
                                                    <option >{item1.userType}</option>
                                                    {item1.userType==='User' ?
                                                        <>
                                                            <option value="Dispatch">Dispatch</option>
                                                            <option value="Accounts">Accounts</option>
                                                            <option value="Production">Production</option>
                                                            <option value="Support">Support</option>
                                                            <option value="Service-Engineer">Service Engineer</option>
                                                        </>
                                                        :
                                                        item1.userType==='Nurse' ?
                                                            <>
                                                                <option value="Dispatch">Dispatch</option>
                                                                <option value="Accounts">Accounts</option>
                                                                <option value="Production">Production</option>
                                                                <option value="Support">Support</option>
                                                                <option value="Service-Engineer">Service Engineer</option>
                                                            </>
                                                            :
                                                            item1.userType==='Dispatch' ?
                                                                <>
                                                                    <option value="Production">Production</option>
                                                                    <option value="Accounts">Accounts</option>
                                                                    <option value="Support">Support</option>
                                                                    <option value="Service-Engineer">Service Engineer</option>
                                                                </>
                                                                :
                                                                item1.userType==='Production' ?
                                                                    <>
                                                                        <option value="Accounts">Accounts</option>
                                                                        <option value="Dispatch">Dispatch</option>
                                                                        <option value="Support">Support</option>
                                                                        <option value="Service-Engineer">Service Engineer</option>
                                                                    </>
                                                                    :
                                                                    item1.userType==='Support' ?
                                                                        <>
                                                                            <option value="Accounts">Accounts</option>
                                                                            <option value="Dispatch">Dispatch</option>
                                                                            <option value="Production">Production</option>
                                                                            <option value="Service-Engineer">Service Engineer</option>
                                                                        </>
                                                                        :
                                                                        item1.userType==='Service-Engineer' ?
                                                                            <>
                                                                                <option value="Accounts">Accounts</option>
                                                                                <option value="Dispatch">Dispatch</option>
                                                                                <option value="Production">Production</option>
                                                                                <option value="Support">Support</option>
                                                                            </>
                                                                            :
                                                                            <>
                                                                                <option value="Accounts">Accounts</option>
                                                                                <option value="Dispatch">Dispatch</option>
                                                                                <option value="Production">Production</option>
                                                                                <option value="Support">Support</option>
                                                                                <option value="Service-Engineer">Service Engineer</option>
                                                                            </>
                                                    }
                                                </select>
                                            </td>
                                            <td>
                                                <button type="button" className={Style.dangerBtn} onClick={() => {
                                                    dispatch(userDeleteAction({ userId: item1._id }))
                                                    toast.success('User Delete Sucessfully')
                                                }
                                                }>Delete</button>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    <nav aria-label="Page navigation example" style={{ padding: "0.75rem 1rem" }}>
                        <ul className="pagination justify-content-end" style={{ display: "flex", alignItems: 'center' }}>
                            {incPage > 1 ?
                                <button onClick={prePage} style={{ border: "0px", backgroundColor: "white" }}>
                                    <img src={back} style={{ width: "3rem" }} />
                                </button>
                                : " "}
                            {incPage !== totalPage ?
                                <button onClick={nextPage} style={{ border: "0px", backgroundColor: "white" }}>
                                    <img src={back} style={{ width: "3rem", transform: "rotate(180deg)" }} />
                                </button>
                                : " "}
                        </ul>
                    </nav>
            </div>
        </div>
    )
    function prePage() {
        dispatch(getEmployeeListAction({ page: incPage - 1, limit: recordsPerPage }))
    }
    function changeCPage(id) {
        setCurrentPage(id)
    }
    function nextPage() {
        dispatch(getEmployeeListAction({ page: incPage + 1, limit: recordsPerPage }))
    }
}

export default AddEmploye