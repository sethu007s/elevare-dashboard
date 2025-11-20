// src/pages/admin/AdminCourses.jsx
import React, { useEffect, useState } from "react";
import { Button, Typography } from "@mui/material";
import DataTable from "../../components/DataTable.jsx";
import ModalForm from "../../components/ModalForm.jsx";
import CoursesService from "../../services/CoursesService.jsx";

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [open, setOpen] = useState(false);

  const fetchCourses = () => {
    CoursesService.getAll().then(res => setCourses(res.data));
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleAdd = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const columns = [
    { title: "Name", field: "name" },
    { title: "Description", field: "description" },
    { title: "Price (₹)", field: "price", type: "numeric" },
    { title: "Duration (days)", field: "duration_days", type: "numeric" }
  ];

  return (
    <div className="p-4">
      <Typography variant="h4" gutterBottom>Courses</Typography>
      <Button variant="contained" color="primary" onClick={handleAdd}>Add Course</Button>
      <DataTable title="All Courses" data={courses} columns={columns} />

      <ModalForm open={open} handleClose={handleClose} title="Add Course" handleSubmit={() => {}}>
        {/* Add form inputs here */}
      </ModalForm>
    </div>
  );
};

export default AdminCourses;
