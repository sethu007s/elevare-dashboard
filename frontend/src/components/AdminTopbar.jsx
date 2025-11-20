// src/components/AdminTopbar.jsx
import React from "react";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function AdminTopbar() {
  const { user, logout } = useAuth();

  return (
    <div className="flex justify-between items-center p-4 bg-white border-b shadow">
      <h2 className="text-xl font-bold">Admin Panel</h2>
      <div className="flex items-center space-x-4">
        <span className="font-medium">{user?.username || "Admin"}</span>
        <button
          onClick={logout}
          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
