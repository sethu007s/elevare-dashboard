import React, { useContext } from "react";
import DarkModeSwitch from "../common/DarkModeSwitch";
import { AuthContext } from "../../contexts/AuthContext";
import { Menu, MenuItem, IconButton } from "@mui/material";
import AccountCircle from "@mui/icons-material/AccountCircle";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    logout();
  };

  return (
    <div className="flex items-center justify-between bg-white dark:bg-gray-900 shadow px-4 py-3">
      {/* Left: Logo / Title */}
      <h1 className="text-xl font-bold text-gray-800 dark:text-white">
        Elevare Admin Panel
      </h1>

      {/* Right Section */}
      <div className="flex items-center gap-4">

        {/* Dark Mode Switch */}
        <DarkModeSwitch />

        {/* User Menu */}
        <div>
          <IconButton
            onClick={handleMenu}
            size="large"
            className="text-gray-700 dark:text-gray-200"
          >
            <AccountCircle fontSize="large" />
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
          >
            <MenuItem disabled>{user?.username}</MenuItem>
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
