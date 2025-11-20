// src/components/Navbar.jsx
import React from "react";
import { AppBar, Toolbar, Typography, IconButton } from "@mui/material";
import Brightness4Icon from "@mui/icons-material/Brightness4";

const Navbar = ({ toggleDarkMode }) => {
  return (
    <AppBar position="static" className="bg-white dark:bg-gray-800">
      <Toolbar className="flex justify-between">
        <Typography variant="h6" className="text-gray-800 dark:text-white">
          Elevare Academy
        </Typography>
        <IconButton color="inherit" onClick={toggleDarkMode}>
          <Brightness4Icon />
        </IconButton>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
