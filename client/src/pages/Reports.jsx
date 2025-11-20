import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Reports() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5001/api/reports")
      .then((res) => setReports(res.data))
      .catch((err) => console.error("Error fetching reports:", err));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Reports</h1>
      {reports.length > 0 ? (
        <ul className="list-disc pl-5">
          {reports.map((r) => (
            <li key={r.id}>
              <b>{r.title}</b> – {r.date}
            </li>
          ))}
        </ul>
      ) : (
        <p>No reports found.</p>
      )}
    </div>
  );
}
