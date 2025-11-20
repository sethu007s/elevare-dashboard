// src/pages/admin/Payments.jsx
import React, { useEffect, useState } from "react";
import { Typography } from "@mui/material";
import DataTable from "../../components/DataTable.jsx";
import PaymentsService from "../../services/PaymentsService.jsx";

const Payments = () => {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    PaymentsService.getAll().then(res => setPayments(res.data));
  }, []);

  const columns = [
    { title: "Payment ID", field: "id" },
    { title: "Student Name", field: "student_name" },
    { title: "Course Name", field: "course_name" },
    { title: "Amount (₹)", field: "amount", type: "numeric" },
    { title: "Payment Date", field: "paid_at", type: "date" },
    { title: "Status", field: "status" }
  ];

  return (
    <div className="p-4">
      <Typography variant="h4" gutterBottom>Payments</Typography>
      <DataTable title="All Payments" data={payments} columns={columns} />
    </div>
  );
};

export default Payments;
