import React, { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, BarChart3, DollarSign } from "lucide-react";

export default function Dashboard() {
  const [kpiData, setKpiData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:5001/api/data")
      .then((res) => res.json())
      .then((data) => setKpiData(data.kpi))
      .catch(() => setError("⚠️ Unable to connect to backend"));
  }, []);

  if (error) return <p className="text-red-600 text-center mt-8">{error}</p>;
  if (!kpiData) return <p className="text-center mt-8 text-gray-600">Loading KPI Data...</p>;

  // Conditional colors
  const spiColor = kpiData.spi >= 1 ? "text-green-600" : "text-red-600";
  const cpiColor = kpiData.cpi >= 1 ? "text-green-600" : "text-red-600";

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <h1 className="text-2xl font-bold text-[#003366] mb-8">
        📊 Elevare Academy – Project KPI Dashboard
      </h1>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Planned Cost */}
        <div className="bg-white shadow-lg rounded-2xl p-6 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-500 font-medium">Planned Cost</h2>
            <DollarSign className="text-blue-600" />
          </div>
          <p className="text-2xl font-semibold text-[#003366] mt-2">
            ₹{kpiData.plannedCost.toLocaleString()}
          </p>
        </div>

        {/* Actual Cost */}
        <div className="bg-white shadow-lg rounded-2xl p-6 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-500 font-medium">Actual Cost</h2>
            <DollarSign className="text-yellow-500" />
          </div>
          <p className="text-2xl font-semibold text-[#003366] mt-2">
            ₹{kpiData.actualCost.toLocaleString()}
          </p>
        </div>

        {/* Earned Value */}
        <div className="bg-white shadow-lg rounded-2xl p-6 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-500 font-medium">Earned Value</h2>
            <BarChart3 className="text-green-600" />
          </div>
          <p className="text-2xl font-semibold text-[#003366] mt-2">
            ₹{kpiData.earnedValue.toLocaleString()}
          </p>
        </div>

        {/* SPI */}
        <div className="bg-white shadow-lg rounded-2xl p-6 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-500 font-medium">Schedule Performance Index (SPI)</h2>
            {kpiData.spi >= 1 ? (
              <TrendingUp className="text-green-600" />
            ) : (
              <TrendingDown className="text-red-600" />
            )}
          </div>
          <p className={`text-2xl font-semibold mt-2 ${spiColor}`}>{kpiData.spi}</p>
          <p className="text-sm text-gray-500 mt-1">
            {kpiData.spi >= 1 ? "Ahead of Schedule" : "Behind Schedule"}
          </p>
        </div>

        {/* CPI */}
        <div className="bg-white shadow-lg rounded-2xl p-6 hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <h2 className="text-gray-500 font-medium">Cost Performance Index (CPI)</h2>
            {kpiData.cpi >= 1 ? (
              <TrendingUp className="text-green-600" />
            ) : (
              <TrendingDown className="text-red-600" />
            )}
          </div>
          <p className={`text-2xl font-semibold mt-2 ${cpiColor}`}>{kpiData.cpi}</p>
          <p className="text-sm text-gray-500 mt-1">
            {kpiData.cpi >= 1 ? "Cost Efficient" : "Cost Overrun"}
          </p>
        </div>
      </div>
    </div>
  );
}
