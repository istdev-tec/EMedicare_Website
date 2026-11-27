import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";

import { Link } from "react-router-dom";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const statusColors = {
  PENDING: "warning",
  CONFIRMED: "success",
  COMPLETED: "primary",
  CANCELLED: "error",
  NO_SHOW: "default",
};

function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
}

const colors = {
  text: "#1b2a36",
  label: "#3d5260",
  muted: "#637783",
  border: "#dce5e9",
  accent: "#237a8a",
  dark: "#1b6372",
  tint: "#e3f1f3",
  field: "#f9fbfc",
};

const panelSx = {
  minWidth: 0,
  boxSizing: "border-box",
  p: { xs: 1.75, sm: 2.5 },
  border: `1px solid ${colors.border}`,
  borderRadius: "18px",
  bgcolor: "#fff",
  boxShadow: "0 5px 22px rgba(27,42,54,.045)",
};

const outlineSx = {
  minHeight: 42,
  borderRadius: "10px",
  textTransform: "none",
  fontWeight: 650,
  color: colors.accent,
  borderColor: "#c3ccd3",
  "&:hover": { bgcolor: colors.tint, borderColor: colors.accent },
  "&:focus-visible": { outline: `3px solid ${colors.tint}`, outlineOffset: 2 },
};

const tones = {
  "primary.main": { color: colors.dark, background: colors.tint },
  "success.main": { color: "#28764d", background: "#e4f3ea" },
  "warning.main": { color: "#946317", background: "#fff1d9" },
  "error.main": { color: "#b34d52", background: "#fbeaec" },
};

const statIcons = {
  "Total Clinics": LocalHospitalIcon,
  "Active Clinics": CheckCircleOutlinedIcon,
  "Registered Patients": PersonOutlinedIcon,
  "Registered Doctors": MedicalServicesIcon,
  "Clinic Administrators": VerifiedUserIcon,
  Receptionists: SupportAgentIcon,
  "Healthcare Services": MedicalServicesIcon,
  "Total Appointment Records": CalendarMonthIcon,
  "Today's Appointments": CalendarMonthIcon,
  "Pending Appointments": CalendarMonthIcon,
  "Completed Appointments": CheckCircleOutlinedIcon,
};

const actionIcons = {
  clinics: LocalHospitalIcon,
  "clinic-admins": VerifiedUserIcon,
  users: PersonOutlinedIcon,
  doctors: MedicalServicesIcon,
  services: MedicalServicesIcon,
  schedules: CalendarMonthIcon,
  appointments: CalendarMonthIcon,
  "identity-verification": VerifiedUserIcon,
  reports: MedicalServicesIcon,
  "audit-logs": LockOutlinedIcon,
};

function IconTile({ icon: Icon, tone = tones["primary.main"], size = 42 }) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        display: "grid",
        placeItems: "center",
        borderRadius: "12px",
        bgcolor: tone.background,
        color: tone.color,
      }}
    >
      <Icon sx={{ fontSize: size <= 36 ? 19 : 23 }} />
    </Box>
  );
}

function SectionHeading({ title, description, action }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1.25,
        minWidth: 0,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            aria-hidden="true"
            sx={{
              width: 4,
              height: 20,
              flexShrink: 0,
              borderRadius: "4px",
              bgcolor: colors.accent,
            }}
          />
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: 17, sm: 19 },
              fontWeight: 750,
              color: colors.text,
              lineHeight: 1.35,
              letterSpacing: "-.02em",
            }}
          >
            {title}
          </Typography>
        </Box>
        {description && (
          <Typography sx={{ mt: 0.5, fontSize: 13, color: colors.muted }}>
            {description}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  );
}

function StatCard({ label, value, color = "primary.main" }) {
  const tone = tones[color] || tones["primary.main"];
  return (
    <Paper
      elevation={0}
      sx={{
        ...panelSx,
        p: { xs: 1.4, sm: 2 },
        display: "flex",
        flexDirection: "column",
        gap: 1.15,
        height: "100%",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.15,
        }}
      >
        <IconTile
          icon={statIcons[label] || MedicalServicesIcon}
          tone={tone}
          size={38}
        />
        <Typography
          sx={{
            fontSize: { xs: 25, sm: 30 },
            fontWeight: 750,
            color: colors.text,
            lineHeight: 1.1,
            overflowWrap: "anywhere",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value ?? "—"}
        </Typography>
      </Box>
      <Typography
        sx={{
          fontSize: { xs: 12.5, sm: 13.5 },
          fontWeight: 600,
          color: colors.label,
          lineHeight: 1.45,
          overflowWrap: "anywhere",
        }}
      >
        {label}
      </Typography>
    </Paper>
  );
}

function StatisticsSection({ title, description, items }) {
  return (
    <Stack spacing={1.5} component="section">
      <SectionHeading title={title} description={description} />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: { xs: 1.25, sm: 2 },
          "@container adminDashboard (max-width: 285px)": {
            gridTemplateColumns: "minmax(0, 1fr)",
          },
          "@container adminDashboard (min-width: 780px)": {
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          },
        }}
      >
        {items.map((item, index) => (
          <Box
            key={item.label}
            sx={{
              minWidth: 0,
              ...(items.length === 7 && index === 6
                ? {
                    gridColumn: "1 / -1",
                    "@container adminDashboard (min-width: 780px)": {
                      gridColumn: "span 2",
                    },
                  }
                : {}),
            }}
          >
            <StatCard
              label={item.label}
              value={item.value}
              color={item.color}
            />
          </Box>
        ))}
      </Box>
    </Stack>
  );
}

