import React, { useContext } from "react";
import { ThemeContext } from "../../contexts/ThemeContext";
import { DarkMode, LightMode } from "@mui/icons-material";

const DarkModeSwitch = () => {
  const { darkMode, toggleTheme } = useContext(ThemeContext);

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 shadow hover:scale-105 transition"
    >
      {darkMode ? (
        <LightMode className="text-yellow-400" />
      ) : (
        <DarkMode className="text-gray-800" />
      )}
    </button>
  );
};

export default DarkModeSwitch;
