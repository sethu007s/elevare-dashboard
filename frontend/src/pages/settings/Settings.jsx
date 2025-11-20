import { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  CardContent,
  CardHeader,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
} from "@mui/material";

import { useAuth } from "../../contexts/AuthContext";

const API = "http://127.0.0.1:5000";

export default function Settings() {
  const { user, setUser, darkMode, toggleDarkMode } = useAuth();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
  });

  const [logoFile, setLogoFile] = useState(null);

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name,
        email: user.email,
      });
    }
  }, [user]);

  // -------------------------
  //  UPDATE PROFILE
  // -------------------------
  const updateProfile = async () => {
    try {
      const res = await axios.put(`${API}/users/update/${user.id}`, profile);
      setUser(res.data);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile");
    }
  };

  // -------------------------
  //  CHANGE PASSWORD
  // -------------------------
  const changePassword = async () => {
    try {
      const res = await axios.put(`${API}/users/change-password/${user.id}`, passwordForm);
      alert(res.data.message);
      setPasswordForm({ current_password: "", new_password: "" });
    } catch (err) {
      console.error(err);
      alert("Password change failed");
    }
  };

  // -------------------------
  //  UPLOAD LOGO
  // -------------------------
  const uploadLogo = async () => {
    if (!logoFile) {
      alert("Select a file first");
      return;
    }

    const formData = new FormData();
    formData.append("logo", logoFile);

    try {
      const res = await axios.post(`${API}/settings/upload-logo`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Logo updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to upload logo");
    }
  };

  return (
    <div className="px-6 py-6">
      <h1 className="text-3xl font-bold dark:text-white mb-6">
        Settings
      </h1>

      <div className="grid lg:grid-cols-2 gap-6">
        
        {/* ---------------- PROFILE SETTINGS ---------------- */}
        <Card className="dark:bg-neutral-800 dark:text-white shadow-xl">
          <CardHeader title="Profile Settings" />
          <CardContent className="flex flex-col gap-4">
            <TextField
              label="Name"
              fullWidth
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />

            <TextField
              label="Email"
              fullWidth
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            />

            <Button variant="contained" onClick={updateProfile}>
              Update Profile
            </Button>
          </CardContent>
        </Card>

        {/* ---------------- PASSWORD SETTINGS ---------------- */}
        <Card className="dark:bg-neutral-800 dark:text-white shadow-xl">
          <CardHeader title="Change Password" />
          <CardContent className="flex flex-col gap-4">
            
            <TextField
              label="Current Password"
              type="password"
              fullWidth
              value={passwordForm.current_password}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, current_password: e.target.value })
              }
            />

            <TextField
              label="New Password"
              type="password"
              fullWidth
              value={passwordForm.new_password}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, new_password: e.target.value })
              }
            />

            <Button variant="contained" onClick={changePassword}>
              Update Password
            </Button>
          </CardContent>
        </Card>

        {/* ---------------- DARK MODE TOGGLE ---------------- */}
        <Card className="dark:bg-neutral-800 dark:text-white shadow-xl">
          <CardHeader title="Appearance" />
          <CardContent>
            <FormControlLabel
              control={
                <Switch checked={darkMode} onChange={toggleDarkMode} />
              }
              label="Enable Dark Mode"
            />
          </CardContent>
        </Card>

        {/* ---------------- LOGO UPLOAD ---------------- */}
        <Card className="dark:bg-neutral-800 dark:text-white shadow-xl">
          <CardHeader title="Brand Settings" />
          <CardContent className="flex flex-col gap-4">

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files[0])}
              className="text-sm"
            />

            <Button variant="contained" onClick={uploadLogo}>
              Upload Logo
            </Button>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
