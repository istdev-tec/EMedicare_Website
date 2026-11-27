import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import LocationOnIcon from "@mui/icons-material/LocationOn";

import { Link } from "react-router-dom";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const colors = {
  text: "#1b2a36",
  label: "#3d5260",
  muted: "#637783",
  border: "#dce5e9",
  accent: "#237a8a",
  accentDark: "#1b6372",
  tint: "#e3f1f3",
  fieldBg: "#f9fbfc",
};

const panelSx = {
  p: { xs: 2, sm: 2.5, lg: 3 },
  minWidth: 0,
  border: `1px solid ${colors.border}`,
  borderRadius: "18px",
  bgcolor: "#fff",
  boxShadow: "0 5px 22px rgba(27, 42, 54, 0.045)",
};

const outlineButtonSx = {
  minHeight: 44,
  borderRadius: "10px",
  color: colors.accent,
  borderColor: "#c3ccd3",
  fontWeight: 600,
  fontSize: 13.5,
  textTransform: "none",
  transition:
    "background-color .18s ease, border-color .18s ease, box-shadow .18s ease",
  "&:hover": { bgcolor: colors.tint, borderColor: colors.accent },
};

const sectionTitleSx = {
  fontSize: 18,
  fontWeight: 700,
  color: colors.text,
  letterSpacing: "-0.02em",
  lineHeight: 1.35,
};

function SectionHeading({ title, description, action }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1.5,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            aria-hidden="true"
            sx={{
              width: 4,
              height: 19,
              borderRadius: "4px",
              bgcolor: colors.accent,
              flexShrink: 0,
            }}
          />
          <Typography component="h2" sx={sectionTitleSx}>
            {title}
          </Typography>
        </Box>
        {description && (
          <Typography sx={{ mt: 0.6, fontSize: 13, color: colors.muted }}>
            {description}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  );
}

function IconTile({
  icon: Icon,
  color = colors.accent,
  background = colors.tint,
  size = 44,
}) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        borderRadius: "12px",
        bgcolor: background,
        color,
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}
    >
      <Icon sx={{ fontSize: size === 44 ? 22 : 20 }} />
    </Box>
  );
}

function EmptyState({ icon: Icon, children }) {
  return (
    <Stack
      alignItems="center"
      spacing={1.25}
      sx={{
        p: { xs: 2, sm: 3 },
        textAlign: "center",
        bgcolor: colors.fieldBg,
        border: `1px dashed ${colors.border}`,
        borderRadius: "12px",
      }}
    >
      <IconTile icon={Icon} />
      <Typography sx={{ fontSize: 14, color: colors.muted }}>
        {children}
      </Typography>
    </Stack>
  );
}

function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
}

const badgeColors = {
  PENDING: { bgcolor: "#fff1d9", color: "#946317" },
  CONFIRMED: { bgcolor: "#e4f3ea", color: "#28764d" },
  COMPLETED: { bgcolor: colors.tint, color: colors.accentDark },
  CANCELLED: { bgcolor: "#fbeaec", color: "#b34d52" },
  NO_SHOW: { bgcolor: "#eaf0f3", color: "#52636e" },
  ACTIVE: { bgcolor: "#e4f3ea", color: "#28764d" },
  INACTIVE: { bgcolor: "#eaf0f3", color: "#52636e" },
};

const statusLabels = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No Show",
  ACTIVE: "Active",
  INACTIVE: "Inactive",
};

const cardGrid = (width) =>
  `repeat(auto-fit, minmax(min(100%, ${width}px), 1fr))`;
const detailCardSx = {
  minWidth: 0,
  p: { xs: 1.5, sm: 1.75 },
  border: `1px solid ${colors.border}`,
  borderRadius: "12px",
  bgcolor: colors.fieldBg,
};
const wrappingHeaderSx = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  flexWrap: "wrap",
  columnGap: 1.5,
  rowGap: 1,
  minWidth: 0,
};

function StatusBadge({ status }) {
  return (
    <Chip
      size="small"
      label={statusLabels[status] || status.replaceAll("_", " ")}
      sx={{
        ...(badgeColors[status] || badgeColors.INACTIVE),
        ml: "auto",
        flexShrink: 0,
        maxWidth: "100%",
        height: 26,
        fontSize: 11.5,
        fontWeight: 700,
      }}
    />
  );
}

