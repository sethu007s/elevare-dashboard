// src/pages/dashboard/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { Grid, Card, CardContent, Typography } from "@mui/material";
import CoursesService from "../../services/CoursesService.js";
import StudentsService from "../../services/StudentsService.js";
import EnrollmentsService from "../../services/EnrollmentsService.js";
import PaymentsService from "../../services/PaymentsService.js";

export default function Dashboard() {
  const [stats, setStats] = useState({
    courses: 0,
    students: 0,
    enrollments: 0,
    revenue: 0,
  });

  const [recentEnrollments, setRecentEnrollments] = useState([]);

  useEffect(() => {
    async function fetchStats() {
      try {
        const courses = await CoursesService.getAll();
        const students = await StudentsService.getAll();
        const enrollments = await EnrollmentsService.getAll();
        const payments = await PaymentsService.getAll();

        setStats({
          courses: courses.data.length,
          students: students.data.length,
          enrollments: enrollments.data.length,
          revenue: payments.data.reduce((sum, p) => sum + p.amount, 0),
        });

        setRecentEnrollments(enrollments.data.slice(-5).reverse()); // last 5 enrollments
      } catch (err) {
        console.error(err);
      }
    }

    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <Typography variant="h4" className="mb-4">
        Admin Dashboard
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="bg-blue-500 text-white">
            <CardContent>
              <Typography variant="h6">Courses</Typography>
              <Typography variant="h4">{stats.courses}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="bg-green-500 text-white">
            <CardContent>
              <Typography variant="h6">Students</Typography>
              <Typography variant="h4">{stats.students}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="bg-purple-500 text-white">
            <CardContent>
              <Typography variant="h6">Enrollments</Typography>
              <Typography variant="h4">{stats.enrollments}</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card className="bg-yellow-500 text-white">
            <CardContent>
              <Typography variant="h6">Revenue (₹)</Typography>
              <Typography variant="h4">{stats.revenue.toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Enrollments */}
      <div>
        <Typography variant="h6" className="mt-6 mb-2">
          Recent Enrollments
        </Typography>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-700">
                <th className="px-4 py-2 text-left">Student Name</th>
                <th className="px-4 py-2 text-left">Course</th>
                <th className="px-4 py-2 text-left">Enrolled On</th>
                <th className="px-4 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentEnrollments.map((enroll) => (
                <tr key={enroll.id} className="border-b border-gray-200 dark:border-gray-700">
                  <td className="px-4 py-2">{enroll.student_name}</td>
                  <td className="px-4 py-2">{enroll.course_name}</td>
                  <td className="px-4 py-2">{new Date(enroll.enrolled_at).toLocaleDateString()}</td>
                  <td className="px-4 py-2">{enroll.status}</td>
                </tr>
              ))}
              {recentEnrollments.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center px-4 py-2">
                    No recent enrollments.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
