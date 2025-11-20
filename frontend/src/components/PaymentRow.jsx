/* ================== PaymentRow.jsx ================== */
export function PaymentRow({ payment }) {
return (
<tr>
<td>{payment.id}</td>
<td>{payment.student}</td>
<td>{payment.course}</td>
<td>₹{payment.amount}</td>
<td>{payment.date}</td>
</tr>
);
}