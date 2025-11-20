import React from "react";
import { LogOut, User } from "lucide-react";
import elevareLogo from "../assets/elevare-logo.png";

export default function TopNavbar() {
  const handleLogout = () => {
    alert("You have been logged out successfully!");
  };

  return (
    <header className="flex justify-between items-center bg-white shadow px-6 py-3 sticky top-0 z-20">
      {/* Left - Logo + Title */}
      <div className="flex items-center gap-3">
        <img src={elevareLogo} alt="Elevare Academy" className="h-10 w-auto" />
        <h1 className="text-lg font-semibold text-gray-700">
          Elevare Academy
        </h1>
      </div>

      {/* Right - User & Logout */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-gray-700">
          <User className="h-5 w-5 text-gray-600" />
          <span className="text-sm font-medium">Admin</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1 bg-red-500 text-white px-3 py-1.5 rounded-md hover:bg-red-600 transition"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  );
}