function StatusBadge({ status }) {
  const semantic = statusColors[status];
  const tone = tones[`${semantic}.main`] || {
    color: "#52636e",
    background: "#eaf0f3",
  };
  return (
    <Chip
      size="small"
      label={status.replace("_", " ")}
      sx={{
        bgcolor: tone.background,
        color: tone.color,
        fontWeight: 700,
        fontSize: 11.5,
        height: "auto",
        maxWidth: "100%",
        flexShrink: 0,
        "& .MuiChip-label": { py: 0.5, whiteSpace: "normal" },
      }}
    />
  );
}

function AppointmentCard({ appointment }) {
  const schedule = appointment.doctor_schedules;
  const assignment = schedule.doctor_clinics;
  return (
    <Box
      sx={{
        p: { xs: 1.4, sm: 1.75 },
        border: `1px solid ${colors.border}`,
        borderRadius: "12px",
        bgcolor: colors.field,
        minWidth: 0,
      }}
    >
      <Stack spacing={1.25}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            gap: 1.15,
            minWidth: 0,
          }}
        >
          <IconTile icon={PersonOutlinedIcon} size={36} />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: 0.75,
              }}
            >
              <Typography
                sx={{
                  flex: "1 1 120px",
                  minWidth: 0,
                  color: colors.text,
                  fontSize: 15,
                  fontWeight: 700,
                  overflowWrap: "anywhere",
                }}
              >
                {appointment.users.full_name}
              </Typography>
              <StatusBadge status={appointment.status} />
            </Box>
            <Typography
              sx={{
                mt: 0.5,
                fontSize: 13.5,
                fontWeight: 650,
                color: colors.dark,
                overflowWrap: "anywhere",
              }}
            >
              {assignment.doctors.users.full_name}
            </Typography>
            <Typography
              sx={{
                mt: 0.25,
                fontSize: 13,
                color: colors.label,
                overflowWrap: "anywhere",
              }}
            >
              {schedule.services.name}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 0.7, alignItems: "flex-start" }}>
          <LocationOnIcon
            sx={{ fontSize: 18, color: colors.muted, flexShrink: 0 }}
          />
          <Typography
            sx={{ fontSize: 13, color: colors.label, overflowWrap: "anywhere" }}
          >
            {assignment.clinics.name}
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            gap: 0.8,
            p: 1,
            bgcolor: colors.tint,
            color: colors.dark,
            borderRadius: "8px",
          }}
        >
          <CalendarMonthIcon sx={{ fontSize: 18, flexShrink: 0 }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 11.5, fontWeight: 600 }}>
              Appointment
            </Typography>
            <Typography
              sx={{ fontSize: 13, fontWeight: 700, overflowWrap: "anywhere" }}
            >
              {formatDate(schedule.start_time)}
            </Typography>
          </Box>
        </Box>
        <Typography
          sx={{ fontSize: 12, color: colors.muted, overflowWrap: "anywhere" }}
        >
          Booked: {formatDate(appointment.booked_at)}
        </Typography>
      </Stack>
    </Box>
  );
}

