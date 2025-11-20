import React, { useEffect, useState } from "react";

export default function Students() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5001/api/students")
      .then((res) => res.json())
      .then(setStudents)
      .catch((err) => console.error("Error fetching students:", err));
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Student Enrollments</h2>
      <table className="w-full border">
        <thead className="bg-indigo-100">
          <tr>
            <th className="p-2 border">Name</th>
            <th className="p-2 border">Course</th>
            <th className="p-2 border">Status</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id} className="text-center">
              <td className="border p-2">{s.name}</td>
              <td className="border p-2">{s.course}</td>
              <td className="border p-2">{s.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
