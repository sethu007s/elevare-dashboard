// src/components/SidebarLayout.jsx
import React, { useState } from "react";
import { Drawer, List, ListItem, ListItemText, IconButton } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { Link } from "react-router-dom";

const SidebarLayout = ({ children }) => {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex h-screen">
      <Drawer
        variant="persistent"
        anchor="left"
        open={open}
        className="w-64 flex-shrink-0"
        classes={{ paper: "w-64" }}
      >
        <div className="flex items-center justify-between p-4">
          <h2 className="font-bold text-lg">Elevare Admin</h2>
          <IconButton onClick={() => setOpen(false)}><MenuIcon /></IconButton>
        </div>
        <List>
          <ListItem button component={Link} to="/dashboard">
            <ListItemText primary="Dashboard" />
          </ListItem>
          <ListItem button component={Link} to="/courses">
            <ListItemText primary="Courses" />
          </ListItem>
          <ListItem button component={Link} to="/students">
            <ListItemText primary="Students" />
          </ListItem>
          <ListItem button component={Link} to="/enrollments">
            <ListItemText primary="Enrollments" />
          </ListItem>
          <ListItem button component={Link} to="/certificates">
            <ListItemText primary="Certificates" />
          </ListItem>
          <ListItem button component={Link} to="/payments">
            <ListItemText primary="Payments" />
          </ListItem>
          <ListItem button component={Link} to="/role-management">
            <ListItemText primary="Roles" />
          </ListItem>
          <ListItem button component={Link} to="/audit-logs">
            <ListItemText primary="Audit Logs" />
          </ListItem>
        </List>
      </Drawer>
      <div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900">
        {children}
      </div>
    </div>
  );
};

export default SidebarLayout;
