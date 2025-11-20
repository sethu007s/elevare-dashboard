import React from "react";
import { Link, useLocation } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: "📊" },
  { name: "Courses", path: "/courses", icon: "📚" },
  { name: "Add Course", path: "/courses/add", icon: "➕" },
  { name: "Students", path: "/students", icon: "👥" },
  { name: "Payments", path: "/payments", icon: "💳" },
];

const Sidebar = ({ isOpen }) => {
  const location = useLocation();

  return (
    <aside
      className={`bg-[#1F2937] text-white w-64 fixed h-full p-5 transition-transform ${
        isOpen ? "translate-x-0" : "-translate-x-64"
      } md:translate-x-0`}
    >
      <h1 className="text-2xl font-bold mb-8 text-center">Elevare Admin</h1>

      <nav className="space-y-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 p-3 rounded-lg text-lg 
            ${location.pathname === item.path ? "bg-blue-600" : "hover:bg-gray-700"}`}
          >
            <span className="text-xl">{item.icon}</span>
            {item.name}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
