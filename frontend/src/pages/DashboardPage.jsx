import React, { useEffect, useState } from "react";
import { getCourses, getStudents } from "../api/api";
import "../styles/dashboard.css";

export default function DashboardPage() {
  const [coursesCount, setCoursesCount] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const c = await getCourses();
        const s = await getStudents();
        setCoursesCount(c.data.length);
        setStudentsCount(s.data.length);
      } catch (e) {
        console.error("Dashboard load error", e);
      }
    })();
  }, []);

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Dashboard Overview</h2>

      <div className="card-grid">
        <div className="dashboard-card">
          <div className="card-title">Total Courses</div>
          <div className="card-value">{coursesCount}</div>
        </div>

        <div className="dashboard-card">
          <div className="card-title">Total Students</div>
          <div className="card-value">{studentsCount}</div>
        </div>

        <div className="dashboard-card">
          <div className="card-title">Revenue (est.)</div>
          <div className="card-value">₹ 0</div>
        </div>

        <div className="dashboard-card">
          <div className="card-title">Active Enrollments</div>
          <div className="card-value">—</div>
        </div>
      </div>
    </div>
  );
}
