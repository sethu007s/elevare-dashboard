import React, {useState, useEffect} from "react";
import { apiGet, apiPost } from "../lib/api";

export default function Attendance(){
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [status, setStatus] = useState("present");

  useEffect(()=>{ apiGet("/api/students").then(setStudents).catch(()=>{}); }, []);

  const mark = async () => {
    if(!selected) return alert("Select student");
    await apiPost(`/api/attendance/${selected}`, { date, status });
    alert("Saved");
  };

  return (
    <div>
      <h1>Attendance</h1>
      <div>
        <select onChange={e=>setSelected(e.target.value)} value={selected||""}>
          <option value="">--select student--</option>
          {students.map(s=> <option value={s.id} key={s.id}>{s.name}</option>)}
        </select>
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} />
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="present">Present</option>
          <option value="absent">Absent</option>
        </select>
        <button onClick={mark}>Mark</button>
      </div>
    </div>
  );
}
