// src/apps/components/Settings.tsx
import React, { useState } from "react";
import {
  Drawer,
  Box,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  Divider,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import { Logout, Lock } from "@mui/icons-material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { InputAdornment, IconButton } from "@mui/material";
import { useNavigate } from "react-router-dom";

interface SettingsProps {
  open: boolean;
  onClose: () => void;
  onPasswordChange: (current: string, newPass: string, confirm: string) => Promise<void>;
  onLogout: () => void;
  user: { name: string; email: string } | null;
  loading: boolean;
}

const Settings: React.FC<SettingsProps> = ({
  open,
  onClose,
  onPasswordChange,
  onLogout,
  user,
  loading,
}) => {
  const navigate = useNavigate();

  // Password modal state
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
const [showNew, setShowNew] = useState(false);
const [showConfirm, setShowConfirm] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false,
    message: "",
    severity: "success",
  });

  // Logout confirmation
  const handleLogoutClick = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      handleLogout();
    }
  };

  const handleLogout = async () => {
    try {
      await onLogout();
      navigate("/");
    } catch (error) {
      setToast({ open: true, message: "Logout failed", severity: "error" });
    }
  };

  const handlePasswordChange = async () => {
    try {
      await onPasswordChange(currentPassword, newPassword, confirmPassword);
      setToast({ open: true, message: "Password updated successfully", severity: "success" });
      setPasswordOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      setToast({ open: true, message: error?.message || "Password update failed", severity: "error" });
    }
  };

  return (
    <>
      {/* Sidebar Drawer */}
      <Drawer anchor="right" open={open} onClose={onClose}>
        <Box sx={{ width: 300, p: 3, display: "flex", flexDirection: "column", height: "100%" }}>
          <Typography variant="h6" gutterBottom>
            Settings
          </Typography>
          {user && (
            <>
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1">{user.name}</Typography>
                <Typography variant="body2" color="textSecondary">{user.email}</Typography>
              </Box>

              <Button
                variant="contained"
                startIcon={<Lock />}
                onClick={() => setPasswordOpen(true)}
                sx={{ mb: 2 }}
              >
                Change Password
              </Button>

              <Divider sx={{ mb: 2 }} />

              <Box sx={{ mt: "auto" }}>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<Logout />}
                  onClick={handleLogoutClick}
                  fullWidth
                >
                  Logout
                </Button>
              </Box>
            </>
          )}
        </Box>
      </Drawer>

      {/* Password Change Dialog */}
      <Dialog open={passwordOpen} onClose={() => setPasswordOpen(false)}>
        <DialogTitle>Change Password</DialogTitle>
        <DialogContent dividers>
          <TextField
            label="Current Password"
            type={showCurrent ? "text" : "password"}
            //type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            fullWidth
            margin="dense"
            InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowCurrent(!showCurrent)}
                      edge="end"
                    >
                      {showCurrent ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
          />
          <TextField
            label="New Password"
            type={showNew ? "text" : "password"}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            fullWidth
            margin="dense"
            InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowNew(!showNew)}
                      edge="end"
                    >
                      {showNew ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
          />
          <TextField
            label="Confirm New Password"
            type={showConfirm ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            fullWidth
            margin="dense"
            InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirm(!showConfirm)}
                      edge="end"
                    >
                      {showConfirm ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPasswordOpen(false)}>Cancel</Button>
          <Button onClick={handlePasswordChange} variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : "Submit"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Snackbar */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert severity={toast.severity} sx={{ width: "100%" }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Settings;
