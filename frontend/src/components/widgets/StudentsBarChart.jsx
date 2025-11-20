import React from "react";
import { Bar } from "react-chartjs-2";
import { Chart, BarElement, CategoryScale, LinearScale } from "chart.js";
Chart.register(BarElement, CategoryScale, LinearScale);

export default function StudentsBarChart() {
  const data = {
    labels: ["Primavera", "MS Project", "PRA", "Power BI", "EOT Claims"],
    datasets: [
      {
        label: "Students",
        data: [25, 18, 12, 15, 10],
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { labels: { color: "white" } },
    },
    scales: {
      x: { ticks: { color: "white" } },
      y: { ticks: { color: "white" } },
    },
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <h2 className="text-lg font-bold mb-3 dark:text-gray-100">
        Students Per Course
      </h2>
      <Bar data={data} options={options} />
    </div>
  );
}
