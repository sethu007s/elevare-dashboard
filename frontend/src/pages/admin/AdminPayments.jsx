import React, { useEffect, useState } from "react";
import SidebarLayout from "../../components/SidebarLayout.jsx";
import { Typography } from "@mui/material";
import PaymentsService from "../../services/PaymentsService.js";
import DataTable from "../../components/DataTable.jsx";

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    PaymentsService.getAll().then((res) => setPayments(res.data));
  }, []);

  return (
    <SidebarLayout>
      <div className="p-6">
        <Typography variant="h4" gutterBottom>Payments</Typography>
        <DataTable
          data={payments}
          columns={[
            { title: "Student", field: "student_name" },
            { title: "Course", field: "course_name" },
            { title: "Amount", field: "amount" },
            { title: "Paid On", field: "paid_at" },
            { title: "Status", field: "status" },
          ]}
        />
      </div>
    </SidebarLayout>
  );
};

export default AdminPayments;
