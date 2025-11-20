// src/pages/admin/AdminStudents.jsx
import React, { useEffect, useState } from "react";
import { Button, Typography } from "@mui/material";
import DataTable from "../../components/DataTable.jsx";
import ModalForm from "../../components/ModalForm.jsx";
import StudentsService from "../../services/StudentsService.jsx";

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [open, setOpen] = useState(false);

  const fetchStudents = () => {
    StudentsService.getAll().then(res => setStudents(res.data));
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleAdd = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const columns = [
    { title: "Full Name", field: "full_name" },
    { title: "Email", field: "email" },
    { title: "Username", field: "username" },
    { title: "Active", field: "is_active", type: "boolean" }
  ];

  return (
    <div className="p-4">
      <Typography variant="h4" gutterBottom>Students</Typography>
      <Button variant="contained" color="primary" onClick={handleAdd}>Add Student</Button>
      <DataTable title="All Students" data={students} columns={columns} />

      <ModalForm open={open} handleClose={handleClose} title="Add Student" handleSubmit={() => {}}>
        {/* Add student form inputs here */}
      </ModalForm>
    </div>
  );
};

export default AdminStudents;
