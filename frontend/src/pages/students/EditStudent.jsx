import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

const EditStudent = () => {
  const { id } = useParams();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const loadStudent = async () => {
    const res = await axios.get(`http://localhost:5000/api/students/${id}`);
    setForm(res.data);
  };

  const updateField = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const updateStudent = async (e) => {
    e.preventDefault();
    const fd = new FormData();

    for (let key in form) fd.append(key, form[key]);

    await axios.put(`http://localhost:5000/api/students/${id}`, fd);
    alert("Student Updated!");
  };

  useEffect(() => {
    loadStudent();
  }, []);

  return (
    <div className="form-container">
      <h2>Edit Student</h2>

      <form onSubmit={updateStudent}>
        <label>Name</label>
        <input name="name" value={form.name} onChange={updateField} />

        <label>Email</label>
        <input name="email" value={form.email} onChange={updateField} />

        <label>Phone</label>
        <input name="phone" value={form.phone} onChange={updateField} />

        <button className="btn-primary">Update</button>
      </form>
    </div>
  );
};

export default EditStudent;
