import React from "react";
import { Pie } from "react-chartjs-2";
import { Chart, ArcElement } from "chart.js";
Chart.register(ArcElement);

export default function CoursePieChart() {
  const data = {
    labels: ["Primavera", "MS Project", "Power BI", "PRA", "EOT Claims"],
    datasets: [
      {
        data: [25, 18, 15, 12, 10],
      },
    ],
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <h2 className="text-lg font-bold mb-3 dark:text-gray-100">
        Course Share
      </h2>
      <Pie data={data} />
    </div>
  );
}
