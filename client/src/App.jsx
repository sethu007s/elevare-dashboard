import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Admin from "./pages/Admin";

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 text-gray-800">
        <nav className="bg-blue-600 text-white p-4 flex justify-between">
          <h1 className="font-bold text-lg">Elevare Dashboard</h1>
          <Link to="/admin" className="underline">
            Admin Panel
          </Link>
        </nav>

        <main className="p-6">
          <Routes>
            <Route path="/admin" element={<Admin />} />
            <Route
              path="/"
              element={<p>Welcome to Elevare Dashboard! Go to Admin Panel to add courses.</p>}
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
