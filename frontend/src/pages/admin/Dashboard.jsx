import { useEffect, useState } from "react";
import AdminCard from "../../components/Admin/AdminCard";
import paymentsAPI from "../../services/paymentsAPI";
import studentsAPI from "../../services/studentsAPI";
import enrollmentsAPI from "../../services/enrollmentAPI";
import coursesAPI from "../../services/coursesAPI";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalEnrollments: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const [courses, students, enrollments, revenue] = await Promise.all([
          coursesAPI.getCourses(),
          studentsAPI.getStudents(),
          enrollmentsAPI.getAllEnrollments(),
          paymentsAPI.getPayments(),
        ]);

        const totalRevenue = revenue.data?.reduce(
          (sum, p) => sum + (p.amount || 0),
          0
        );

        setStats({
          totalCourses: courses.data?.length || 0,
          totalStudents: students.data?.length || 0,
          totalEnrollments: enrollments.data?.length || 0,
          totalRevenue,
        });
      } catch (error) {
        console.error("Dashboard Load Error:", error);
      }
    }

    loadStats();
  }, []);

  return (
    <div className="dashboard-container">
      <h1 className="page-title">Admin Dashboard</h1>

      <div className="dashboard-grid">
        <AdminCard
          title="Total Courses"
          value={stats.totalCourses}
          icon="📚"
          color="#2563eb"
        />
        <AdminCard
