import React, { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import { DarkMode, LightMode } from "@mui/icons-material";
import { IconButton } from "@mui/material";

export default function ThemeToggle() {
  const { darkMode, setDarkMode } = useContext(ThemeContext);

  return (
    <IconButton onClick={() => setDarkMode(!darkMode)}>
      {darkMode ? <LightMode /> : <DarkMode />}
    </IconButton>
  );
}
