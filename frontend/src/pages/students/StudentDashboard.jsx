import React, { useEffect, useState } from "react";
import SidebarLayout from "../../components/SidebarLayout.jsx";
import { Typography, Grid, Paper } from "@mui/material";
import EnrollmentService from "../../services/EnrollmentService.js";

const StudentDashboard = () => {
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    EnrollmentService.getMyEnrollments().then((res) => setEnrollments(res.data));
  }, []);

  return (
    <SidebarLayout>
      <div className="p-6">
        <Typography variant="h4" gutterBottom>My Courses</Typography>
        <Grid container spacing={3}>
          {enrollments.map((enroll) => (
            <Grid item xs={12} sm={6} md={4} key={enroll.id}>
              <Paper className="p-4">
                <Typography variant="h6">{enroll.course_name}</Typography>
                <Typography variant="body2">Enrolled On: {enroll.enrolled_at}</Typography>
                <Typography variant="body2">Status: {enroll.status}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </div>
    </SidebarLayout>
  );
};

export default StudentDashboard;
