import React from "react";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem("username") || "Admin";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    navigate("/login");
  };

  return (
    <header className="fixed top-0 left-0 w-full bg-white shadow-md border-b-4 border-[#0078D4] z-50 px-6 py-3 flex justify-between items-center">
      {/* Left Section */}
      <h1 className="text-xl font-semibold text-gray-800 tracking-wide">
        Elevare Academy
      </h1>

      {/* Right Section */}
      <div className="flex items-center space-x-4">
        <span className="text-gray-700 font-medium">
          👤 {username}
        </span>
        <button
          onClick={handleLogout}
          className="bg-[#0078D4] hover:bg-[#005ea2] text-white text-sm px-3 py-1 rounded-md shadow"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
