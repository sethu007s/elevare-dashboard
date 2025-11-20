import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import studentApi from "../../services/studentApi";

const StudentCourseView = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);

  useEffect(() => {
    loadCourse();
  }, []);

  const loadCourse = async () => {
    const res = await studentApi.getCourseContent(id);
    setCourse(res.data.course);
    setLessons(res.data.lessons);
    if (res.data.lessons.length > 0) {
      setSelectedLesson(res.data.lessons[0]);
    }
  };

  return (
    <div className="p-6">
      {!course ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="mb-6">
            <h1 className="text-2xl font-bold">{course.title}</h1>
            <p className="text-gray-700">{course.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">

            {/* Left Sidebar - Lessons */}
            <div className="col-span-1 border rounded p-4 h-[80vh] overflow-y-auto">
              <h2 className="font-bold mb-3">Lessons</h2>

              {lessons.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedLesson(item)}
                  className={`p-2 mb-2 rounded cursor-pointer
                    ${
                      selectedLesson?.id === item.id
                        ? "bg-blue-100 border border-blue-500"
                        : "bg-gray-100 hover:bg-gray-200"
                    }`}
                >
                  {item.title}
                </div>
              ))}
            </div>

            {/* Right Content Area */}
            <div className="col-span-3 border rounded p-4">

              {!selectedLesson ? (
                <p>Select a lesson</p>
              ) : (
                <>
                  <h2 className="text-xl font-bold">{selectedLesson.title}</h2>

                  {/* VIDEO LESSON */}
                  {selectedLesson.type === "video" && (
                    <video
                      controls
                      src={selectedLesson.file_url}
                      className="w-full h-[400px] mt-4 rounded"
                    ></video>
                  )}

                  {/* PDF LESSON */}
                  {selectedLesson.type === "pdf" && (
                    <iframe
                      src={selectedLesson.file_url}
                      className="w-full h-[600px] mt-4 border rounded"
                      title="PDF Viewer"
                    ></iframe>
                  )}

                  {/* TEXT LESSON */}
                  {selectedLesson.type === "text" && (
                    <p className="mt-4">{selectedLesson.content}</p>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentCourseView;
