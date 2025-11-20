import React from "react";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div style={{ maxWidth: 960, margin: "0 auto" }}>
      <h1>Welcome to Elevare Academy</h1>
      <p>Manage courses, students, enrollments and certificates.</p>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link to="/courses"><button>Courses</button></Link>
        <Link to="/students"><button>Students</button></Link>
        <Link to="/enroll"><button>Enroll Student</button></Link>
        <Link to="/certificate"><button>Download Certificate</button></Link>
        <Link to="/verify"><button>Verify Certificate</button></Link>
      </div>
    </div>
  );
}