export default function SuperAdminDashboard() {
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve dashboard data
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/super-admin/overview/dashboard");

      setData(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to retrieve dashboard information.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = loading || error ? {} : data?.statistics || {};

  const networkStatistics = [
    {
      label: "Total Clinics",
      value: stats.total_clinics,
    },
    {
      label: "Active Clinics",
      value: stats.active_clinics,
      color: "success.main",
    },
    {
      label: "Registered Patients",
      value: stats.total_patients,
    },
    {
      label: "Registered Doctors",
      value: stats.total_doctors,
    },
    {
      label: "Clinic Administrators",
      value: stats.total_clinic_admins,
    },
    {
      label: "Receptionists",
      value: stats.total_receptionists,
    },
    {
      label: "Healthcare Services",
      value: stats.total_services,
    },
  ];

  const appointmentStatistics = [
    {
      label: "Total Appointment Records",
      value: stats.total_appointments,
    },
    {
      label: "Today's Appointments",
      value: stats.today_appointments,
    },
    {
      label: "Pending Appointments",
      value: stats.pending_appointments,
      color: "warning.main",
    },
    {
      label: "Completed Appointments",
      value: stats.completed_appointments,
      color: "success.main",
    },
  ];

  const quickActions = [
    {
      label: "Manage Clinics",
      path: "clinics",
    },
    {
      label: "Manage Clinic Administrators",
      path: "clinic-admins",
    },
    {
      label: "Manage Users",
      path: "users",
    },
    {
      label: "Manage Doctors",
      path: "doctors",
    },
    {
      label: "Manage Services",
      path: "services",
    },
    {
      label: "Manage Schedules",
      path: "schedules",
    },
    {
      label: "View Appointments",
      path: "appointments",
    },
    {
      label: "Review Identities",
      path: "identity-verification",
    },

    {
      label: "Reports and Analytics",
      path: "reports",
    },

    {
      label: "View Audit Logs",
      path: "audit-logs",
    },
  ];

  return (
    <Box
      sx={{
        minWidth: 0,
        containerType: "inline-size",
        containerName: "adminDashboard",
      }}
    >
      <Stack spacing={{ xs: 2.25, sm: 3 }}>
        <Paper
          elevation={0}
          sx={{
            position: "relative",
            overflow: "hidden",
            p: { xs: 2, sm: 3, lg: 3.5 },
            borderRadius: "18px",
            color: "#fff",
            background:
              "linear-gradient(120deg, #154c5d 0%, #237a8a 70%, #3d929f 100%)",
            boxShadow: "0 8px 22px rgba(35,122,138,.18)",
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              width: 230,
              height: 230,
              right: -80,
              top: -125,
              border: "28px solid rgba(255,255,255,.07)",
              borderRadius: "50%",
              pointerEvents: "none",
            }}
          />
          <Box
            sx={{
              position: "relative",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box sx={{ flex: "1 1 300px", minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: ".07em",
                  color: "#e3f1f3",
                  mb: 1,
                }}
              >
                EMedicare / Super Admin Portal
              </Typography>
              <Typography
                component="h1"
                sx={{
                  fontSize: { xs: 23, sm: 29, lg: 32 },
                  fontWeight: 750,
                  letterSpacing: "-.035em",
                  lineHeight: 1.25,
                  overflowWrap: "anywhere",
                }}
              >
                Welcome back, {user.full_name}
              </Typography>
              <Typography
                sx={{
                  mt: 0.8,
                  fontSize: { xs: 13, sm: 14 },
                  color: "#e7f4f5",
                  maxWidth: 520,
                }}
              >
                Monitor and manage the entire healthcare network from a central
                dashboard.
              </Typography>
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
                ml: "auto",
                maxWidth: "100%",
              }}
            >
              <Button
                component={Link}
                to="/super-admin/clinics"
                variant="contained"
                startIcon={<LocalHospitalIcon />}
                sx={{
                  minHeight: 42,
                  borderRadius: "10px",
                  bgcolor: "#fff",
                  color: colors.dark,
                  fontWeight: 700,
                  textTransform: "none",
                  boxShadow: "0 5px 16px rgba(15,49,58,.16)",
                  "&:hover": {
                    bgcolor: colors.tint,
                    boxShadow: "0 7px 18px rgba(15,49,58,.2)",
                  },
                }}
              >
                Manage Clinics
              </Button>
              <Button
                variant="outlined"
                onClick={loadData}
                disabled={loading}
                startIcon={<RefreshIcon />}
                aria-label="Refresh dashboard"
                sx={{
                  ...outlineSx,
                  minHeight: 42,
                  color: "#fff",
                  borderColor: "rgba(255,255,255,.55)",
                  "&:hover": {
                    bgcolor: "rgba(255,255,255,.12)",
                    borderColor: "#fff",
                  },
                  "&.Mui-disabled": {
                    color: "rgba(255,255,255,.55)",
                    borderColor: "rgba(255,255,255,.25)",
                  },
                }}
              >
                Refresh
              </Button>
            </Box>
          </Box>
        </Paper>

        {error && <Alert severity="error">{error}</Alert>}

        <StatisticsSection
          title="Healthcare Network Overview"
          description="Clinics, people and services across the network."
          items={networkStatistics}
        />
        <StatisticsSection
          title="Appointment Activity"
          description="Booking volume and appointment status."
          items={appointmentStatistics}
        />

        <Paper elevation={0} sx={panelSx} component="section">
          <Stack spacing={1.75}>
            <SectionHeading
              title="Administrative Attention"
              description="Requests that may require follow-up."
            />
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                gap: 1.5,
              }}
            >
              <Box
                sx={{
                  border: "1px solid #efdfbd",
                  bgcolor: "#fffbf3",
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: "12px",
                  minWidth: 0,
                }}
              >
                <Stack spacing={1.4}>
                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: 1.25 }}
                  >
                    <IconTile
                      icon={VerifiedUserIcon}
                      tone={tones["warning.main"]}
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: 13,
                          color: colors.label,
                          fontWeight: 600,
                        }}
                      >
                        Pending Identity Verifications
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 28,
                          fontWeight: 750,
                          color: tones["warning.main"].color,
                          lineHeight: 1.2,
                        }}
                      >
                        {stats.pending_verifications ?? "—"}
                      </Typography>
                    </Box>
                  </Box>
                  <Button
                    component={Link}
                    to="/super-admin/identity-verification"
                    variant="outlined"
                    sx={{
                      ...outlineSx,
                      alignSelf: "flex-start",
                      bgcolor: "#fff",
                    }}
                  >
                    Review Verification Requests
                  </Button>
                </Stack>
              </Box>
              <Box
                sx={{
                  border: `1px solid ${colors.border}`,
                  bgcolor: colors.field,
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: "12px",
                  minWidth: 0,
                }}
              >
                <Stack spacing={1.4}>
                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: 1.25 }}
                  >
                    <IconTile
                      icon={SupportAgentIcon}
                      tone={tones["warning.main"]}
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: 13,
                          color: colors.label,
                          fontWeight: 600,
                        }}
                      >
                        Unresolved Support Requests
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 28,
                          fontWeight: 750,
                          color: tones["warning.main"].color,
                          lineHeight: 1.2,
                        }}
                      >
                        {stats.open_support_requests ?? "—"}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography sx={{ fontSize: 13, color: colors.muted }}>
                    Managed by the respective clinic staff.
                  </Typography>
                </Stack>
              </Box>
            </Box>
          </Stack>
        </Paper>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: { xs: 2, sm: 2.5 },
            alignItems: "start",
            "@container adminDashboard (min-width: 940px)": {
              gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.2fr)",
            },
          }}
        >
          <Paper elevation={0} sx={panelSx} component="section">
            <Stack spacing={1.75}>
              <SectionHeading
                title="Quick Actions"
                description="Jump directly to a management area."
              />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(min(100%, 170px), 1fr))",
                  gap: 1,
                }}
              >
                {quickActions.map((action) => (
                  <Button
                    key={action.path}
                    component={Link}
                    to={`/super-admin/${action.path}`}
                    variant="outlined"
                    sx={{
                      ...outlineSx,
                      p: 1,
                      minWidth: 0,
                      minHeight: 62,
                      justifyContent: "flex-start",
                      textAlign: "left",
                      gap: 1,
                      lineHeight: 1.4,
                      color: colors.text,
                      borderColor: colors.border,
                      bgcolor: colors.field,
                      "&:hover": {
                        bgcolor: colors.tint,
                        borderColor: colors.accent,
                        color: colors.dark,
                      },
                    }}
                  >
                    <IconTile
                      icon={actionIcons[action.path] || MedicalServicesIcon}
                      size={32}
                    />
                    <Box
                      component="span"
                      sx={{
                        minWidth: 0,
                        fontSize: 13,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {action.label}
                    </Box>
                  </Button>
                ))}
              </Box>
            </Stack>
          </Paper>

          <Paper elevation={0} sx={panelSx} component="section">
            <Stack spacing={1.5}>
              <SectionHeading
                title="Recent Appointment Bookings"
                description="Latest bookings across the healthcare network."
              />
              {loading ? (
                <Box sx={{ p: 4, textAlign: "center" }}>
                  <CircularProgress size={30} sx={{ color: colors.accent }} />
                </Box>
              ) : (
                data &&
                !error && (
                  <>
                    {data.recentAppointments.length === 0 && (
                      <Stack
                        alignItems="center"
                        spacing={1}
                        sx={{
                          p: 3,
                          textAlign: "center",
                          bgcolor: colors.field,
                          border: `1px dashed ${colors.border}`,
                          borderRadius: "12px",
                        }}
                      >
                        <IconTile icon={CalendarMonthIcon} />
                        <Typography sx={{ color: colors.muted, fontSize: 14 }}>
                          No appointment records are available.
                        </Typography>
                      </Stack>
                    )}
                    {data.recentAppointments.map((appointment) => (
                      <AppointmentCard
                        key={appointment.id}
                        appointment={appointment}
                      />
                    ))}
                    <Button
                      component={Link}
                      to="/super-admin/appointments"
                      variant="outlined"
                      fullWidth
                      sx={outlineSx}
                    >
                      View All Appointments
                    </Button>
                  </>
                )
              )}
            </Stack>
          </Paper>
        </Box>
      </Stack>
    </Box>
  );
}
