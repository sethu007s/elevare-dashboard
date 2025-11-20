// src/layout/AdminSidebar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaTachometerAlt, FaBook, FaUsers, FaClipboardList } from "react-icons/fa";

const AdminSidebar = ({ isOpen }) => {
  const location = useLocation();

  const menu = [
    { name: "Dashboard", icon: <FaTachometerAlt />, path: "/dashboard" },
    { name: "Courses", icon: <FaBook />, path: "/courses" },
    { name: "Students", icon: <FaUsers />, path: "/students" },
    { name: "Enrollments", icon: <FaClipboardList />, path: "/enrollments" },
  ];

  return (
    <div
      className={`
        bg-white shadow-lg h-screen fixed top-0 left-0 z-40
        transition-all duration-300 
        ${isOpen ? "w-64" : "w-0 md:w-64"}
      `}
    >
      <div className="p-6 border-b flex items-center gap-2">
        <img
          src="/elevare_logo.png"
          className="w-10 h-10"
          alt="Elevare Logo"
        />
        <h1 className="text-xl font-bold text-blue-600">
          Elevare Academy
        </h1>
      </div>

      <div className="px-4 mt-4 space-y-3">

        {menu.map((item, idx) => {
          const active = location.pathname.startsWith(item.path);

          return (
            <Link
              key={idx}
              to={item.path}
              className={`
                flex items-center gap-3 p-3 rounded-lg text-sm font-medium
                transition-all
