import React from "react";
import { NavLink } from "react-router-dom";
import {
  Dashboard as DashboardIcon,
  School as CoursesIcon,
  People as StudentsIcon,
  Receipt as EnrollmentsIcon,
  Verified as CertificatesIcon,
  Payment as PaymentsIcon,
  Settings as SettingsIcon,
  AdminPanelSettings as RolesIcon,
  History as AuditIcon
} from "@mui/icons-material";

const Sidebar = () => {
  const links = [
    { path: "/", label: "Dashboard", icon: <DashboardIcon /> },
    { path: "/courses", label: "Courses", icon: <CoursesIcon /> },
    { path: "/students", label: "Students", icon: <StudentsIcon /> },
    { path: "/enrollments", label: "Enrollments", icon: <EnrollmentsIcon /> },
    { path: "/certificates", label: "Certificates", icon: <CertificatesIcon /> },
    { path: "/payments", label: "Payments", icon: <PaymentsIcon /> },
    { path: "/settings", label: "Settings", icon: <SettingsIcon /> },
    { path: "/roles", label: "Roles", icon: <RolesIcon /> },
    { path: "/audit", label: "Audit Logs", icon: <AuditIcon /> },
  ];

  return (
    <aside className="w-64 bg-gray-100 dark:bg-gray-900 h-screen shadow flex flex-col">
      <div className="p-4 text-xl font-bold text-gray-800 dark:text-white">
        Elevare Admin
      </div>
      <nav className="flex-1 flex flex-col gap-1 px-2">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded hover:bg-gray-200 dark:hover:bg-gray-800 transition 
              ${isActive ? "bg-gray-300 dark:bg-gray-700 font-semibold" : "text-gray-700 dark:text-gray-300"}`
            }
          >
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
