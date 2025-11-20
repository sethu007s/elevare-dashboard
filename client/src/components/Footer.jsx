import React from "react";

export default function Footer() {
  return (
    <footer
      className="relative w-full py-4 text-center text-sm text-white overflow-hidden shadow-inner"
    >
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-gradient-x opacity-90"></div>

      {/* Content */}
      <p className="relative z-10 font-medium tracking-wide">
        © {new Date().getFullYear()} <span className="font-semibold">Elevare Academy</span> —{" "}
        <span className="italic opacity-90">"Where Growth Meets Possibility"</span>
      </p>
    </footer>
  );
}
