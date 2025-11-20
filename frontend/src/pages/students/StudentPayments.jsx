import React, { useEffect, useState } from "react";
import SidebarLayout from "../../components/SidebarLayout.jsx";
import PaymentsService from "../../services/PaymentsService.js";
import { Typography, Grid, Paper, Button } from "@mui/material";

const StudentPayments = () => {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    PaymentsService.getMyPayments().then((res) => setPayments(res.data));
  }, []);

  const payNow = (paymentId) => {
    PaymentsService.pay(paymentId);
  };

  return (
    <SidebarLayout>
      <div className="p-6">
        <Typography variant="h4" gutterBottom>Payments</Typography>
        <Grid container spacing={3}>
          {payments.map((payment) => (
            <Grid item xs={12} sm={6} md={4} key={payment.id}>
              <Paper className="p-4 flex justify-between items-center">
                <div>
                  <Typography variant="h6">{payment.course_name}</Typography>
                  <Typography variant="body2">Amount: ₹{payment.amount}</Typography>
                  <Typography variant="body2">Status: {payment.status}</Typography>
                </div>
                {payment.status === "Pending" && (
                  <Button variant="contained" onClick={() => payNow(payment.id)}>Pay Now</Button>
                )}
              </Paper>
            </Grid>
          ))}
        </Grid>
      </div>
    </SidebarLayout>
  );
};

export default StudentPayments;
