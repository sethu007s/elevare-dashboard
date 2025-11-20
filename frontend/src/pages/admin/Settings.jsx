// src/pages/admin/Settings.jsx
import React from "react";
import { Typography, Box, TextField, Button } from "@mui/material";

const Settings = () => {
  return (
    <Box className="p-4">
      <Typography variant="h4" gutterBottom>Settings</Typography>
      <form className="flex flex-col gap-4 max-w-md">
        <TextField label="Site Name" variant="outlined" />
        <TextField label="Support Email" variant="outlined" />
        <TextField label="Admin Contact" variant="outlined" />
        <Button variant="contained" color="primary">Save Settings</Button>
      </form>
    </Box>
  );
};

export default Settings;
