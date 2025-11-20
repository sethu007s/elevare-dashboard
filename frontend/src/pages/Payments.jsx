import React, { useState, useEffect } from "react";
import { api } from "../api";
import "../styles/payments.css";

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState({
    student_id: "",
    amount: "",
    mode: "Online",
    status: "Pending",
  });

  const [students, setStudents] = useState([]);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const p = await api.getPayments();
    const s = await api.getStudents();
    setPayments(p);
    setStudents(s);
  };

  const submit = async (e) => {
    e.preventDefault();
    await api.createPayment(form);
    setForm({ student_id: "", amount: "", mode: "Online", status: "Pending" });
    load();
  };

  return (
    <div className="payments-container">
      <h2>Payments</h2>

      {/* Summary Cards */}
      <div className="payment-cards">
        <div className="p-card">
          <h3>₹{payments.reduce((t, p) => t + Number(p.amount), 0)}</h3>
          <p>Total Revenue</p>
        </div>

        <div className="p-card">
          <h3>{payments.length}</h3>
          <p>Total Payments</p>
        </div>
      </div>

      {/* Payment Form */}
      <div className="payment-form">
        <h3>Add Payment</h3>
        <form onSubmit={submit}>
          <select
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
            required
          >
            <option value="">Select Student</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Amount"
            value={form.amount}
            required
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />

          <select
            value={form.mode}
            onChange={(e) => setForm({ ...form, mode: e.target.value })}
          >
            <option>Online</option>
            <option>Offline</option>
          </select>

          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option>Pending</option>
            <option>Success</option>
            <option>Failed</option>
          </select>

          <button type="submit">Add Payment</button>
        </form>
      </div>

      {/* Payments Table */}
      <div className="payment-table">
        <h3>All Payments</h3>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Student</th>
              <th>Amount</th>
              <th>Mode</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {payments.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.student_name}</td>
                <td>₹{p.amount}</td>
                <td>{p.mode}</td>
                <td>
                  <span className={`status ${p.status.toLowerCase()}`}>
                    {p.status}
                  </span>
                </td>
              </tr>
            ))}

            {payments.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  No payments yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
