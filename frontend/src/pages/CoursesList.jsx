import React, { useEffect, useState } from "react";
import { getCourses, deleteCourse } from "../api/courseAPI";
import { useNavigate } from "react-router-dom";

export default function CoursesList() {
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  const loadCourses = async () => {
    const res = await getCourses();
    setCourses(res.data);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this course?")) {
      await deleteCourse(id);
      loadCourses();
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  return (
    <div>
      <h2>Courses</h2>

      <button className="btn-add" onClick={() => navigate("/add-course")}>
        + Add New Course
      </button>

      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Mode</th>
            <th>Price</th>
            <th>Duration</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {courses.map((c) => (
            <tr key={c.id}>
              <td>{c.title}</td>
              <td>{c.mode}</td>
              <td>₹{c.price}</td>
              <td>{c.duration}</td>
              <td>
                <button onClick={() => navigate(`/edit-course/${c.id}`)}>
                  Edit
                </button>
                <button onClick={() => handleDelete(c.id)} className="btn-delete">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
}
