import React, { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const Courses = ({ onOpenRegister }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch courses from backend API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/courses");
        setCourses(response.data);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  if (loading) return <p className="text-center mt-10">Loading courses...</p>;

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-6 text-blue-700">
        Elevare Academy Courses
      </h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.length > 0 ? (
          courses.map((course) => (
            <Card key={course.id} className="shadow-lg hover:shadow-2xl transition-all">
              {course.image && (
                <img
                  src={`/images/${course.image}`}
                  alt={course.title}
                  className="w-full h-48 object-cover rounded-t-2xl"
                />
              )}
              <CardContent className="p-4">
                <h2 className="text-xl font-semibold mb-2">{course.title}</h2>
                <p className="text-gray-600 mb-4">{course.description}</p>
                <Button onClick={onOpenRegister} className="w-full bg-blue-600 text-white hover:bg-blue-700">
                  Register Now
                </Button>
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-center col-span-full text-gray-500">
            No courses found. Please add some in the database.
          </p>
        )}
      </div>
    </div>
  );
};

export default Courses;
