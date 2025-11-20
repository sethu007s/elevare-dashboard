import React, { useEffect, useState } from "react";

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const endpoints = ["primavera", "msproject", "risk", "powerbi"];
    Promise.all(
      endpoints.map((ep) =>
        fetch(`http://127.0.0.1:5000/api/courses/${ep}`).then((res) =>
          res.json()
        )
      )
    ).then(setCourses);
  }, []);

  const getPaymentLink = (title) => {
    switch (title) {
      case "Primavera P6 Project Planning and Management":
        return "https://rzp.io/rzp/7I6waWs";
      case "Microsoft Project – Project Scheduling & Control":
        return "https://rzp.io/rzp/7I6waWs";
      case "Primavera Risk Analysis – Quantitative Risk Modelling":
        return "https://rzp.io/rzp/7I6waWs";
      case "Power BI for Construction Planning & Analytics":
        return "https://rzp.io/rzp/7I6waWs";
      default:
        return "#";
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-8 text-blue-700">
        Elevare Academy – Professional Training Courses
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {courses.map((course, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl shadow-md hover:shadow-lg transition transform hover:-translate-y-1 p-6 border border-gray-200"
          >
            <h2 className="text-xl font-semibold text-blue-700 mb-2">
              {course.title}
            </h2>
            <p className="text-gray-600 mb-1">
              <strong>Duration:</strong> {course.duration}
            </p>
            <p className="text-gray-600 mb-1">
              <strong>Fee:</strong> {course.fee}
            </p>
            <p className="text-gray-600 mb-3">
              <strong>Schedule:</strong> {course.schedule}
            </p>

            <h3 className="font-semibold text-gray-700 mb-2">
              Topics Covered:
            </h3>
            <ul className="list-disc list-inside text-gray-600 mb-4 space-y-1">
              {course.topics.map((t, j) => (
                <li key={j}>{t}</li>
              ))}
            </ul>

            <div className="flex justify-center">
              <a
                href={getPaymentLink(course.title)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-600 text-white px-5 py-2 rounded-full font-medium hover:bg-blue-700 transition"
              >
                Register & Pay
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
