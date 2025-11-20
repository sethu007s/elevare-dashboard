/* ================== StudentRow.jsx ================== */
export function StudentRow({ student, onEdit, onDelete }) {
return (
<tr>
<td>{student.id}</td>
<td>{student.name}</td>
<td>{student.email}</td>
<td>{student.phone}</td>
<td>
<button onClick={() => onEdit(student)}>Edit</button>
<button onClick={() => onDelete(student.id)}>Delete</button>
</td>
</tr>
);
}