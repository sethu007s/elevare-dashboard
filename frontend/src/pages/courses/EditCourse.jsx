import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import ThumbnailUpload from "../../components/ThumbnailUpload";

const EditCourse = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [courseData, setCourseData] = useState({
    title: "",
    description: "",
    price: "",
    thumbnail: ""
  });

  // Fetch course details
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/courses/${id}`);
        setCourseData(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Error loading course:", err);
        alert("Failed to load course");
      }
    };

    fetchCourse();
  }, [id]);

  // Update form fields
  const handleChange = (e) => {
    setCourseData({ ...courseData, [e.target.name]: e.target.value });
  };

  // Save updated course
  const updateCourse = async () => {
    try {
      await axios.put(`http://localhost:5000/api/courses/${id}`, courseData);
      alert("Course updated!");
      navigate("/courses");
    } catch (err) {
      console.error("Update error:", err);
      alert("Failed to update course");
    }
  };

  if (loading) return <h3>Loading course...</h3>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Edit Course</h2>

      <input
        type="text"
        name="title"
        placeholder="Course Title"
        value={courseData.title}
        onChange={handleChange}
      /><br /><br />

      <textarea
        name="description"
        placeholder="Description"
        value={courseData.description}
        onChange={handleChange}
      /><br /><br />

      <input
        type="number"
        name="price"
        placeholder="Price"
        value={courseData.price}
        onChange={handleChange}
      /><br /><br />

      <label>Thumbnail:</label>
      <ThumbnailUpload
        onUpload={(url) => setCourseData({ ...courseData, thumbnail: url })}
      />

      {courseData.thumbnail && (
        <img
          src={`http://localhost:5000${courseData.thumbnail}`}
          alt="thumbnail"
          style={{ width: 150, marginTop: 10, borderRadius: 8 }}
        />
      )}

      <br /><br />
      <button onClick={updateCourse}>Update Course</button>
    </div>
  );
};

export default EditCourse;
