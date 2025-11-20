import API from "./api";

export const enrollStudent = (data) => API.post("/enrollments", data);
export const getEnrollments = () => API.get("/enrollments");
export const deleteEnrollment = (id) => API.delete(`/enrollments/${id}`);
