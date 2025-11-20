// ---------------------------
// TOKEN + AUTH HELPERS
// ---------------------------

// Save JWT + Role
export const saveAuth = (token, role) => {
  localStorage.setItem("token", token);
  localStorage.setItem("role", role);
};

// Get token
export const getToken = () => {
  return localStorage.getItem("token");
};

// Get user role
export const getRole = () => {
  return localStorage.getItem("role");
};

// Remove everything (logout)
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("user_id");
};

// Save user ID (optional)
export const saveUserId = (id) => {
  localStorage.setItem("user_id", id);
};

export const getUserId = () => {
  return localStorage.getItem("user_id");
};

// Check if logged in
export const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

// Check roles
export const isAdmin = () => {
  return localStorage.getItem("role") === "admin";
};

export const isStudent = () => {
  return localStorage.getItem("role") === "student";
};
