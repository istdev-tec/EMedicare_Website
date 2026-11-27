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
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";

import { Link } from "react-router-dom";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

// EMedicare visual tokens — kept local to this page.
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

const primaryButtonSx = {
  ...outlineButtonSx,
  minHeight: 48,
  bgcolor: colors.accent,
  color: "#fff",
  boxShadow: "0 8px 18px rgba(35, 122, 138, 0.28)",
  "&:hover": {
    bgcolor: colors.accentDark,
    boxShadow: "0 10px 22px rgba(35, 122, 138, 0.34)",
  },
  "&.Mui-disabled": { boxShadow: "none" },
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
    <Stack
      direction="row"
      alignItems="flex-start"
      justifyContent="space-between"
      useFlexGap
      flexWrap="wrap"
      gap={1.5}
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
    </Stack>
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

const preferenceLabels = {
  BOTH: "All Consultation Types",
  IN_PERSON: "In-Person Consultations",
  ONLINE: "Online Consultations",
};

function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function PatientDashboard() {
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve dashboard information
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/patient/dashboard");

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
      label: "Upcoming Appointments",
      value: data?.statistics.upcoming,
      color: colors.accent,
      background: colors.tint,
      icon: CalendarMonthIcon,
    },
    {
      label: "Completed Appointments",
      value: data?.statistics.completed,
      color: "#28764d",
      background: "#e4f3ea",
      icon: CheckCircleOutlineIcon,
    },
    {
      label: "Cancelled Appointments",
      value: data?.statistics.cancelled,
      color: "#b34d52",
      background: "#fbeaec",
      icon: CancelOutlinedIcon,
    },
    {
      label: "Unread Notifications",
      value: data?.statistics.unread_notifications,
      color: "#946317",
      background: "#fff1d9",
      icon: NotificationsOutlinedIcon,
    },
  ];

  const preference = data?.appointment_preferences || "BOTH";

  const doctorDirectoryLink =
    preference === "ONLINE" || preference === "IN_PERSON"
      ? `/patient/doctors?type=${preference}`
      : "/patient/doctors";

  const quickActions = [
    {
      label: "Find a Doctor",
      description: "Browse healthcare professionals",
      to: doctorDirectoryLink,
      icon: MedicalServicesIcon,
    },
    {
      label: "My Appointments",
      description: "Manage your bookings",
      to: "/patient/appointments",
      icon: CalendarMonthIcon,
    },
    {
      label: "Edit Profile",
      description: "Update your personal details",
      to: "/patient/profile",
      icon: PersonOutlineIcon,
    },
    {
      label: "Contact Clinic",
      description: "Get assistance from your clinic",
      to: "/patient/support",
      icon: SupportAgentIcon,
    },
    {
      label: "Verify Identity",
      description: "Manage your identity verification",
      to: "/patient/identity-verification",
      icon: VerifiedUserIcon,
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
          columnGap: 2,
          width: "100%",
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
            EMedicare / Patient portal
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
            An overview of your healthcare activity.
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
            alignSelf: "center",
            justifySelf: "end",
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
        <Stack
          direction={{ xs: "column", md: "row" }}
          alignItems={{ xs: "stretch", md: "center" }}
          justifyContent="space-between"
          spacing={2.5}
        >
          <Box sx={{ minWidth: 0 }}>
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
              Your healthcare, connected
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
            <Typography
              sx={{
                fontSize: { xs: 14, sm: 15 },
                mt: 1,
                lineHeight: 1.65,
                color: "#e5f5f6",
                maxWidth: 540,
              }}
            >
              Find healthcare professionals and manage your appointments in one
              place.
            </Typography>
          </Box>
          <Button
            component={Link}
            to={doctorDirectoryLink}
            variant="contained"
            disableElevation
            startIcon={<MedicalServicesIcon />}
            sx={{
              ...primaryButtonSx,
              bgcolor: "#fff",
              color: colors.accentDark,
              px: 2.5,
              flexShrink: 0,
              alignSelf: { xs: "stretch", sm: "flex-start", md: "center" },
              boxShadow: "0 6px 20px rgba(12,52,64,.18)",
              "&:hover": {
                bgcolor: "#e3f1f3",
                boxShadow: "0 9px 24px rgba(12,52,64,.26)",
              },
            }}
          >
            Book Appointment
          </Button>
        </Stack>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ borderRadius: "12px" }}>
          {error}
        </Alert>
      )}

      <Box>
        <Typography component="h2" sx={{ ...sectionTitleSx, mb: 1.5 }}>
          Your Activity Overview
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 185px), 1fr))",
            gap: { xs: 1.25, sm: 2 },
          }}
        >
          {statistics.map((item) => (
            <Paper
              key={item.label}
              elevation={0}
              sx={{
                ...panelSx,
                p: { xs: 1.75, sm: 2 },
                transition: "border-color .2s ease, box-shadow .2s ease",
                "&:hover": {
                  borderColor: "#b8d3d8",
                  boxShadow: "0 8px 24px rgba(27, 42, 54, .075)",
                },
              }}
            >
              <Stack spacing={1.5}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                >
                  <IconTile
                    icon={item.icon}
                    color={item.color}
                    background={item.background}
                  />
                  <Typography
                    sx={{
                      fontSize: { xs: 28, sm: 32 },
                      fontWeight: 700,
                      lineHeight: 1,
                      color: colors.text,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {loading || error ? "—" : (item.value ?? "—")}
                  </Typography>
                </Stack>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: colors.label,
                    lineHeight: 1.45,
                  }}
                >
                  {item.label}
                </Typography>
              </Stack>
            </Paper>
          ))}
        </Box>
      </Box>

      <Paper elevation={0} sx={panelSx}>
        <Stack spacing={2}>
          <SectionHeading
            title="Quick Actions"
            description="Everything you need, just one click away."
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
                key={action.label}
                component={Link}
                to={action.to}
                variant="outlined"
                sx={{
                  ...outlineButtonSx,
                  minHeight: 72,
                  p: 1.4,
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
                      fontSize: 13.5,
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
                      fontSize: 11.5,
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
          {data && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
                borderTop: `1px solid ${colors.border}`,
                pt: 1.75,
              }}
            >
              <Typography sx={{ fontSize: 13, color: colors.muted }}>
                Preferred consultation type:
              </Typography>
              <Chip
                size="small"
                label={preferenceLabels[preference] || "All Consultation Types"}
                sx={{
                  bgcolor: colors.tint,
                  color: colors.accentDark,
                  fontWeight: 600,
                  maxWidth: "100%",
                }}
              />
            </Box>
          )}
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
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 350px), 1fr))",
              gap: { xs: 2, sm: 2.5 },
              alignItems: "start",
            }}
          >
            <Paper elevation={0} sx={panelSx}>
              <Stack spacing={2}>
                <SectionHeading
                  title="Upcoming Appointments"
                  description="Your upcoming consultations and bookings."
                />
                <Divider sx={{ borderColor: colors.border }} />
                {data.upcomingAppointments.length === 0 && (
                  <EmptyState icon={CalendarMonthIcon}>
                    You have no upcoming appointments.
                  </EmptyState>
                )}
                {data.upcomingAppointments.map((appointment) => {
                  const schedule = appointment.doctor_schedules;
                  const doctor = schedule.doctor_clinics.doctors;
                  const confirmed = appointment.status === "CONFIRMED";

                  return (
                    <Box
                      key={appointment.id}
                      sx={{
                        p: { xs: 1.5, sm: 1.75 },
                        border: `1px solid ${colors.border}`,
                        borderRadius: "12px",
                        bgcolor: colors.fieldBg,
                        minWidth: 0,
                      }}
                    >
                      <Stack spacing={1.4}>
                        <Stack
                          direction="row"
                          alignItems="flex-start"
                          spacing={1.25}
                        >
                          <IconTile icon={PersonOutlineIcon} size={40} />
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "flex-start",
                                flexWrap: "wrap",
                                columnGap: 1.5,
                                rowGap: 0.75,
                                width: "100%",
                              }}
                            >
                              <Box sx={{ flex: "1 1 120px", minWidth: 0 }}>
                                <Typography
                                  sx={{
                                    fontWeight: 700,
                                    fontSize: 14.5,
                                    lineHeight: 1.5,
                                    overflowWrap: "anywhere",
                                  }}
                                >
                                  {doctor.users.full_name}
                                </Typography>
                                <Typography
                                  sx={{
                                    color: colors.accent,
                                    fontSize: 12.5,
                                    fontWeight: 600,
                                    mt: 0.35,
                                    overflowWrap: "anywhere",
                                  }}
                                >
                                  {doctor.specializations.name}
                                </Typography>
                              </Box>
                              <Chip
                                size="small"
                                label={appointment.status}
                                sx={{
                                  ml: "auto",
                                  flexShrink: 0,
                                  maxWidth: "100%",
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                  bgcolor: confirmed ? "#e4f3ea" : "#fff1d9",
                                  color: confirmed ? "#28764d" : "#946317",
                                }}
                              />
                            </Box>
                          </Box>
                        </Stack>
                        <Box sx={{ pl: { xs: 0, sm: "50px" }, minWidth: 0 }}>
                          <Typography
                            sx={{ fontSize: 13.5, overflowWrap: "anywhere" }}
                          >
                            {schedule.services.name}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: 12.5,
                              color: colors.muted,
                              mt: 0.35,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {schedule.doctor_clinics.clinics.name}
                          </Typography>
                        </Box>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          sx={{
                            p: 1,
                            bgcolor: colors.tint,
                            color: colors.accentDark,
                            borderRadius: "8px",
                          }}
                        >
                          <CalendarMonthIcon
                            sx={{ fontSize: 18, flexShrink: 0 }}
                          />
                          <Typography
                            sx={{
                              fontWeight: 600,
                              fontSize: 12.5,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {formatDate(schedule.start_time)}
                          </Typography>
                        </Stack>
                      </Stack>
                    </Box>
                  );
                })}
                <Button
                  component={Link}
                  to="/patient/appointments"
                  fullWidth
                  variant="outlined"
                  sx={outlineButtonSx}
                >
                  View All Appointments
                </Button>
              </Stack>
            </Paper>

            <Paper elevation={0} sx={panelSx}>
              <Stack spacing={2}>
                <SectionHeading
                  title="Recent Notifications"
                  description="Stay informed about your healthcare activity."
                  action={
                    <Chip
                      label={`${data.statistics.unread_notifications} Unread`}
                      size="small"
                      sx={{
                        bgcolor: colors.tint,
                        color: colors.accentDark,
                        fontWeight: 700,
                      }}
                    />
                  }
                />
                <Divider sx={{ borderColor: colors.border }} />
                {data.recentNotifications.length === 0 && (
                  <EmptyState icon={NotificationsOutlinedIcon}>
                    You have no notifications.
                  </EmptyState>
                )}
                <Stack spacing={1.25}>
                  {data.recentNotifications.map((notification) => (
                    <Box
                      key={notification.id}
                      sx={{
                        p: { xs: 1.5, sm: 1.75 },
                        border: `1px solid ${notification.is_read ? colors.border : "#c5dfe3"}`,
                        borderLeft: `3px solid ${notification.is_read ? colors.border : colors.accent}`,
                        bgcolor: notification.is_read
                          ? colors.fieldBg
                          : "#f0f8f9",
                        borderRadius: "12px",
                        minWidth: 0,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.25}
                        alignItems="flex-start"
                      >
                        <IconTile
                          icon={NotificationsOutlinedIcon}
                          size={36}
                          color={
                            notification.is_read ? colors.muted : colors.accent
                          }
                          background={
                            notification.is_read ? "#eaf0f3" : colors.tint
                          }
                        />
                        <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                          <Stack
                            direction="row"
                            alignItems="flex-start"
                            justifyContent="space-between"
                            useFlexGap
                            flexWrap="wrap"
                            gap={0.75}
                          >
                            <Typography
                              sx={{
                                fontWeight: 700,
                                fontSize: 14,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {notification.title}
                            </Typography>
                            {!notification.is_read && (
                              <Chip
                                label="New"
                                size="small"
                                sx={{
                                  bgcolor: colors.accent,
                                  color: "#fff",
                                  fontSize: 11,
                                  fontWeight: 600,
                                }}
                              />
                            )}
                          </Stack>
                          <Typography
                            sx={{
                              fontSize: 13,
                              color: colors.label,
                              lineHeight: 1.6,
                              overflowWrap: "anywhere",
                              whiteSpace: "pre-wrap",
                            }}
                          >
                            {notification.message}
                          </Typography>
                          <Typography
                            sx={{ fontSize: 11.5, color: colors.muted }}
                          >
                            {formatDate(notification.created_at)}
                          </Typography>
                        </Stack>
                      </Stack>
                    </Box>
                  ))}
                </Stack>
                <Button
                  component={Link}
                  to="/patient/notifications"
                  fullWidth
                  variant="outlined"
                  sx={outlineButtonSx}
                >
                  View All Notifications
                </Button>
              </Stack>
            </Paper>
          </Box>
        )
      )}
    </Stack>
  );
}
