// src/pages/admin/AdminEnrollments.jsx
import React, { useEffect, useState } from "react";
import { Button, Typography } from "@mui/material";
import DataTable from "../../components/DataTable.jsx";
import ModalForm from "../../components/ModalForm.jsx";
import EnrollmentsService from "../../services/EnrollmentsService.jsx";

const AdminEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [open, setOpen] = useState(false);

  const fetchEnrollments = () => {
    EnrollmentsService.getAll().then(res => setEnrollments(res.data));
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const handleAdd = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const columns = [
    { title: "Student Name", field: "student_name" },
    { title: "Course Name", field: "course_name" },
    { title: "Enrollment Date", field: "enrolled_at", type: "date" }
  ];

  return (
    <div className="p-4">
      <Typography variant="h4" gutterBottom>Enrollments</Typography>
      <Button variant="contained" color="primary" onClick={handleAdd}>Enroll Student</Button>
      <DataTable title="All Enrollments" data={enrollments} columns={columns} />

      <ModalForm open={open} handleClose={handleClose} title="Enroll Student" handleSubmit={() => {}}>
        {/* Enrollment form inputs */}
      </ModalForm>
    </div>
  );
};

export default AdminEnrollments;
