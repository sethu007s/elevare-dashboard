import React, { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";

export default function Analytics() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5001/api/analytics")
      .then((res) => res.json())
      .then((res) => {
        const formatted = res.months.map((m, i) => ({
          month: m,
          revenue: res.revenue[i],
          enrollments: res.enrollments[i],
        }));
        setData(formatted);
      })
      .catch((err) => console.error("Error fetching analytics:", err));
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Analytics Overview</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2} />
          <Line type="monotone" dataKey="enrollments" stroke="#10B981" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
