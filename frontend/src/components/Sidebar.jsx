import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { ThemeContext } from "../context/ThemeContext";
import {
  Dashboard,
  School,
  LibraryBooks,
  Verified,
  Groups,
} from "@mui/icons-material";

export default function Sidebar() {
  const location = useLocation();
  const { darkMode } = useContext(ThemeContext);

  const menu = [
    { name: "Dashboard", path: "/dashboard", icon: <Dashboard /> },
    { name: "Courses", path: "/courses", icon: <LibraryBooks /> },
    { name: "Students", path: "/students", icon: <Groups /> },
    { name: "Enrollments", path: "/enrollments", icon: <School /> },
    { name: "Certificates", path: "/certificates", icon: <Verified /> },
  ];

  return (
    <div
      className={`h-screen w-64 border-r
      bg-white dark:bg-gray-900
      dark:border-gray-700 p-4`}
    >
      <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400 mb-6">
        Elevare Admin
      </h1>

      <ul className="space-y-2">
        {menu.map((item) => (
          <li key={item.path}>
            <Link
              to={item.path}
              className={`flex items-center gap-3 p-3 rounded-lg
                ${
                  location.pathname === item.path
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800"
                }
              `}
            >
              {item.icon}
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
