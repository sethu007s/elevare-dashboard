import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
} from "chart.js";
Chart.register(LineElement, CategoryScale, LinearScale, PointElement);

export default function RevenueLineChart() {
  const data = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May"],
    datasets: [
      {
        label: "Revenue (₹)",
        data: [30000, 45000, 42000, 60000, 75000],
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: { legend: { labels: { color: "white" } } },
    scales: {
      x: { ticks: { color: "white" } },
      y: { ticks: { color: "white" } },
    },
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <h2 className="text-lg font-bold mb-3 dark:text-gray-100">
        Monthly Revenue
      </h2>
      <Line data={data} options={options} />
    </div>
  );
}
