import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./Students.css";

const ListStudents = () => {
  const [students, setStudents] = useState([]);

  const loadStudents = async () => {
    const res = await axios.get("http://localhost:5000/api/students");
    setStudents(res.data);
  };

  const deleteStudent = async (id) => {
    if (window.confirm("Delete this student?")) {
      await axios.delete(`http://localhost:5000/api/students/${id}`);
      loadStudents();
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  return (
    <div className="students-container">
      <div className="header-row">
        <h2>Students</h2>
        <Link to="/add-student" className="btn-primary">+ Add Student</Link>
      </div>

      <table className="custom-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th width="140px">Actions</th>
          </tr>
        </thead>

        <tbody>
          {students.map((st, index) => (
            <tr key={st.id}>
              <td>{index + 1}</td>
              <td>{st.name}</td>
              <td>{st.email}</td>
              <td>{st.phone}</td>
              <td>
                <Link to={`/edit-student/${st.id}`} className="btn-edit">Edit</Link>
                <button onClick={() => deleteStudent(st.id)} className="btn-delete">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
};

export default ListStudents;
