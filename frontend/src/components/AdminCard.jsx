// src/components/AdminCard.jsx
import React from "react";

export default function AdminCard({ title, value, icon }) {
  return (
    <div className="bg-white shadow rounded p-4 flex items-center space-x-4">
      <div className="text-3xl">{icon}</div>
      <div>
        <p className="text-gray-500">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}
