import { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";

import {
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  AppBar,
  Toolbar,
  Typography,
  Box,
  Divider,
  Avatar,
  useTheme,
} from "@mui/material";

import {
  Dashboard,
  School,
  People,
  AssignmentTurnedIn,
  WorkspacePremium,
  Payment,
  Settings,
  AdminPanelSettings,
  History,
  Menu,
  Brightness4,
  Brightness7,
  Logout,
} from "@mui/icons-material";

import { useAuth } from "../../context/AuthContext";

const drawerWidth = 240;

export default function SidebarLayout({ toggleTheme, mode }) {
  const [open, setOpen] = useState(true);
  const theme = useTheme();
  const { user, logout } = useAuth();

  const isAdmin = user?.role === "admin";

  const menuItems = [
    { label: "Dashboard", icon: <Dashboard />, path: "/" },
    { label: "Courses", icon: <School />, path: "/courses" },
    { label: "Students", icon: <People />, path: "/students" },
    { label: "Enrollments", icon: <AssignmentTurnedIn />, path: "/enrollments" },
    { label: "Certificates", icon: <WorkspacePremium />, path: "/certificates" },
    { label: "Payments", icon: <Payment />, path: "/payments" },
    { label: "Settings", icon: <Settings />, path: "/settings" },
  ];

  const adminItems = [
    { label: "Users", icon: <AdminPanelSettings />, path: "/users" },
    { label: "Role Management", icon: <AdminPanelSettings />, path: "/roles" },
    { label: "Audit Logs", icon: <History />, path: "/audit-logs" },
  ];

  return (
    <Box sx={{ display: "flex" }}>
      {/* -------------------- TOP NAVBAR -------------------- */}
      <AppBar
        position="fixed"
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          background: theme.palette.mode === "dark" ? "#1E1E1E" : "#FFFFFF",
          color: theme.palette.mode === "dark" ? "#FFF" : "#000",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        <Toolbar className="flex justify-between">
          <div className="flex items-center gap-4">
            {/* Sidebar toggle */}
            <IconButton
              color="inherit"
              onClick={() => setOpen(!open)}
              edge="start"
            >
              <Menu />
            </IconButton>

            <Typography variant="h6" className="font-bold">
              Elevare Academy – Admin Portal
            </Typography>
          </div>

          <div className="flex items-center gap-4">

            {/* Theme Toggle */}
            <IconButton onClick={toggleTheme} color="inherit">
              {mode === "dark" ? <Brightness7 /> : <Brightness4 />}
            </IconButton>

            {/* User Avatar */}
            <Avatar>{user?.name?.[0] || "U"}</Avatar>

            {/* Logout */}
            <IconButton color="error" onClick={logout}>
              <Logout />
            </IconButton>
          </div>
        </Toolbar>
      </AppBar>

      {/* -------------------- SIDEBAR -------------------- */}
      <Drawer
        variant="persistent"
        open={open}
        sx={{
          width: open ? drawerWidth : 70,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: open ? drawerWidth : 70,
            transition: "0.3s",
            overflowX: "hidden",
            background: theme.palette.mode === "dark" ? "#121212" : "#F7F7F7",
          },
        }}
      >
        <Toolbar />

        <Divider />

        {/* -------------------- MENUS -------------------- */}
        <List>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className="no-underline"
            >
              {({ isActive }) => (
                <ListItemButton
                  selected={isActive}
                  sx={{
                    borderRadius: 2,
                    mx: 1,
                    mb: 1,
                    "&.Mui-selected": {
                      background: theme.palette.primary.main,
                      color: "#FFF",
                      "& .MuiListItemIcon-root": { color: "#FFF" },
                    },
                  }}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  {open && <ListItemText primary={item.label} />}
                </ListItemButton>
              )}
            </NavLink>
          ))}
        </List>

        {/* -------------------- ADMIN MENUS -------------------- */}
        {isAdmin && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography
              variant="caption"
              sx={{ ml: open ? 2 : 1, opacity: 0.8 }}
            >
              ADMIN PANEL
            </Typography>

            <List>
              {adminItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className="no-underline"
                >
                  {({ isActive }) => (
                    <ListItemButton
                      selected={isActive}
                      sx={{
                        borderRadius: 2,
                        mx: 1,
                        mb: 1,
                        "&.Mui-selected": {
                          background: theme.palette.secondary.main,
                          color: "#FFF",
                          "& .MuiListItemIcon-root": { color: "#FFF" },
                        },
                      }}
                    >
                      <ListItemIcon>{item.icon}</ListItemIcon>
                      {open && <ListItemText primary={item.label} />}
                    </ListItemButton>
                  )}
                </NavLink>
              ))}
            </List>
          </>
        )}
      </Drawer>

      {/* -------------------- MAIN CONTENT -------------------- */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: 8,
          background: theme.palette.mode === "dark" ? "#0F0F0F" : "#FAFAFA",
          minHeight: "100vh",
          transition: "0.3s",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
