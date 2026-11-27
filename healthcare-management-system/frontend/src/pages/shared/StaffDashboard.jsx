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
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";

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
  "Today's Appointments": CalendarMonthIcon,
  "Pending Confirmations": CalendarMonthIcon,
  "Confirmed Today": CheckCircleOutlinedIcon,
  "Completed Today": CheckCircleOutlinedIcon,
  "Active Verified Doctors": MedicalServicesIcon,
  "Active Verified Receptionists": PersonOutlinedIcon,
  "Active Services": LocalHospitalIcon,
};

const actionIcons = {
  doctors: MedicalServicesIcon,
  receptionists: PersonOutlinedIcon,
  services: LocalHospitalIcon,
  schedules: CalendarMonthIcon,
  appointments: CalendarMonthIcon,
  patients: PersonOutlinedIcon,
  notifications: NotificationsOutlinedIcon,
  support: NotificationsOutlinedIcon,
  reports: MedicalServicesIcon,
};

const statsGridSx = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: { xs: 1.25, sm: 2 },
  "@container staffDashboard (max-width: 285px)": {
    gridTemplateColumns: "minmax(0, 1fr)",
  },
  "@container staffDashboard (min-width: 780px)": {
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  },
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

// Appointment list shared by both staff roles.
function AppointmentList({
  title,
  appointments,
  emptyMessage,
  appointmentLink,
}) {
  return (
    <Paper component="section" elevation={0} sx={panelSx}>
      <Stack spacing={1.75}>
        <SectionHeading
          title={title}
          action={
            <Chip
              size="small"
              label={appointments.length}
              sx={{
                bgcolor: colors.tint,
                color: colors.dark,
                fontWeight: 700,
              }}
            />
          }
        />
        {appointments.length === 0 && (
          <Stack
            spacing={1.25}
            alignItems="center"
            sx={{
              py: 3,
              px: 2,
              textAlign: "center",
              bgcolor: colors.field,
              border: `1px dashed ${colors.border}`,
              borderRadius: "12px",
            }}
          >
            <IconTile icon={CalendarMonthIcon} />
            <Typography variant="body2" color={colors.muted}>
              {emptyMessage}
            </Typography>
          </Stack>
        )}
        {appointments.map((appointment) => {
          const schedule = appointment.doctor_schedules;

          const overdue =
            appointment.status === "PENDING" &&
            new Date(schedule.start_time) <= new Date();

          return (
            <Box
              key={appointment.id}
              sx={{
                p: { xs: 1.4, sm: 1.75 },
                minWidth: 0,
                border: `1px solid ${colors.border}`,
                borderRadius: "12px",
                bgcolor: colors.field,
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
                  <Box sx={{ flex: 1, minWidth: 0 }}>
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
                          fontSize: 15,
                          fontWeight: 700,
                          color: colors.text,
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
                      {schedule.doctor_clinics.doctors.users.full_name}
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
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 0.8,
                    p: 1,
                    borderRadius: "8px",
                    bgcolor: colors.tint,
                    color: colors.dark,
                  }}
                >
                  <CalendarMonthIcon sx={{ fontSize: 19, flexShrink: 0 }} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 600 }}>
                      Appointment time
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: 700,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {formatDate(schedule.start_time)}
                    </Typography>
                  </Box>
                </Box>
                {overdue && (
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      color: tones["error.main"].color,
                      bgcolor: tones["error.main"].background,
                      px: 1,
                      py: 0.75,
                      borderRadius: "8px",
                      overflowWrap: "anywhere",
                    }}
                  >
                    Overdue pending appointment
                  </Typography>
                )}
              </Stack>
            </Box>
          );
        })}
        <Button
          component={Link}
          to={appointmentLink}
          variant="outlined"
          fullWidth
          sx={outlineSx}
        >
          Manage Appointments
        </Button>
      </Stack>
    </Paper>
  );
}

