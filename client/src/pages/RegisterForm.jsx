import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function RegisterForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    course: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form Submitted:", formData);
    alert("✅ Registration submitted successfully!");
    setFormData({ name: "", email: "", course: "" });
  };

  return (
    <div className="flex items-center justify-center py-10">
      <Card className="w-full max-w-lg shadow-lg rounded-2xl">
        <CardContent className="p-8">
          <h2 className="text-2xl font-semibold text-center mb-6 text-indigo-600">
            Elevare Academy – Course Registration
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="Enter your full name"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="Enter your email"
              />
            </div>

            {/* Course Selection */}
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Select Course
              </label>
              <select
                name="course"
                value={formData.course}
                onChange={handleChange}
                required
                className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <option value="">-- Choose a Course --</option>
                <option value="Primavera P6">Primavera P6</option>
                <option value="MS Project">MS Project</option>
                <option value="Primavera Risk Analysis">Primavera Risk Analysis</option>
                <option value="Power BI for Construction Planning">
                  Power BI for Construction Planning
                </option>
              </select>
            </div>

            {/* Submit Button */}
            <div className="text-center">
              <Button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl text-lg font-semibold"
              >
                Register Now
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
