import React, { useEffect, useState } from "react";
import { fetchStudents, createStudentAPI, updateStudentAPI, deleteStudentAPI } from "../services/api";

export default function StudentsPage(){
  const [students, setStudents] = useState([]);
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });

  const load = () => fetchStudents().then(r=>setStudents(r.data)).catch(()=>{});
  useEffect(load, []);

  const submit = async () => {
    if(edit){
      await updateStudentAPI(edit.id, form);
      setEdit(null);
    } else {
      await createStudentAPI(form);
    }
    setForm({ name: "", email: "", phone: "" });
    load();
  };

  const startEdit = s => { setEdit(s); setForm({ name: s.name, email: s.email, phone: s.phone }); };
  const remove = async (id) => { await deleteStudentAPI(id); load(); };

  return (
    <div>
      <h2>Students</h2>

      <div style={{display:'flex',gap:12,marginBottom:16}}>
        <input placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
        <input placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
        <input placeholder="Phone" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} />
        <button onClick={submit}>{edit ? "Update" : "Add"}</button>
        {edit && <button onClick={()=>{setEdit(null); setForm({name:"",email:"",phone:""})}}>Cancel</button>}
      </div>

      <table style={{width:"100%",borderCollapse:'collapse'}}>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Phone</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {students.map(s=>(
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.email}</td>
              <td>{s.phone}</td>
              <td>
                <button onClick={()=>startEdit(s)}>Edit</button>
                <button onClick={()=>remove(s.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
