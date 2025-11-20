import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    id: null,
    title: "",
    description: "",
    fee: "",
    registration_link: "",
    banner: ""
  });
  const [editing, setEditing] = useState(false);

  const fetchCourses = () => {
    fetch("http://localhost:5000/api/courses")
      .then((res) => res.json())
      .then((data) => setCourses(data));
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const url = editing
      ? `http://localhost:5000/api/courses/${form.id}`
      : "http://localhost:5000/api/courses";
    const method = editing ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).then(() => {
      fetchCourses();
      setForm({ id: null, title: "", description: "", fee: "", registration_link: "", banner: "" });
      setEditing(false);
    });
  };

  const handleEdit = (course) => {
    setForm(course);
    setEditing(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this course?")) {
      fetch(`http://localhost:5000/api/courses/${id}`, { method: "DELETE" })
        .then(() => fetchCourses());
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Admin – Manage Courses</h1>

      {/* Form Section */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Course Title"
              className="border p-2 rounded"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Course Fee"
              className="border p-2 rounded"
              value={form.fee}
              onChange={(e) => setForm({ ...form, fee: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Registration Link"
              className="border p-2 rounded"
              value={form.registration_link}
              onChange={(e) => setForm({ ...form, registration_link: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Banner URL"
              className="border p-2 rounded"
              value={form.banner}
              onChange={(e) => setForm({ ...form, banner: e.target.value })}
            />
            <textarea
              placeholder="Description"
              className="border p-2 rounded col-span-full"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
            <div className="col-span-full flex gap-2">
              <Button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                {editing ? "Update Course" : "Add Course"}
              </Button>
              {editing && (
                <Button
                  type="button"
                  className="bg-gray-400 text-white px-4 py-2 rounded"
                  onClick={() => {
                    setEditing(false);
                    setForm({ id: null, title: "", description: "", fee: "", registration_link: "", banner: "" });
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Courses List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map((course) => (
          <Card key={course.id}>
            <CardContent className="p-4">
              <h2 className="text-lg font-semibold">{course.title}</h2>
              <p className="text-gray-500 mb-2">{course.description}</p>
              <p className="text-blue-600 mb-2">₹{course.fee}</p>
              <div className="flex gap-2">
                <Button onClick={() => handleEdit(course)} className="bg-yellow-500 text-white px-3 py-1 rounded">
                  Edit
                </Button>
                <Button onClick={() => handleDelete(course.id)} className="bg-red-600 text-white px-3 py-1 rounded">
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminCourses;
