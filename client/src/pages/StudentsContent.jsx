import React, { useEffect, useState } from "react";
import axios from "axios";

export default function StudentsContent() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5001/api/students")
      .then((res) => setStudents(res.data))
      .catch(() => console.log("Failed to fetch students"));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-blue-800">Registered Students</h2>
      <table className="min-w-full border border-gray-200 bg-white rounded-lg">
        <thead className="bg-blue-100">
          <tr>
            <th className="p-3 border">Name</th>
            <th className="p-3 border">Email</th>
            <th className="p-3 border">Course</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td className="p-3 border">{s.name}</td>
              <td className="p-3 border">{s.email}</td>
              <td className="p-3 border">{s.course}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
