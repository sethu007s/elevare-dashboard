import React, { useEffect, useState } from "react";
import { getCourse, updateCourse } from "../api/courseAPI";
import CourseForm from "../components/CourseForm";
import { useParams, useNavigate } from "react-router-dom";

export default function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    duration: "",
    mode: "Online",
    thumbnail: "",
  });

  useEffect(() => {
    loadCourse();
  }, []);

  const loadCourse = async () => {
    const res = await getCourse(id);
    setFormData(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateCourse(id, formData);
    navigate("/courses");
  };

  return (
    <div>
      <h2>Edit Course</h2>

      <CourseForm
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        buttonLabel="Update Course"
      />
    </div>
  );
}