export default function StaffDashboard() {
  const { user } = useAuth();

  const isAdmin = user.role === "CLINIC_ADMIN";

  const basePath = isAdmin ? "/clinic-admin" : "/receptionist";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve dashboard information
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/clinic-overview/dashboard");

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

  const statistics = [
    {
      label: "Today's Appointments",
      value: data?.statistics.today_appointments,
      color: "primary.main",
    },
    {
      label: "Pending Confirmations",
      value: data?.statistics.pending_appointments,
      color: "warning.main",
    },
    {
      label: "Confirmed Today",
      value: data?.statistics.today_confirmed,
      color: "success.main",
    },
    {
      label: "Completed Today",
      value: data?.statistics.today_completed,
      color: "primary.main",
    },
  ];

  const quickActions = isAdmin
    ? [
        { label: "Manage Doctors", path: "doctors" },
        { label: "Manage Receptionists", path: "receptionists" },
        { label: "Manage Services", path: "services" },
        { label: "Manage Schedules", path: "schedules" },
        { label: "Manage Appointments", path: "appointments" },
        { label: "View Patients", path: "patients" },
        { label: "View Notifications", path: "notifications" },
        { label: "Support Requests", path: "support" },
        { label: "Reports and Analytics", path: "reports" },
      ]
    : [
        { label: "Manage Patients", path: "patients" },
        { label: "Manage Appointments", path: "appointments" },
        { label: "View Doctors", path: "doctors" },
        { label: "View Services", path: "services" },
      ];

  return (
    <Box
      sx={{
        minWidth: 0,
        containerType: "inline-size",
        containerName: "staffDashboard",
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
                EMedicare /{" "}
                {isAdmin ? "Clinic Admin Portal" : "Receptionist Portal"}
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
                {isAdmin
                  ? "Monitor and manage your clinic operations."
                  : "Manage patients and daily appointments."}
              </Typography>
              {data?.clinic && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 0.8,
                    mt: 1.5,
                  }}
                >
                  <LocalHospitalIcon
                    sx={{ fontSize: 18, color: "#e3f1f3", flexShrink: 0 }}
                  />
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#fff",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {data.clinic.name}
                    {data.clinic.city ? ` — ${data.clinic.city}` : ""}
                  </Typography>
                </Box>
              )}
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
                to={`${basePath}/appointments`}
                variant="contained"
                startIcon={<CalendarMonthIcon />}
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
                Manage Appointments
              </Button>
              <Button
                variant="outlined"
                onClick={loadData}
                disabled={loading}
                startIcon={<RefreshIcon />}
                aria-label="Refresh dashboard"
                sx={{
                  ...outlineSx,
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

        {data?.clinic.status === "INACTIVE" && (
          <Alert severity="warning">
            Your clinic is currently inactive. New appointment bookings are
            unavailable.
          </Alert>
        )}

        <Stack component="section" spacing={1.5}>
          <SectionHeading
            title="Appointment Overview"
            description="Daily activity and pending confirmations at your clinic."
          />
          <Box sx={statsGridSx}>
            {statistics.map((item) => (
              <StatCard
                key={item.label}
                label={item.label}
                color={item.color}
                value={loading || error ? null : item.value}
              />
            ))}
          </Box>
        </Stack>

        {isAdmin && data?.managementStatistics && !error && (
          <Stack component="section" spacing={1.5}>
            <SectionHeading
              title="Clinic Resources"
              description="Active staff and services available at your clinic."
            />
            <Box
              sx={{
                ...statsGridSx,
                "@container staffDashboard (min-width: 780px)": {
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                },
                "& > :last-child": {
                  gridColumn: "1 / -1",
                  "@container staffDashboard (min-width: 780px)": {
                    gridColumn: "auto",
                  },
                },
              }}
            >
              <StatCard
                label="Active Verified Doctors"
                value={data.managementStatistics.active_doctors}
                color="primary.main"
              />
              <StatCard
                label="Active Verified Receptionists"
                value={data.managementStatistics.active_receptionists}
                color="success.main"
              />
              <StatCard
                label="Active Services"
                value={data.managementStatistics.active_services}
                color="primary.main"
              />
            </Box>
          </Stack>
        )}
        <Paper component="section" elevation={0} sx={panelSx}>
          <Stack spacing={1.75}>
            <SectionHeading
              title="Quick Actions"
              description="Open the tools you need for your daily work."
            />
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 205px), 1fr))",
                gap: 1.25,
              }}
            >
              {quickActions.map((action) => (
                <Button
                  key={action.path}
                  component={Link}
                  to={`${basePath}/${action.path}`}
                  variant="outlined"
                  sx={{
                    ...outlineSx,
                    minWidth: 0,
                    minHeight: 58,
                    p: 1.2,
                    justifyContent: "flex-start",
                    textAlign: "left",
                    gap: 1.1,
                    color: colors.text,
                    borderColor: colors.border,
                    bgcolor: colors.field,
                    lineHeight: 1.4,
                  }}
                >
                  <IconTile
                    icon={actionIcons[action.path] || MedicalServicesIcon}
                    size={34}
                  />
                  <Box
                    component="span"
                    sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}
                  >
                    {action.label}
                  </Box>
                  <Box
                    component="span"
                    aria-hidden="true"
                    sx={{ color: colors.accent, fontSize: 19, flexShrink: 0 }}
                  >
                    ›
                  </Box>
                </Button>
              ))}
            </Box>
          </Stack>
        </Paper>

        {loading ? (
          <Paper elevation={0} sx={panelSx}>
            <Stack alignItems="center" spacing={1.5} sx={{ py: 4 }}>
              <CircularProgress sx={{ color: colors.accent }} />
              <Typography variant="body2" color={colors.muted}>
                Loading appointment activity...
              </Typography>
            </Stack>
          </Paper>
        ) : (
          data &&
          !error && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                "@container staffDashboard (min-width: 780px)": {
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                },
                gap: { xs: 2, sm: 3 },
                alignItems: "start",
              }}
            >
              <AppointmentList
                title="Today's Appointments"
                appointments={data.todayAppointments}
                emptyMessage="There are no appointments scheduled for today."
                appointmentLink={`${basePath}/appointments`}
              />
              <AppointmentList
                title="Awaiting Confirmation"
                appointments={data.pendingAppointments}
                emptyMessage="There are no pending appointments."
                appointmentLink={`${basePath}/appointments`}
              />
            </Box>
          )
        )}
      </Stack>
    </Box>
  );
}
