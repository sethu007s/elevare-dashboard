import React, { useEffect, useState } from "react";
import { getEnrollments, createEnrollment, deleteEnrollment, getCourses, getStudents } from "../api/api";
import "../styles/tables.css";

export default function EnrollmentsPage() {
  const [enrolls, setEnrolls] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ student_id: "", course_id: "" });

  useEffect(() => { loadAll(); }, []);
  async function loadAll() {
    try {
      const [eR, sR, cR] = await Promise.all([ getEnrollments(), getStudents(), getCourses() ]);
      setEnrolls(eR.data);
      setStudents(sR.data);
      setCourses(cR.data);
    } catch (err) { console.error(err); }
  }

  const submit = async (e) => {
    e.preventDefault();
    await createEnrollment(form);
    setForm({ student_id: "", course_id: "" });
    loadAll();
  };

  return (
    <div>
      <h2>Enrollments</h2>

      <form onSubmit={submit} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <select value={form.student_id} onChange={e => setForm({ ...form, student_id: e.target.value })}>
          <option value="">Select student</option>
          {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        <select value={form.course_id} onChange={e => setForm({ ...form, course_id: e.target.value })}>
          <option value="">Select course</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.title || c.course_name}</option>)}
        </select>

        <button type="submit">Enroll</button>
      </form>

      <div className="table-wrapper">
        <table className="table">
          <thead><tr><th>ID</th><th>Student</th><th>Course</th><th>Actions</th></tr></thead>
          <tbody>
            {enrolls.map(en => (
              <tr key={en.id}>
                <td>{en.id}</td>
                <td>{en.student_name || en.student}</td>
                <td>{en.course_name || en.course}</td>
                <td><button onClick={() => deleteEnrollment(en.id).then(loadAll)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
