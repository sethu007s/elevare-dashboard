import React, { useEffect, useState } from "react";
import axios from "axios";

export default function CoursesContent() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5001/api/courses")
      .then((res) => setCourses(res.data))
      .catch(() => console.log("Failed to fetch courses"));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6 text-blue-800">Courses Offered</h2>
      <div className="grid grid-cols-2 gap-6">
        {courses.map((course) => (
          <div key={course.id} className="bg-white p-4 rounded-lg shadow">
            <h3 className="font-bold text-lg text-gray-800">{course.name}</h3>
            <p className="text-sm text-gray-600">Duration: {course.duration}</p>
            <p className="text-sm text-gray-600">Fee: ₹{course.fee}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
