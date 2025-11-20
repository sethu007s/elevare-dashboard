import React, { useEffect, useState } from "react";

export default function Trainers() {
  const [trainers, setTrainers] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5001/api/trainers")
      .then((res) => res.json())
      .then(setTrainers)
      .catch((err) => console.error("Error fetching trainers:", err));
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Trainer Details</h2>
      <table className="w-full border">
        <thead className="bg-indigo-100">
          <tr>
            <th className="p-2 border">Name</th>
            <th className="p-2 border">Expertise</th>
            <th className="p-2 border">Sessions</th>
          </tr>
        </thead>
        <tbody>
          {trainers.map((t) => (
            <tr key={t.id} className="text-center">
              <td className="border p-2">{t.name}</td>
              <td className="border p-2">{t.expertise}</td>
              <td className="border p-2">{t.sessions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