function StatCard({ label, value, color, background, icon }) {
  return (
    <Paper elevation={0} sx={{ ...panelSx, p: { xs: 1.75, sm: 2.25 } }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.4, mb: 1.3 }}>
        <IconTile icon={icon} color={color} background={background} />
        <Typography
          sx={{
            fontSize: 30,
            lineHeight: 1.1,
            fontWeight: 700,
            color: colors.text,
            overflowWrap: "anywhere",
          }}
        >
          {value ?? "—"}
        </Typography>
      </Box>
      <Typography
        sx={{
          fontSize: 13,
          fontWeight: 600,
          color: colors.label,
          lineHeight: 1.45,
        }}
      >
        {label}
      </Typography>
    </Paper>
  );
}

function AppointmentList({
  title,
  description,
  appointments,
  emptyMessage,
  appointmentLink,
}) {
  return (
    <Paper elevation={0} sx={panelSx}>
      <Stack spacing={2}>
        <SectionHeading title={title} description={description} />
        <Divider sx={{ borderColor: colors.border }} />
        {appointments.length === 0 && (
          <EmptyState icon={CalendarMonthIcon}>{emptyMessage}</EmptyState>
        )}
        {appointments.map((appointment) => {
          const schedule = appointment.doctor_schedules;
          const clinic = schedule.doctor_clinics.clinics;
          return (
            <Box key={appointment.id} sx={detailCardSx}>
              <Stack spacing={1.4}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1.25,
                    minWidth: 0,
                  }}
                >
                  <IconTile icon={PersonOutlineIcon} size={40} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={wrappingHeaderSx}>
                      <Box sx={{ flex: "1 1 135px", minWidth: 0 }}>
                        <Typography
                          sx={{
                            fontSize: 15,
                            fontWeight: 700,
                            lineHeight: 1.45,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {appointment.users.full_name}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 13,
                            color: colors.accentDark,
                            fontWeight: 600,
                            mt: 0.4,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {schedule.services.name}
                        </Typography>
                      </Box>
                      <StatusBadge status={appointment.status} />
                    </Box>
                    <Box
                      sx={{
                        mt: 1,
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 0.6,
                      }}
                    >
                      <LocationOnIcon
                        sx={{
                          color: colors.muted,
                          fontSize: 17,
                          flexShrink: 0,
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: 13,
                          color: colors.label,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {clinic.name}
                      </Typography>
                    </Box>
                    <Typography
                      sx={{ mt: 0.6, fontSize: 12.5, color: colors.muted }}
                    >
                      {schedule.services.consultation_type === "ONLINE"
                        ? "Online Consultation"
                        : "In-Person Consultation"}
                    </Typography>
                  </Box>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    p: 1,
                    bgcolor: colors.tint,
                    color: colors.accentDark,
                    borderRadius: "8px",
                  }}
                >
                  <CalendarMonthIcon sx={{ fontSize: 18, flexShrink: 0 }} />
                  <Typography
                    sx={{
                      fontSize: 12.5,
                      fontWeight: 600,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {formatDate(schedule.start_time)}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          );
        })}
        <Button
          component={Link}
          to={appointmentLink}
          fullWidth
          variant="outlined"
          sx={outlineButtonSx}
        >
          View Appointments
        </Button>
      </Stack>
    </Paper>
  );
}

const quickActions = [
  {
    label: "My Appointments",
    description: "Review and manage patient appointments",
    to: "/doctor/appointments",
    icon: CalendarMonthIcon,
  },
  {
    label: "Manage Schedules",
    description: "Manage your availability and time slots",
    to: "/doctor/schedules",
    icon: MedicalServicesIcon,
  },
  {
    label: "Edit Profile",
    description: "Update your professional information",
    to: "/doctor/profile",
    icon: PersonOutlineIcon,
  },
];

export default function DoctorDashboard() {
  const { user } = useAuth();

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve dashboard information
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/doctor/dashboard");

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
      color: colors.accent,
      background: colors.tint,
      icon: CalendarMonthIcon,
    },
    {
      label: "Confirmed Today",
      value: data?.statistics.today_confirmed,
      color: "#28764d",
      background: "#e4f3ea",
      icon: CheckCircleOutlineIcon,
    },
    {
      label: "Upcoming Appointments",
      value: data?.statistics.upcoming_appointments,
      color: "#946317",
      background: "#fff1d9",
      icon: CalendarMonthIcon,
    },
    {
      label: "Completed Consultations",
      value: data?.statistics.completed_appointments,
      color: "#28764d",
      background: "#e4f3ea",
      icon: CheckCircleOutlineIcon,
    },
    {
      label: "Available Appointment Slots",
      value: data?.statistics.available_slots,
      color: colors.accent,
      background: colors.tint,
      icon: MedicalServicesIcon,
    },
    {
      label: "Active Clinic Assignments",
      value: data?.statistics.active_clinics,
      color: colors.accent,
      background: colors.tint,
      icon: LocalHospitalIcon,
    },
  ];

  return (
    <Stack
      spacing={{ xs: 2, sm: 2.5, lg: 3 }}
      sx={{
        width: "100%",
        minWidth: 0,
        maxWidth: 1500,
        mx: "auto",
        color: colors.text,
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) auto",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: colors.accent,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.13em",
              textTransform: "uppercase",
              mb: 0.5,
            }}
          >
            EMedicare / Doctor portal
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 25, sm: 30 },
              fontWeight: 700,
              letterSpacing: "-0.035em",
              lineHeight: 1.2,
            }}
          >
            Dashboard
          </Typography>
          <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.65 }}>
            An overview of your consultations and clinical activity.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon sx={{ fontSize: "18px !important" }} />}
          onClick={loadData}
          disabled={loading}
          sx={{
            ...outlineButtonSx,
            height: 40,
            minHeight: 40,
            minWidth: 0,
            px: { xs: 1.25, sm: 2 },
            py: 0,
            bgcolor: "#fff",
            justifySelf: "end",
            alignSelf: "center",
            whiteSpace: "nowrap",
            "& .MuiButton-startIcon": { mr: 0.75, ml: 0 },
          }}
        >
          Refresh
        </Button>
      </Box>

      <Paper
        elevation={0}
        sx={{
          position: "relative",
          isolation: "isolate",
          overflow: "hidden",
          borderRadius: "20px",
          p: { xs: 2.5, sm: 3.5, lg: 4 },
          color: "#fff",
          background:
            "radial-gradient(ellipse at 85% 0%, #378d99 0%, transparent 64%), linear-gradient(130deg, #237a8a 0%, #1b6372 56%, #154c5d 100%)",
          boxShadow: "0 10px 28px rgba(27, 99, 114, 0.18)",
          "&::before": {
            content: '""',
            position: "absolute",
            inset: 0,
            zIndex: -1,
            pointerEvents: "none",
            opacity: 0.2,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.16) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          },
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            right: { xs: -80, md: 20 },
            top: "50%",
            transform: "translateY(-50%)",
            width: 260,
            height: 260,
            opacity: 0.14,
            zIndex: -1,
            pointerEvents: "none",
          }}
        >
          <svg viewBox="0 0 260 260" width="100%" height="100%" fill="none">
            <circle cx="130" cy="130" r="120" stroke="white" />
            <circle
              cx="130"
              cy="130"
              r="97"
              stroke="white"
              strokeDasharray="4 7"
            />
            <circle cx="130" cy="130" r="76" stroke="white" />
            <path
              d="M30 130 H83 L100 105 L117 154 L140 83 L159 130 H230"
              stroke="white"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2.5,
          }}
        >
          <Box sx={{ flex: "1 1 340px", minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#d0f0f2",
                mb: 1,
              }}
            >
              Your clinical workspace
            </Typography>
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: 24, sm: 30, lg: 34 },
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1.2,
                overflowWrap: "anywhere",
              }}
            >
              Welcome back, {user.full_name}
            </Typography>
            {data?.specialization && (
              <Box
                sx={{
                  mt: 1,
                  display: "inline-flex",
                  maxWidth: "100%",
                  px: 1.25,
                  py: 0.5,
                  borderRadius: "8px",
                  bgcolor: "rgba(255,255,255,.13)",
                  border: "1px solid rgba(255,255,255,.2)",
                }}
              >
                <Typography
                  sx={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: "#e2f7f8",
                    overflowWrap: "anywhere",
                  }}
                >
                  {data.specialization}
                </Typography>
              </Box>
            )}
            <Typography
              sx={{
                fontSize: 14,
                color: "#e9f7f8",
                lineHeight: 1.65,
                mt: 1.25,
                maxWidth: 650,
              }}
            >
              Manage your consultations, appointments and availability across
              your assigned clinics.
            </Typography>
          </Box>
          <Button
            component={Link}
            to="/doctor/appointments"
            variant="contained"
            disableElevation
            startIcon={<CalendarMonthIcon />}
            sx={{
              ...outlineButtonSx,
              minHeight: 46,
              bgcolor: "#fff",
              color: colors.accentDark,
              px: 2.25,
              flexShrink: 0,
              maxWidth: "100%",
              width: { xs: "100%", sm: "auto" },
              "&:hover": {
                bgcolor: colors.tint,
                boxShadow: "0 6px 18px rgba(0,0,0,.13)",
              },
            }}
          >
            View Today's Appointments
          </Button>
        </Box>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      <Box sx={{ containerType: "inline-size" }}>
        <Typography component="h2" sx={{ ...sectionTitleSx, mb: 1.5 }}>
          Clinical Activity Overview
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: 1.5,
            "@container (min-width: 420px)": {
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            },
            "@container (min-width: 690px)": {
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            },
            "@container (min-width: 1440px)": {
              gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
            },
          }}
        >
          {statistics.map((item) => (
            <StatCard
              key={item.label}
              {...item}
              value={loading || error ? null : item.value}
            />
          ))}
        </Box>
      </Box>

      <Paper elevation={0} sx={panelSx}>
        <Stack spacing={2}>
          <SectionHeading
            title="Quick Actions"
            description="Access your everyday clinical tasks."
          />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: cardGrid(215),
              gap: 1.25,
            }}
          >
            {quickActions.map((action) => (
              <Button
                key={action.label}
                component={Link}
                to={action.to}
                variant="outlined"
                sx={{
                  ...outlineButtonSx,
                  minHeight: 76,
                  p: 1.5,
                  display: "flex",
                  gap: 1.25,
                  alignItems: "center",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  bgcolor: colors.fieldBg,
                  borderColor: colors.border,
                }}
              >
                <IconTile icon={action.icon} size={40} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    component="span"
                    sx={{
                      display: "block",
                      fontSize: 14,
                      fontWeight: 700,
                      color: colors.text,
                      lineHeight: 1.4,
                    }}
                  >
                    {action.label}
                  </Typography>
                  <Typography
                    component="span"
                    sx={{
                      display: "block",
                      fontSize: 12,
                      color: colors.muted,
                      lineHeight: 1.45,
                      mt: 0.35,
                    }}
                  >
                    {action.description}
                  </Typography>
                </Box>
              </Button>
            ))}
          </Box>
        </Stack>
      </Paper>

      {loading ? (
        <Stack alignItems="center" spacing={1.5} role="status" sx={{ py: 5 }}>
          <CircularProgress size={32} sx={{ color: colors.accent }} />
          <Typography sx={{ color: colors.muted, fontSize: 13 }}>
            Loading your dashboard...
          </Typography>
        </Stack>
      ) : (
        data &&
        !error && (
          <>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: cardGrid(350),
                gap: { xs: 2, sm: 2.5 },
                alignItems: "start",
              }}
            >
              <AppointmentList
                title="Today's Appointments"
                description="Consultations scheduled for today."
                appointments={data.todayAppointments}
                emptyMessage="You have no appointments scheduled for today."
                appointmentLink="/doctor/appointments"
              />
              <AppointmentList
                title="Upcoming Appointments"
                description="Prepare for your upcoming consultations."
                appointments={data.upcomingAppointments}
                emptyMessage="You have no upcoming appointments."
                appointmentLink="/doctor/appointments?view=upcoming"
              />
            </Box>

            <Paper elevation={0} sx={panelSx}>
              <Stack spacing={2}>
                <SectionHeading
                  title="My Clinic Assignments"
                  description="Review the clinics you are assigned to."
                />
                <Divider sx={{ borderColor: colors.border }} />
                {data.clinics.length === 0 && (
                  <EmptyState icon={LocalHospitalIcon}>
                    You have no clinic assignments.
                  </EmptyState>
                )}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: cardGrid(255),
                    gap: 1.5,
                  }}
                >
                  {data.clinics.map((assignment) => {
                    const active =
                      assignment.status === "ACTIVE" &&
                      assignment.clinics.status === "ACTIVE";
                    return (
                      <Box
                        key={assignment.id}
                        sx={{
                          ...detailCardSx,
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 1.25,
                        }}
                      >
                        <IconTile icon={LocalHospitalIcon} size={40} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Box sx={wrappingHeaderSx}>
                            <Typography
                              sx={{
                                flex: "1 1 110px",
                                minWidth: 0,
                                fontWeight: 700,
                                fontSize: 14.5,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {assignment.clinics.name}
                            </Typography>
                            <StatusBadge
                              status={active ? "ACTIVE" : "INACTIVE"}
                            />
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 0.5,
                              mt: 0.75,
                            }}
                          >
                            <LocationOnIcon
                              sx={{
                                fontSize: 16,
                                flexShrink: 0,
                                color: colors.muted,
                              }}
                            />
                            <Typography
                              sx={{
                                fontSize: 13,
                                color: colors.muted,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {assignment.clinics.city}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    component={Link}
                    to="/doctor/profile"
                    variant="outlined"
                    startIcon={<PersonOutlineIcon />}
                    sx={{
                      ...outlineButtonSx,
                      width: { xs: "100%", sm: "auto" },
                    }}
                  >
                    View Professional Profile
                  </Button>
                </Box>
              </Stack>
            </Paper>
          </>
        )
      )}
    </Stack>
  );
}
