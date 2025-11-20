import React from "react";
import { NavLink } from "react-router-dom";
import { User } from "lucide-react";
import elevareLogo from "../assets/ElevareAcademyLogo.png";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 bg-white shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3">
        {/* Left: Logo */}
        <div className="flex items-center space-x-3">
          <img
            src={elevareLogo}
            alt="Elevare Academy"
            className="h-10 w-auto"
          />
          <h1 className="text-xl font-semibold text-indigo-700">
            Elevare Academy
          </h1>
        </div>

        {/* Middle: Navigation Links */}
        <nav className="hidden md:flex space-x-8">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `text-gray-700 hover:text-indigo-700 font-medium ${
                isActive ? "border-b-2 border-indigo-700" : ""
              }`
            }
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/courses"
            className={({ isActive }) =>
              `text-gray-700 hover:text-indigo-700 font-medium ${
                isActive ? "border-b-2 border-indigo-700" : ""
              }`
            }
          >
            Courses
          </NavLink>

          <NavLink
            to="/reports"
            className={({ isActive }) =>
              `text-gray-700 hover:text-indigo-700 font-medium ${
                isActive ? "border-b-2 border-indigo-700" : ""
              }`
            }
          >
            Reports
          </NavLink>
        </nav>

        {/* Right: User Icon */}
        <div className="flex items-center space-x-3">
          <User className="text-indigo-600 w-6 h-6" />
        </div>
      </div>
    </header>
  );
}
