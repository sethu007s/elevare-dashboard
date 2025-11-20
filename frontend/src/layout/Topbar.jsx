import React from "react";

const Topbar = ({ toggleSidebar }) => {
  return (
    <header className="bg-white shadow-md h-16 flex items-center px-4 justify-between">
      <button className="md:hidden text-2xl" onClick={toggleSidebar}>
        ☰
      </button>

      <h2 className="text-xl font-semibold">Elevare Academy Dashboard</h2>

      <div className="flex items-center gap-4">
        <span className="font-medium">Admin</span>
        <img
          src="https://ui-avatars.com/api/?name=A"
          alt="avatar"
          className="w-10 h-10 rounded-full"
        />
      </div>
    </header>
  );
};

export default Topbar;
