import React, { useEffect, useState } from "react";
import axios from "axios";

export default function TrainersContent() {
  const [trainers, setTrainers] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5001/api/trainers")
      .then((res) => setTrainers(res.data))
      .catch(() => console.log("Failed to fetch trainers"));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-blue-800">Trainers</h2>
      <div className="grid grid-cols-3 gap-6">
        {trainers.map((t) => (
          <div key={t.id} className="bg-white p-4 rounded-lg shadow text-center">
            <h3 className="font-bold text-lg">{t.name}</h3>
            <p className="text-sm text-gray-600">{t.specialization}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
