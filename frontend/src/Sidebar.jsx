import React from "react";
import "../styles/navbar.css";
<li><Link to="/students">Students</Link></li>
const Sidebar = ({ collapsed }) => {
  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-item">Dashboard</div>
      <div className="sidebar-item">Courses</div>
      <div className="sidebar-item">Students</div>
      <div className="sidebar-item">Payments</div>
      <div className="sidebar-item">Reports</div>
    </div>
  );
};

export default Sidebar;
