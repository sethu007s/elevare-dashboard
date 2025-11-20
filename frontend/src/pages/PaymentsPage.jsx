import React, { useEffect, useState } from "react";
import { getPayments, createPayment } from "../api/api";
import "../styles/payments.css";

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState({ student_id: "", amount: "", method: "UPI" });

  useEffect(() => { load(); }, []);
  const load = async () => { try { const res = await getPayments(); setPayments(res.data); } catch (e) { console.error(e); } };

  const submit = async (e) => {
    e.preventDefault();
    await createPayment(form);
    setForm({ student_id: "", amount: "", method: "UPI" });
    load();
  };

  return (
    <div>
      <h2>Payments</h2>

      <form onSubmit={submit} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input placeholder="Student ID" value={form.student_id} onChange={e => setForm({ ...form, student_id: e.target.value })} />
        <input placeholder="Amount" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
        <select value={form.method} onChange={e => setForm({ ...form, method: e.target.value })}>
          <option>UPI</option>
          <option>Card</option>
          <option>Bank Transfer</option>
          <option>Cash</option>
        </select>
        <button type="submit">Record Payment</button>
      </form>

      <div className="table-wrapper">
        <table className="table">
          <thead><tr><th>ID</th><th>Student</th><th>Amount</th><th>Method</th><th>Date</th></tr></thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.student || p.student_id}</td>
                <td>₹{p.amount}</td>
                <td>{p.method}</td>
                <td>{p.payment_date || p.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
