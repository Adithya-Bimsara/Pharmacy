import React from 'react';
import logo from '../images/logo.png'; 
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { BsHouse, BsGrid, BsCalendarCheck, BsCart3, BsBell, BsBoxArrowRight, BsPeople, BsBoxSeam, BsGraphUp } from 'react-icons/bs';
import { CiSearch, CiCircleInfo, CiMail, CiHeart } from "react-icons/ci";

export default function Navbar() {
    const navigate = useNavigate();
    
    const userJson = localStorage.getItem('user');
    const user = userJson ? JSON.parse(userJson) : null;

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/Login');
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom fixed-top shadow-sm py-2">
            <div className="container-fluid px-4">
                <Link className="navbar-brand d-flex align-items-center me-4" to="/Home">
                    <img src={logo} alt="Logo" className="me-2" style={{ width: "40px" }} />
                    <span className="fw-bold text-success" style={{ fontSize: '1.4rem' }}>
                        Venus<span className="text-dark"> Pharmacy</span>
                    </span>
                </Link>

                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav me-auto">
                        <li className="nav-item me-2">
                            <NavLink to="/Home" className={({ isActive }) => "nav-link d-flex align-items-center" + (isActive ? " active fw-bold text-success" : "")}>
                                <BsHouse className="me-2" /> Home
                            </NavLink>
                        </li>

                        {user?.role === 'patient' && (
                            <>
                                <li className="nav-item me-2">
                                    <NavLink to="/Patient" className={({ isActive }) => "nav-link d-flex align-items-center" + (isActive ? " active fw-bold text-success" : "")}>
                                        <BsGrid className="me-2" /> Dashboard
                                    </NavLink>
                                </li>
                                <li className="nav-item me-2">
                                    <NavLink to="/Cart" className={({ isActive }) => "nav-link d-flex align-items-center" + (isActive ? " active fw-bold text-success" : "")}>
                                        <BsCart3 className="me-2" /> Cart
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {user?.role === 'admin' && (
                            <>
                                <li className="nav-item me-2">
                                    <NavLink to="/Admin" className={({ isActive }) => "nav-link d-flex align-items-center" + (isActive ? " active fw-bold text-success" : "")}>
                                        <BsGraphUp className="me-2" /> Dashboard
                                    </NavLink>
                                </li>
                                <li className="nav-item me-2">
                                    <NavLink to="/AdminUser" className={({ isActive }) => "nav-link d-flex align-items-center" + (isActive ? " active fw-bold text-success" : "")}>
                                        <BsPeople className="me-2" /> Users
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {user?.role === 'employee' && (
                            <>
                                <li className="nav-item me-2">
                                    <NavLink to="/Employee" className={({ isActive }) => "nav-link d-flex align-items-center" + (isActive ? " active fw-bold text-success" : "")}>
                                        <BsBoxSeam className="me-2" /> Dashboard
                                    </NavLink>
                                </li>
                                <li className="nav-item me-2">
                                    <NavLink to="/Reservation" className={({ isActive }) => "nav-link d-flex align-items-center" + (isActive ? " active fw-bold text-success" : "")}>
                                        <BsCalendarCheck className="me-2" /> Orders
                                    </NavLink>
                                </li>
                            </>
                        )}


                            <li className="nav-item me-2">
                                <NavLink to="/Product" className={({ isActive }) => "nav-link d-flex align-items-center" + (isActive ? " active fw-bold text-success" : "")}>
                                    <CiSearch className="me-2" /> Search
                                </NavLink>
                            </li>
                        <li className="nav-item me-2">
                            <NavLink to="/About" className={({ isActive }) => "nav-link d-flex align-items-center" + (isActive ? " active fw-bold text-success" : "")}>
                                <CiCircleInfo className="me-2" /> About Us
                            </NavLink>
                        </li>
                           <li className="nav-item me-2">
                            <NavLink to="/Contact" className={({ isActive }) => "nav-link d-flex align-items-center" + (isActive ? " active fw-bold text-success" : "")}>
                                <CiMail className="me-2" /> Contact Us
                            </NavLink>
                        </li>
                    </ul>

                    
                    <ul className="navbar-nav align-items-center">
                        {!user ? (
                            <div className="d-flex gap-2">
                                <Link to="/Login" className="btn btn-outline-success px-4">Login</Link>
                                <Link to="/Register" className="btn btn-success px-4">Register</Link>
                            </div>
                        ) : (
                            <div className="d-flex align-items-center gap-3">
                                <span className="badge bg-info text-dark text-uppercase">{user.role}</span>
                                <Link to='/Profile'><div className="d-flex align-items-center bg-light rounded-pill px-3 py-1 border">
                                    <div className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center me-2" style={{ width: '32px', height: '32px', fontWeight: 'bold' }}>
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="small fw-medium text-dark">{user.name}</span>
                                </div>
                                </Link>
                                <button onClick={handleLogout} className="btn text-danger d-flex align-items-center fw-bold border-0">
                                    <BsBoxArrowRight className="me-2" /> Logout
                                </button>
                            </div>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
}