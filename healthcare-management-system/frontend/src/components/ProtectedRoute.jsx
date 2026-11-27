import { Navigate } from "react-router-dom";

import { Alert, Box, Button, CircularProgress, Stack } from "@mui/material";

import { useAuth } from "../context/AuthContext";
import { ROLE_ROUTES } from "../config/roles";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, sessionError } = useAuth();

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (sessionError) {
    return (
      <Stack spacing={2} sx={{ p: 3 }}>
        <Alert severity="error">{sessionError}</Alert>

        <Button onClick={() => window.location.reload()}>Retry</Button>
      </Stack>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_ROUTES[user.role] || "/login"} replace />;
  }

  return children;
}
