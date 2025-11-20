import React, { useState } from "react";
import { createCourse } from "../api/courseAPI";
import CourseForm from "../components/CourseForm";
import { useNavigate } from "react-router-dom";

export default function AddCourse() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    duration: "",
    mode: "Online",
    thumbnail: "",
  });

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createCourse(formData);
    navigate("/courses");
  };

  return (
    <div>
      <h2>Add New Course</h2>
      <CourseForm
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        buttonLabel="Create Course"
      />
    </div>
  );
}
