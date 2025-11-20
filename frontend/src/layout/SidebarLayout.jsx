// src/layouts/SidebarLayout.jsx
import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { FiHome, FiBook, FiUsers, FiFileText, FiCreditCard, FiSettings, FiShield, FiActivity } from "react-icons/fi";

export default function SidebarLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: <FiHome /> },
    { name: "Courses", path: "/courses", icon: <FiBook /> },
    { name: "Students", path: "/students", icon: <FiUsers /> },
    { name: "Enrollments", path: "/enrollments", icon: <FiFileText /> },
    { name: "Certificates", path: "/certificates", icon: <FiFileText /> },
    { name: "Payments", path: "/payments", icon: <FiCreditCard /> },
    { name: "Settings", path: "/settings", icon: <FiSettings /> },
    { name: "Roles", path: "/roles", icon: <FiShield /> },
    { name: "Audit Logs", path: "/audit-logs", icon: <FiActivity /> },
  ];

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      {/* Sidebar */}
      <aside className={`bg-white dark:bg-gray-800 w-64 transition-all ${sidebarOpen ? "block" : "hidden"} md:block`}>
        <div className="h-16 flex items-center justify-center font-bold text-xl border-b border-gray-200 dark:border-gray-700">
          Elevare Academy
        </div>
        <nav className="mt-4">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 ${isActive ? "bg-gray-200 dark:bg-gray-700 font-semibold" : ""}`
              }
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              {item.name}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="h-16 flex items-center justify-between px-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-gray-700 dark:text-gray-200 md:hidden focus:outline-none"
          >
            ☰
          </button>
          <div className="flex items-center space-x-4">
            <span className="text-gray-700 dark:text-gray-200 font-medium">{user?.full_name || "Admin"}</span>
            <button
              onClick={handleLogout}
              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
