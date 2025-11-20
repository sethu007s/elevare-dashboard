import { AppBar, Toolbar, Button } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";

export default function Topbar() {
  const { logout } = useAuth();

  return (
    <AppBar position="static" elevation={0} sx={{ background: "white", color: "black" }}>
      <Toolbar className="flex justify-end">
        <Button variant="outlined" color="error" onClick={logout}>
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
}
