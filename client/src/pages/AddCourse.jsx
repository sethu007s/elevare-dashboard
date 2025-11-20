import { useState } from "react";
import axios from "axios";

export default function AddCourse() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration: "",
    fee: "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("Adding course...");
    try {
      const res = await axios.post("http://localhost:5000/api/courses", formData);
      setMessage(res.data.message || "✅ Course added successfully!");
      setFormData({ title: "", description: "", duration: "", fee: "" });
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to add course. Check backend connection.");
    }
  };

  return (
    <div style={{ maxWidth: "500px", margin: "40px auto", textAlign: "center" }}>
      <h2>Add New Course</h2>
      <form onSubmit={handleSubmit}>
        <input
          name="title"
          placeholder="Course Title"
          value={formData.title}
          onChange={handleChange}
          required
          style={inputStyle}
        />
        <textarea
          name="description"
          placeholder="Course Description"
          value={formData.description}
          onChange={handleChange}
          required
          style={{ ...inputStyle, height: "80px" }}
        />
        <input
          name="duration"
          placeholder="Duration (e.g. 30 hrs)"
          value={formData.duration}
          onChange={handleChange}
          required
          style={inputStyle}
        />
        <input
          name="fee"
          placeholder="Fee (₹)"
          type="number"
          value={formData.fee}
          onChange={handleChange}
          required
          style={inputStyle}
        />
        <button type="submit" style={buttonStyle}>Add Course</button>
      </form>
      {message && <p style={{ marginTop: "15px", color: "#333" }}>{message}</p>}
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "10px",
  margin: "10px 0",
  borderRadius: "8px",
  border: "1px solid #ccc",
  fontSize: "16px",
};

const buttonStyle = {
  padding: "10px 20px",
  background: "#007bff",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
};
