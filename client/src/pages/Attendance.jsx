import React, { useEffect, useState } from "react";

export default function Attendance() {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5001/api/attendance")
      .then((res) => res.json())
      .then(setRecords)
      .catch((err) => console.error("Error fetching attendance:", err));
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Attendance Summary</h2>
      <table className="w-full border">
        <thead className="bg-indigo-100">
          <tr>
            <th className="p-2 border">Date</th>
            <th className="p-2 border">Course</th>
            <th className="p-2 border">Present</th>
            <th className="p-2 border">Absent</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r, index) => (
            <tr key={index} className="text-center">
              <td className="border p-2">{r.date}</td>
              <td className="border p-2">{r.course}</td>
              <td className="border p-2">{r.present}</td>
              <td className="border p-2">{r.absent}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
