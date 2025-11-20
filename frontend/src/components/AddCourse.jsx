import React, { useState } from "react";
import axios from "axios";
import ThumbnailUpload from "../../components/ThumbnailUpload";

const AddCourse = () => {
  const [courseData, setCourseData] = useState({
    title: "",
    description: "",
    price: "",
    thumbnail: ""
  });

  const handleChange = (e) => {
    setCourseData({ ...courseData, [e.target.name]: e.target.value });
  };

  const saveCourse = async () => {
    await axios.post("http://localhost:5000/api/courses", courseData);
    alert("Course Added!");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Add Course</h2>

      <input
        type="text"
        name="title"
        placeholder="Course Title"
        value={courseData.title}
        onChange={handleChange}
      /><br />

      <textarea
        name="description"
        placeholder="Course Description"
        value={courseData.description}
        onChange={handleChange}
      /><br />

      <input
        type="number"
        name="price"
        placeholder="Price"
        value={courseData.price}
        onChange={handleChange}
      /><br />

      <label>Thumbnail:</label>
      <ThumbnailUpload
        onUpload={(url) => setCourseData({ ...courseData, thumbnail: url })}
      />

      {courseData.thumbnail && (
        <img
          src={`http://localhost:5000${courseData.thumbnail}`}
          style={{ width: 150, marginTop: 10 }}
        />
      )}

      <br />
      <button onClick={saveCourse}>Save Course</button>
    </div>
  );
};

export default AddCourse;
