import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import React from "react";
import {
  Box,
  Container,
  CssBaseline,
  Paper,
  ThemeProvider,
  createTheme,
} from "@mui/material";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyEmail from "./pages/auth/VerifyEmail";
import AuthProvider from "./context/AuthProvider";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { ROLE_ROUTES } from "./config/roles";
import ForgotPassword from "./pages/auth/ForgotPassword";
import DashboardLayout from "./components/DashboardLayout";
import Clinics from "./pages/super-admin/Clinics";
import ClinicAdmins from "./pages/super-admin/ClinicAdmins";
import Users from "./pages/super-admin/Users";
import Doctors from "./pages/clinic-admin/Doctors";
import Receptionists from "./pages/clinic-admin/Receptionists";
import Services from "./pages/clinic-admin/Services";
import ClinicInformation from "./pages/clinic-admin/ClinicInformation";
import Schedules from "./pages/shared/Schedules";
import FindDoctors from "./pages/patient/FindDoctors";
import PatientServices from "./pages/patient/PatientServices";
import MyAppointments from "./pages/patient/MyAppointments";
import MyProfile from "./pages/patient/MyProfile";
import PatientDashboard from "./pages/patient/PatientDashboard";
import Patients from "./pages/shared/Patients";
import ClinicAppointments from "./pages/shared/ClinicAppointments";
import DoctorAppointments from "./pages/doctor/DoctorAppointments";
import StaffDashboard from "./pages/shared/StaffDashboard";
import DoctorProfile from "./pages/doctor/DoctorProfile";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import {
  ReceptionistDoctors,
  ReceptionistServices,
} from "./pages/shared/ClinicDirectory";
import Notifications from "./pages/shared/Notifications";
import SupportRequests from "./pages/shared/SupportRequests";
import IdentityVerification from "./pages/patient/IdentityVerification";
import IdentityVerifications from "./pages/super-admin/IdentityVerifications";
import SuperAdminDashboard from "./pages/super-admin/SuperAdminDashboard";
import { SystemAppointments } from "./pages/super-admin/SystemDirectory";
import {
  SuperAdminDoctors,
  SuperAdminServices,
  SuperAdminSchedules,
} from "./pages/super-admin/ClinicManagement";
import Reports from "./pages/shared/Reports";
import AuditLogs from "./pages/super-admin/AuditLogs";

const theme = createTheme({
  palette: {
    primary: {
      main: "#237a8a",
      light: "#3d929f",
      dark: "#1b6372",
      contrastText: "#ffffff",
    },
    background: {
      default: "#f5f7fa",
    },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    button: {
      textTransform: "none",
    },
  },
});

function AuthLayout({ children, wide = false }) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: 4,
        ...(wide && {
          px: { xs: 2, sm: 2, md: 4 },
          "@media (min-width: 800px) and (max-width: 899.98px)": { px: 3 },
          "@media (max-width: 799.98px)": {
            py: 3,
            background:
              "radial-gradient(ellipse at 12% 0%, #e0f0f2 0%, transparent 62%), linear-gradient(155deg, #f5f9fa 0%, #edf5f6 100%)",
          },
        }),
      }}
    >
      {wide ? (
        <Box sx={{ width: "100%", maxWidth: 1100, minWidth: 0 }}>
          {children}
        </Box>
      ) : (
        <Container maxWidth="sm">
          <Paper
            elevation={3}
            sx={{
              p: { xs: 3, sm: 5 },
              borderRadius: 3,
            }}
          >
            {children}
          </Paper>
        </Container>
      )}
    </Box>
  );
}

function DashboardRedirect() {
  const { user } = useAuth();

  return <Navigate to={ROLE_ROUTES[user.role] || "/login"} replace />;
}

const rolePages = {
  PATIENT: [
    { path: "doctors", component: FindDoctors },
    { path: "services", component: PatientServices },
    { path: "appointments", component: MyAppointments },
    { path: "profile", component: MyProfile },
    { path: "notifications", component: Notifications },
    { path: "support", component: SupportRequests },
    {
      path: "identity-verification",
      component: IdentityVerification,
    },
  ],

  DOCTOR: [
    { path: "appointments", component: DoctorAppointments },
    { path: "schedules", component: Schedules },
    { path: "profile", component: DoctorProfile },
  ],

  RECEPTIONIST: [
    { path: "patients", component: Patients },
    { path: "appointments", component: ClinicAppointments },
    { path: "doctors", component: ReceptionistDoctors },
    { path: "services", component: ReceptionistServices },
    { path: "notifications", component: Notifications },
    { path: "support", component: SupportRequests },
  ],

  CLINIC_ADMIN: [
    { path: "doctors", component: Doctors },
    { path: "receptionists", component: Receptionists },
    { path: "services", component: Services },
    { path: "clinic", component: ClinicInformation },
    { path: "schedules", component: Schedules },
    { path: "patients", component: Patients },
    { path: "appointments", component: ClinicAppointments },
    { path: "support", component: SupportRequests },
    { path: "reports", component: Reports },
  ],

  SUPER_ADMIN: [
    { path: "clinics", component: Clinics },

    { path: "clinic-admins", component: ClinicAdmins },

    { path: "users", component: Users },

    { path: "doctors", component: SuperAdminDoctors },

    { path: "services", component: SuperAdminServices },

    { path: "schedules", component: SuperAdminSchedules },

    { path: "appointments", component: SystemAppointments },

    {
      path: "identity-verification",
      component: IdentityVerifications,
    },

    { path: "reports", component: Reports },

    { path: "audit-logs", component: AuditLogs },
  ],
};

const roleDashboards = {
  PATIENT: PatientDashboard,
  DOCTOR: DoctorDashboard,
  RECEPTIONIST: StaffDashboard,
  CLINIC_ADMIN: StaffDashboard,
  SUPER_ADMIN: SuperAdminDashboard,
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route
              path="/login"
              element={
                <AuthLayout wide>
                  <Login />
                </AuthLayout>
              }
            />

            <Route
              path="/register"
              element={
                <AuthLayout>
                  <Register />
                </AuthLayout>
              }
            />

            <Route
              path="/verify-email"
              element={
                <AuthLayout>
                  <VerifyEmail />
                </AuthLayout>
              }
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardRedirect />
                </ProtectedRoute>
              }
            />

            <Route
              path="/forgot-password"
              element={
                <AuthLayout>
                  <ForgotPassword />
                </AuthLayout>
              }
            />

            {Object.entries(ROLE_ROUTES).map(([role, path]) => (
              <Route
                key={role}
                path={path.replace("/dashboard", "")}
                element={
                  <ProtectedRoute allowedRoles={[role]}>
                    <DashboardLayout pages={rolePages[role]} />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />

                <Route
                  path="dashboard"
                  element={React.createElement(roleDashboards[role])}
                />

                {rolePages[role].map(({ path, component: Component }) => (
                  <Route key={path} path={path} element={<Component />} />
                ))}
              </Route>
            ))}

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
