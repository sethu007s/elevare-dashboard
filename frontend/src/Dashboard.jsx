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

  const [activity, setActivity] = useState({
    recentEnrollments: [],
    recentPayments: [],
    recentStudents: [],
    recentCourses: [],
  });

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [
          coursesRes,
          studentsRes,
          enrollmentsRes,
          paymentsRes,
        ] = await Promise.all([
          coursesAPI.getCourses(),
          studentsAPI.getStudents(),
          enrollmentsAPI.getAllEnrollments(),
          paymentsAPI.getPayments(),
        ]);

        const courses = coursesRes.data || [];
        const students = studentsRes.data || [];
        const enrollments = enrollmentsRes.data || [];
        const payments = paymentsRes.data || [];

        const totalRevenue = payments.reduce(
          (sum, p) => sum + (p.amount || 0),
          0
        );

        // --- RECENT ACTIVITY LOGIC ---
        const sortByDate = (list, field) =>
          [...list].sort(
            (a, b) => new Date(b[field]) - new Date(a[field])
          ).slice(0, 5);

        setStats({
          totalCourses: courses.length,
          totalStudents: students.length,
          totalEnrollments: enrollments.length,
          totalRevenue,
        });

        setActivity({
          recentCourses: sortByDate(courses, "created_at"),
          recentStudents: sortByDate(students, "created_at"),
          recentEnrollments: sortByDate(enrollments, "created_at"),
          recentPayments: sortByDate(payments, "created_at"),
        });

      } catch (error) {
        console.error("Dashboard Load Error:", error);
      }
    }

    loadDashboard();
  }, []);

  return (
    <div className="dashboard-container">
      <h1 className="page-title">Admin Dashboard</h1>

      {/* ==== TOP STAT CARDS ==== */}
      <div className="dashboard-grid">
        <AdminCard
          title="Total Courses"
          value={stats.totalCourses}
          icon="📚"
          color="#2563eb"
        />
        <AdminCard
          title="Total Students"
          value={stats.totalStudents}
          icon="👨‍🎓"
        />
        <AdminCard
          title="Total Enrollments"
          value={stats.totalEnrollments}
          icon="📝"
        />
        <AdminCard
          title="Total Revenue"
          value={`₹ ${stats.totalRevenue}`}
          icon="💰"
          color="#ef4444"
        />
      </div>

      {/* ==== RECENT ACTIVITY PANEL ==== */}
      <div className="recent-activity">
        <h2>Recent Activity</h2>

        <div className="activity-grid">

          {/* Recent Enrollments */}
          <div className="activity-card">
            <h3>📝 Recent Enrollments</h3>
            {activity.recentEnrollments.map((e) => (
              <div key={e.id} className="activity-item">
                <strong>{e.student_name}</strong> enrolled in{" "}
                <span className="highlight">{e.course_title}</span>
                <div className="small-date">
                  {new Date(e.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          {/* Recent Payments */}
          <div className="activity-card">
            <h3>💰 Recent Payments</h3>
            {activity.recentPayments.map((p) => (
              <div key={p.id} className="activity-item">
                <strong>₹ {p.amount}</strong> from {p.student_name}
                <div className="small-date">
                  {new Date(p.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          {/* Recent Students */}
          <div className="activity-card">
            <h3>👨‍🎓 New Students</h3>
            {activity.recentStudents.map((s) => (
              <div key={s.id} className="activity-item">
                <strong>{s.full_name}</strong> ({s.email})
                <div className="small-date">
                  {new Date(s.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          {/* Recent Courses */}
          <div className="activity-card">
            <h3>📚 New Courses</h3>
            {activity.recentCourses.map((c) => (
              <div key={c.id} className="activity-item">
                <strong>{c.title}</strong>
                <div className="small-date">
                  {new Date(c.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
