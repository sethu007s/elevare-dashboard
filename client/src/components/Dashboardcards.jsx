import React from "react";
import { BookOpen, Users, BarChart3, IndianRupee } from "lucide-react";

const stats = [
  { title: "Courses", value: "8", icon: <BookOpen className="text-blue-500" size={28} /> },
  { title: "Students", value: "125", icon: <Users className="text-green-500" size={28} /> },
  { title: "Enrollments", value: "210", icon: <BarChart3 className="text-yellow-500" size={28} /> },
  { title: "Revenue", value: "₹2.8L", icon: <IndianRupee className="text-red-500" size={28} /> },
];

export default function DashboardCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((item, i) => (
        <div
          key={i}
          className="bg-white p-6 rounded-2xl shadow-sm flex items-center justify-between hover:shadow-md transition"
        >
          <div>
            <p className="text-gray-500 text-sm">{item.title}</p>
            <h3 className="text-2xl font-semibold text-gray-800">{item.value}</h3>
          </div>
          {item.icon}
        </div>
      ))}
    </div>
  );
}
