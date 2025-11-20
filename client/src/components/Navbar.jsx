import React from "react";
import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";

function Navbar() {
  return (
    <header className="fixed top-0 left-0 w-full bg-white shadow z-50">
      <div className="container mx-auto flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-2">
          <GraduationCap className="text-blue-600 w-6 h-6" />
          <h1 className="text-xl font-bold text-gray-800">
            Elevare Academy
          </h1>
          <span className="text-sm text-gray-500 ml-2">
            Where Growth Meets Possibility
          </span>
        </div>

        <nav className="flex gap-6 font-medium">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <Link to="/courses" className="hover:text-blue-600">Courses</Link>
          <Link to="/contact" className="hover:text-blue-600">Contact</Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
