import React, { useEffect, useState } from "react";
import axios from "axios";
import "./StudentDashboard.css";

const StudentDashboard = () => {
  const [profile, setProfile] = useState({});
  const [courses, setCourses] = useState([]);

  const loadProfile = async () => {
    const token = localStorage.getItem("studentToken");

    const res = await axios.get("http://localhost:5000/api/student/profile", {
      headers: { Authorization: `Bearer ${token}` }
    });

    setProfile(res.data);
  };

  const loadCourses = async () => {
    const token = localStorage.getItem("studentToken");

    const res = await axios.get("http://localhost:5000/api/student/enrollments", {
      headers: { Authorization: `Bearer ${token}` }
    });

    setCourses(res.data);
  };

  useEffect(() => {
    loadProfile();
    loadCourses();
  }, []);

  return (
    <div className="student-dashboard">
      <h1>Welcome, {profile.name}</h1>

      {/* Profile Card */}
      <div className="profile-card">
        <h3>Profile</h3>
        <p><b>Name:</b> {profile.name}</p>
        <p><b>Email:</b> {profile.email}</p>
        <p><b>Phone:</b> {profile.phone}</p>
      </div>

      {/* Enrolled Courses */}
      <h2>Your Courses</h2>

      <div className="course-list">
        {courses.map((c) => (
          <div className="course-card" key={c.id}>
            <img src={`http://localhost:5000/uploads/${c.thumbnail}`} alt="" />
            <h3>{c.title}</h3>
            <p>{c.description}</p>
            <small>Enrolled on: {c.enrolled_on}</small>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentDashboard;
