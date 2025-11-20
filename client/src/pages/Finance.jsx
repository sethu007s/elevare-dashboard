import React, { useEffect, useState } from "react";

export default function Finance() {
  const [finance, setFinance] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5001/api/finance")
      .then((res) => res.json())
      .then(setFinance)
      .catch((err) => console.error("Error fetching finance:", err));
  }, []);

  if (!finance) return <p className="text-center mt-10">Loading finance data...</p>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Financial Overview</h2>
      <p><strong>Total Income:</strong> ₹{finance.total_income}</p>
      <p><strong>Pending Dues:</strong> ₹{finance.pending_dues}</p>
      <p><strong>Trainer Payouts:</strong> ₹{finance.trainer_payouts}</p>

      <h3 className="mt-4 font-semibold">Monthly Revenue</h3>
      <table className="w-full border mt-2">
        <thead className="bg-indigo-100">
          <tr>
            <th className="p-2 border">Month</th>
            <th className="p-2 border">Revenue</th>
          </tr>
        </thead>
        <tbody>
          {finance.monthly_revenue.map((m, index) => (
            <tr key={index} className="text-center">
              <td className="border p-2">{m.month}</td>
              <td className="border p-2">₹{m.revenue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
