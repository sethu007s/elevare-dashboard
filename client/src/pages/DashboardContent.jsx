import React, { useEffect, useState } from "react";
import axios from "axios";

export default function DashboardContent() {
  const [kpi, setKpi] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:5001/api/data")
      .then((res) => setKpi(res.data.kpi))
      .catch(() => setError("⚠️ Unable to fetch KPI data"));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-blue-800">Dashboard Overview</h2>
      {error && <p className="text-red-600">{error}</p>}
      {kpi ? (
        <div className="grid grid-cols-2 gap-6">
          <div className="p-4 bg-white rounded-lg shadow text-center">
            <h3 className="text-gray-500">Planned Cost</h3>
            <p className="text-2xl font-bold text-blue-700">₹{kpi.plannedCost}</p>
          </div>
          <div className="p-4 bg-white rounded-lg shadow text-center">
            <h3 className="text-gray-500">Actual Cost</h3>
            <p className="text-2xl font-bold text-green-700">₹{kpi.actualCost}</p>
          </div>
          <div className="p-4 bg-white rounded-lg shadow text-center">
            <h3 className="text-gray-500">SPI</h3>
            <p className="text-2xl font-bold">{kpi.spi}</p>
          </div>
          <div className="p-4 bg-white rounded-lg shadow text-center">
            <h3 className="text-gray-500">CPI</h3>
            <p className="text-2xl font-bold">{kpi.cpi}</p>
          </div>
        </div>
      ) : (
        <p>Loading KPIs...</p>
      )}
    </div>
  );
}
