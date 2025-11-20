import React, { useState } from "react";
import axios from "axios";

const AddStudent = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const updateField = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submitForm = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    for (let key in form) formData.append(key, form[key]);

    await axios.post("http://localhost:5000/api/students", formData);
    alert("Student Added!");
  };

  return (
    <div className="form-container">
      <h2>Add Student</h2>

      <form onSubmit={submitForm}>
        <label>Name</label>
        <input name="name" onChange={updateField} />

        <label>Email</label>
        <input name="email" type="email" onChange={updateField} />

        <label>Phone</label>
        <input name="phone" onChange={updateField} />

        <label>Password</label>
        <input name="password" type="password" onChange={updateField} />

        <button className="btn-primary">Save</button>
      </form>
    </div>
  );
};

export default AddStudent;
