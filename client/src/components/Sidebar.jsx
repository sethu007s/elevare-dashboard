// src/components/Sidebar.jsx
import React, { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Clock,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  const toggleSidebar = () => setCollapsed(!collapsed);

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        <h2>{collapsed ? "EA" : "Elevare Academy"}</h2>
        <button className="collapse-btn" onClick={toggleSidebar}>
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <ul>
        <li>
          <Link to="/"><LayoutDashboard size={18} /> {!collapsed && "Dashboard"}</Link>
        </li>
        <li>
          <Link to="/courses"><BookOpen size={18} /> {!collapsed && "Courses"}</Link>
        </li>
        <li>
          <Link to="/reports"><BarChart3 size={18} /> {!collapsed && "Reports"}</Link>
        </li>
        <li>
          <Link to="/eot-claims"><Clock size={18} /> {!collapsed && "EOT Claims"}</Link>
        </li>
        <li>
          <Link to="/register"><ClipboardList size={18} /> {!collapsed && "Register"}</Link>
        </li>
      </ul>
    </aside>
  );
}
