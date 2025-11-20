import React from "react";
import { BookOpen, Users, DollarSign, CalendarCheck } from "lucide-react";

const DashboardHome = () => {
  const stats = [
    { title: "Total Courses", value: "12", icon: <BookOpen size={32} />, color: "bg-blue-500" },
    { title: "Enrolled Students", value: "248", icon: <Users size={32} />, color: "bg-green-500" },
    { title: "Financial Summary (₹)", value: "1.25L", icon: <DollarSign size={32} />, color: "bg-yellow-500" },
    { title: "Attendance Rate", value: "92%", icon: <CalendarCheck size={32} />, color: "bg-purple-500" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">
        Welcome to Elevare Academy Dashboard
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item, index) => (
          <div
            key={index}
            className="bg-white shadow-md rounded-2xl p-5 flex items-center justify-between hover:shadow-lg transition"
          >
            <div>
              <h3 className="text-gray-600 text-sm font-medium">{item.title}</h3>
              <p className="text-2xl font-bold text-gray-800 mt-1">{item.value}</p>
            </div>
            <div className={`text-white p-3 rounded-xl ${item.color} shadow-md`}>
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <p className="text-gray-700">
          Use the sidebar to manage courses, students, attendance, and financials.
        </p>
      </div>
    </div>
  );
};

export default DashboardHome;
