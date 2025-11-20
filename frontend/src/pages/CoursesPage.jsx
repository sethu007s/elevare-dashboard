import React, { useEffect, useState } from "react";
import {
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../api/api";
import "../styles/courses.css";

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", fee: "" });
  const [editId, setEditId] = useState(null);

  const load = async () => {
    try {
      const res = await getCourses();
      setCourses(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await updateCourse(editId, form);
        setEditId(null);
      } else {
        await createCourse(form);
      }
      setForm({ title: "", description: "", fee: "" });
      load();
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (c) => {
    setEditId(c.id);
    setForm({ title: c.title || c.course_name || "", description: c.description || "", fee: c.fee || "" });
  };

  return (
    <div>
      <h2>Courses</h2>

      <form onSubmit={submit} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input placeholder="Fee" value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} />
        <button type="submit">{editId ? "Update" : "Add"}</button>
        {editId && <button onClick={() => { setEditId(null); setForm({ title: "", description: "", fee: "" }); }}>Cancel</button>}
      </form>

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr><th>ID</th><th>Title</th><th>Fee</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {courses.map(c => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.title || c.course_name}</td>
                <td>₹{c.fee}</td>
                <td>
                  <button onClick={() => startEdit(c)}>Edit</button>
                  <button onClick={() => deleteCourse(c.id).then(load)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
