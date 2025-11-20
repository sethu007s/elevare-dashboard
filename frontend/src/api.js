// src/api.js
export const BASE = "http://localhost:5000/api";

async function fetchJSON(path, opts = {}) {
  const token = localStorage.getItem("elevare_token");
  const headers = opts.headers ? { ...opts.headers } : {};
  if (!headers["Content-Type"] && !(opts.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    const data = await res.json();
    if (!res.ok) throw data;
    return data;
  }
  if (!res.ok) throw new Error("Network error");
  return res;
}

export const api = {
  // AUTH
  login: (email, password) =>
    fetchJSON("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  // COURSES
  getCourses: () => fetchJSON("/courses"),
  getCourse: (id) => fetchJSON(`/courses/${id}`),
  createCourse: (payload) =>
    fetchJSON("/courses", { method: "POST", body: JSON.stringify(payload) }),
  updateCourse: (id, payload) =>
    fetchJSON(`/courses/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteCourse: (id) => fetchJSON(`/courses/${id}`, { method: "DELETE" }),

  // STUDENTS
  getStudents: () => fetchJSON("/students"),
  getStudent: (id) => fetchJSON(`/students/${id}`),
  createStudent: (payload) =>
    fetchJSON("/students", { method: "POST", body: JSON.stringify(payload) }),
  updateStudent: (id, payload) =>
    fetchJSON(`/students/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteStudent: (id) => fetchJSON(`/students/${id}`, { method: "DELETE" }),

  // ENROLLMENTS
  getEnrollments: () => fetchJSON("/enrollments"),
  createEnrollment: (payload) =>
    fetchJSON("/enrollments", { method: "POST", body: JSON.stringify(payload) }),
  updateEnrollment: (id, payload) =>
    fetchJSON(`/enrollments/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteEnrollment: (id) => fetchJSON(`/enrollments/${id}`, { method: "DELETE" }),

  // STATS (optional)
  getStats: () => fetchJSON("/stats/overview"),
};
