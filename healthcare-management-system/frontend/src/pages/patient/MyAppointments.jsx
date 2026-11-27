import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import RefreshIcon from "@mui/icons-material/Refresh";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

import { Link } from "react-router-dom";

import api from "../../api/axios";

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
  borderColor: colors.border,
  borderRadius: "18px",
  bgcolor: "#fff",
  boxShadow: "0 5px 22px rgba(27, 42, 54, 0.045)",
};

const sharedSx = {
  color: colors.text,
  "& .MuiTypography-colorPrimary, & .MuiTypography-root.MuiTypography-colorPrimary":
    { color: colors.accent },
  "& .MuiDivider-root": { borderColor: colors.border },
  "& .MuiTextField-root": { minWidth: 0 },
  "& .MuiOutlinedInput-root": {
    bgcolor: colors.fieldBg,
    borderRadius: "10px",
    color: colors.text,
    fontSize: 14,
    transition: "box-shadow .15s ease, background-color .15s ease",
    "& fieldset": { borderColor: "#c3ccd3" },
    "&:hover fieldset": { borderColor: "#8fa1ad" },
    "&.Mui-focused": {
      bgcolor: "#fff",
      boxShadow: "0 0 0 4px rgba(35, 122, 138, 0.14)",
    },
    "&.Mui-focused fieldset": { borderColor: colors.accent, borderWidth: 1 },
    "& .MuiInputAdornment-root": { color: colors.muted },
    "& .MuiOutlinedInput-input::placeholder": {
      color: colors.muted,
      opacity: 1,
    },
    "& .MuiSelect-select": { minWidth: 0 },
  },
  "& .MuiInputLabel-root": { color: colors.label, fontWeight: 500 },
  "& .MuiInputLabel-root.Mui-focused": { color: colors.accent },
  "& .MuiCircularProgress-root": { color: colors.accent },
  "& .MuiButton-root": {
    textTransform: "none",
    fontWeight: 600,
    borderRadius: "10px",
    transition:
      "background-color .18s ease, border-color .18s ease, box-shadow .18s ease",
  },
  "& .MuiButton-containedPrimary": {
    minHeight: 44,
    bgcolor: colors.accent,
    color: "#fff",
    boxShadow: "0 6px 14px rgba(35, 122, 138, 0.23)",
    "&:hover": {
      bgcolor: colors.accentDark,
      boxShadow: "0 9px 20px rgba(35, 122, 138, 0.32)",
    },
    "&.Mui-disabled": {
      bgcolor: "#e5eaed",
      color: "#89949b",
      boxShadow: "none",
    },
  },
  "& .MuiButton-outlinedPrimary": {
    color: colors.accent,
    borderColor: "#c3ccd3",
    "&:hover": { bgcolor: colors.tint, borderColor: colors.accent },
    "&.Mui-disabled": { color: "#89949b", borderColor: colors.border },
  },
  "& .MuiButton-textPrimary": {
    color: colors.accent,
    "&:hover": { bgcolor: colors.tint },
  },
  "& .MuiChip-root": { fontWeight: 600, maxWidth: "100%" },
  "& .MuiChip-colorWarning": { bgcolor: "#fff0d8", color: "#925b0b" },
  "& .MuiChip-colorError": { bgcolor: "#fbe8e9", color: "#a5333e" },
  "& .MuiChip-colorPrimary": { bgcolor: colors.tint, color: colors.accentDark },
  "& .MuiChip-colorSuccess": { bgcolor: "#e4f3ea", color: "#28764d" },
  "& .MuiChip-colorDefault.MuiChip-filled": {
    bgcolor: "#edf1f3",
    color: colors.muted,
  },
};

const dialogSx = {
  ...sharedSx,
  "& .MuiDialog-paper": {
    borderRadius: "18px",
    m: { xs: 2, sm: 4 },
    width: { xs: "calc(100% - 32px)", sm: "calc(100% - 64px)" },
    boxShadow: "0 20px 60px rgba(27, 42, 54, 0.2)",
  },
  "& .MuiDialogTitle-root": {
    color: colors.text,
    fontWeight: 700,
    fontSize: { xs: 19, sm: 22 },
    px: { xs: 2, sm: 3 },
    py: 2.5,
    bgcolor: colors.fieldBg,
    overflowWrap: "anywhere",
  },
  "& .MuiDialogContent-root": {
    px: { xs: 2, sm: 3 },
    py: 2.5,
    borderColor: colors.border,
  },
  "& .MuiDialogActions-root": {
    p: { xs: 2, sm: 2.5 },
    flexWrap: "wrap",
    gap: 1,
  },
  "& .MuiDialogActions-root > :not(style) ~ :not(style)": { ml: 0 },
};

const outlineSx = {
  minHeight: 40,
  px: 2,
  whiteSpace: "nowrap",
  flexShrink: 0,
};

const actionRowSx = {
  display: "flex",
  flexWrap: "wrap",
  gap: 1,
  alignItems: "center",
  "& .MuiButton-root": { flex: { xs: "1 1 auto", sm: "0 0 auto" } },
};

const labelSx = {
  fontSize: 12.5,
  fontWeight: 600,
  color: colors.muted,
  mb: 0.5,
};

function IconTile({
  icon: Icon,
  color = colors.accent,
  background = colors.tint,
  size = 42,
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
      <Icon sx={{ fontSize: size > 40 ? 22 : 18 }} />
    </Box>
  );
}

function Detail({ label, icon: Icon, children, highlight = false }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.25,
        minWidth: 0,
        p: 1.5,
        borderRadius: "12px",
        bgcolor: highlight ? colors.tint : colors.fieldBg,
        border: `1px solid ${highlight ? "#d6e9ec" : colors.border}`,
      }}
    >
      {Icon && (
        <Icon
          sx={{ color: colors.accent, fontSize: 19, mt: 0.3, flexShrink: 0 }}
        />
      )}
      <Box sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
        <Typography sx={labelSx}>{label}</Typography>
        {children}
      </Box>
    </Box>
  );
}

const valueSx = {
  fontSize: 14,
  fontWeight: 600,
  color: colors.text,
  lineHeight: 1.5,
};
const secondarySx = {
  fontSize: 13,
  color: colors.muted,
  mt: 0.3,
  overflowWrap: "anywhere",
};

const endpoint = "/patient/appointments";

const statusColors = {
  PENDING: "warning",
  CONFIRMED: "success",
  COMPLETED: "primary",
  CANCELLED: "error",
  NO_SHOW: "default",
};

const statusLabels = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No Show",
};

function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatPrice(price) {
  if (price == null) return "Not specified";

  return `LKR ${Number(price).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Upcoming appointments can be modified
function isUpcoming(appointment) {
  return (
    ["PENDING", "CONFIRMED"].includes(appointment.status) &&
    new Date(appointment.doctor_schedules.start_time) > new Date()
  );
}

// Build a Google Calendar event.
function getGoogleCalendarUrl(appointment) {
  if (appointment.status !== "CONFIRMED" || !isUpcoming(appointment)) {
    return null;
  }

  const { start_time, end_time } = appointment.doctor_schedules;

  if (!start_time || !end_time) return null;

  const start = new Date(start_time);
  const end = new Date(end_time);

  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime()) ||
    end <= start
  ) {
    return null;
  }

  const formatCalendarDate = (date) =>
    date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "EMedicare Appointment",
    dates: `${formatCalendarDate(start)}/${formatCalendarDate(end)}`,
    ctz: "Asia/Colombo",
    details:
      "Sign in to EMedicare and visit My Appointments for appointment details. " +
      "If your appointment is rescheduled or cancelled, update this calendar event manually.",
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);

  const [tab, setTab] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Rescheduling state
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [formError, setFormError] = useState("");

  // Retrieve patient's appointments
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(endpoint);

      setAppointments(response.data.appointments);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to retrieve appointments.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Cancel an appointment
  async function handleCancel(appointment) {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await api.patch(`${endpoint}/${appointment.id}/cancel`);

      setSuccess(response.data.message);

      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel appointment.");
    } finally {
      setSaving(false);
    }
  }

  // Open rescheduling dialog
  async function handleOpenReschedule(appointment) {
    setSelectedAppointment(appointment);
    setSelectedSlot("");
    setSlots([]);
    setFormError("");
    setLoadingSlots(true);

    try {
      const response = await api.get(`${endpoint}/${appointment.id}/slots`);

      setSlots(response.data.slots);
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to retrieve available slots.",
      );
    } finally {
      setLoadingSlots(false);
    }
  }

  // Reschedule appointment
  async function handleReschedule(e) {
    e.preventDefault();

    setSaving(true);
    setFormError("");

    try {
      const response = await api.patch(
        `${endpoint}/${selectedAppointment.id}/reschedule`,
        {
          schedule_id: selectedSlot,
        },
      );

      setSuccess(response.data.message);
      setSelectedAppointment(null);

      await loadData();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to reschedule appointment.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Separate upcoming and previous appointments
  const upcomingAppointments = appointments.filter(isUpcoming);

  const previousAppointments = appointments
    .filter((appointment) => !isUpcoming(appointment))
    .sort(
      (a, b) =>
        new Date(b.doctor_schedules.start_time) -
        new Date(a.doctor_schedules.start_time),
    );

  const displayedAppointments =
    tab === 0 ? upcomingAppointments : previousAppointments;

  return (
    <Stack spacing={3} sx={{ ...sharedSx, minWidth: 0, width: "100%" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 11,
              letterSpacing: "0.13em",
              fontWeight: 700,
              color: colors.accent,
              mb: 0.5,
            }}
          >
            EMEDICARE / PATIENT PORTAL
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 26, sm: 30 },
              lineHeight: 1.2,
              fontWeight: 700,
              letterSpacing: "-0.025em",
            }}
          >
            My Appointments
          </Typography>
          <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
            View and manage your healthcare appointments.
          </Typography>
        </Box>
        <Box
          sx={{
            ...actionRowSx,
            ml: { sm: "auto" },
            width: { xs: "100%", sm: "auto" },
          }}
        >
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadData}
            disabled={loading || saving}
            sx={outlineSx}
          >
            Refresh
          </Button>
          <Button
            component={Link}
            to="/patient/doctors"
            variant="contained"
            startIcon={<CalendarMonthIcon />}
            sx={{ px: 2, minHeight: 44 }}
          >
            Book Appointment
          </Button>
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
          gap: 2,
        }}
      >
        {[
          {
            label: "Upcoming",
            value: upcomingAppointments.length,
            icon: CalendarMonthIcon,
            color: colors.accent,
            background: colors.tint,
          },
          {
            label: "Completed",
            value: appointments.filter((a) => a.status === "COMPLETED").length,
            icon: CheckCircleOutlineIcon,
            color: "#28764d",
            background: "#e4f3ea",
          },
          {
            label: "Cancelled",
            value: appointments.filter((a) => a.status === "CANCELLED").length,
            icon: CancelOutlinedIcon,
            color: "#a5333e",
            background: "#fbe8e9",
          },
        ].map((item) => (
          <Paper
            key={item.label}
            variant="outlined"
            sx={{ ...panelSx, p: { xs: 2, sm: 2.5 } }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <IconTile
                icon={item.icon}
                color={item.color}
                background={item.background}
              />
              <Typography
                sx={{
                  fontSize: 29,
                  fontWeight: 700,
                  lineHeight: 1,
                  color: colors.text,
                }}
              >
                {loading || error ? "—" : item.value}
              </Typography>
            </Box>
            <Typography
              sx={{
                mt: 1.25,
                fontSize: 13,
                fontWeight: 600,
                color: colors.label,
              }}
            >
              {item.label} Appointments
            </Typography>
          </Paper>
        ))}
      </Box>

      {error && (
        <Alert severity="error" sx={{ borderRadius: "12px" }}>
          {error}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ ...panelSx, p: { xs: 1, sm: 1.5 } }}>
        <Tabs
          value={tab}
          onChange={(e, value) => setTab(value)}
          variant="fullWidth"
          aria-label="Appointment history"
          sx={{
            minHeight: 44,
            "& .MuiTabs-indicator": { display: "none" },
            "& .MuiTabs-flexContainer, & .MuiTabs-list": { gap: 1 },
            "& .MuiTab-root": {
              minHeight: 44,
              minWidth: 0,
              borderRadius: "10px",
              fontSize: 14,
              fontWeight: 600,
              color: colors.muted,
              textTransform: "none",
              px: 1,
              transition: "background-color .18s ease, color .18s ease",
            },
            "& .MuiTab-root:hover": {
              bgcolor: colors.fieldBg,
              color: colors.accent,
            },
            "& .MuiTab-root.Mui-selected": {
              bgcolor: colors.tint,
              color: colors.accentDark,
            },
          }}
        >
          <Tab label={`Upcoming (${upcomingAppointments.length})`} />
          <Tab label={`Previous (${previousAppointments.length})`} />
        </Tabs>
      </Paper>

      {loading ? (
        <Paper
          variant="outlined"
          sx={{ ...panelSx, py: 6, textAlign: "center" }}
        >
          <CircularProgress size={32} />
          <Typography sx={{ ...secondarySx, mt: 1.5 }}>
            Loading appointments...
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {displayedAppointments.map((appointment) => {
            const schedule = appointment.doctor_schedules;
            const doctor = schedule.doctor_clinics.doctors;
            const clinic = schedule.doctor_clinics.clinics;
            const service = schedule.services;
            const calendarUrl = getGoogleCalendarUrl(appointment);

            return (
              <Paper key={appointment.id} variant="outlined" sx={panelSx}>
                <Stack spacing={2}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 2,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        minWidth: 0,
                        flex: "1 1 180px",
                      }}
                    >
                      <IconTile icon={PersonOutlineIcon} size={48} />
                      <Box sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
                        <Typography
                          component="h2"
                          sx={{
                            fontSize: 18,
                            fontWeight: 700,
                            lineHeight: 1.35,
                          }}
                        >
                          {doctor.users.full_name}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 13.5,
                            color: colors.accent,
                            fontWeight: 600,
                            mt: 0.4,
                          }}
                        >
                          {doctor.specializations.name}
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      size="small"
                      label={statusLabels[appointment.status]}
                      color={statusColors[appointment.status]}
                      sx={{ flexShrink: 0, ml: "auto", height: 28, px: 0.5 }}
                    />
                  </Box>

                  <Divider />

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(min(100%, 205px), 1fr))",
                      gap: 1.25,
                    }}
                  >
                    <Detail
                      label="Appointment Date"
                      icon={CalendarMonthIcon}
                      highlight
                    >
                      <Typography sx={{ ...valueSx, color: colors.accentDark }}>
                        {formatDate(schedule.start_time)}
                      </Typography>
                    </Detail>
                    <Detail
                      label="Healthcare Service"
                      icon={MedicalServicesIcon}
                    >
                      <Typography sx={valueSx}>{service.name}</Typography>
                    </Detail>
                    <Detail label="Clinic" icon={LocationOnIcon}>
                      <Typography sx={valueSx}>{clinic.name}</Typography>
                      <Typography sx={secondarySx}>{clinic.address}</Typography>
                    </Detail>
                    <Detail label="Consultation Fee">
                      <Typography sx={valueSx}>
                        {formatPrice(service.price)}
                      </Typography>
                      <Typography sx={secondarySx}>
                        {service.consultation_type === "ONLINE"
                          ? "Online Consultation"
                          : "In-Person Consultation"}
                      </Typography>
                    </Detail>
                  </Box>

                  {appointment.reason && (
                    <Box
                      sx={{
                        p: 1.5,
                        bgcolor: colors.fieldBg,
                        borderRadius: "10px",
                        borderLeft: `3px solid ${colors.border}`,
                        overflowWrap: "anywhere",
                      }}
                    >
                      <Typography sx={labelSx}>Appointment Reason</Typography>
                      <Typography sx={{ fontSize: 14, color: colors.label }}>
                        {appointment.reason}
                      </Typography>
                    </Box>
                  )}

                  {appointment.status === "PENDING" &&
                    isUpcoming(appointment) && (
                      <Alert
                        severity="info"
                        sx={{
                          bgcolor: "#eef6f7",
                          color: colors.accentDark,
                          borderRadius: "10px",
                          "& .MuiAlert-icon": { color: colors.accent },
                        }}
                      >
                        Awaiting confirmation from the clinic.
                      </Alert>
                    )}

                  {isUpcoming(appointment) && (
                    <>
                      <Divider />
                      <Box sx={{ ...actionRowSx, justifyContent: "flex-end" }}>
                        {calendarUrl && (
                          <Button
                            component="a"
                            href={calendarUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="outlined"
                            startIcon={<CalendarMonthIcon />}
                            disabled={saving || loadingSlots}
                            sx={{ ...outlineSx, whiteSpace: "normal" }}
                            aria-label="Add to Google Calendar (opens in a new tab)"
                          >
                            Add to Google Calendar
                          </Button>
                        )}
                        <Button
                          variant="outlined"
                          startIcon={<CalendarMonthIcon />}
                          onClick={() => handleOpenReschedule(appointment)}
                          disabled={saving || loadingSlots}
                          sx={outlineSx}
                        >
                          Reschedule
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          onClick={() => handleCancel(appointment)}
                          disabled={saving}
                          sx={{
                            ...outlineSx,
                            borderColor: "#e6bfc3",
                            "&:hover": {
                              bgcolor: "#fbe8e9",
                              borderColor: "#a5333e",
                            },
                          }}
                        >
                          Cancel Appointment
                        </Button>
                      </Box>
                      {calendarUrl && (
                        <Typography
                          variant="caption"
                          sx={{ color: colors.muted, textAlign: { xs: "left", sm: "right" } }}
                        >
                          Calendar events must be updated manually if you reschedule
                          or cancel.
                        </Typography>
                      )}
                    </>
                  )}
                </Stack>
              </Paper>
            );
          })}

          {!error && displayedAppointments.length === 0 && (
            <Paper
              variant="outlined"
              sx={{ ...panelSx, py: 5, textAlign: "center" }}
            >
              <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                <IconTile icon={CalendarMonthIcon} size={56} />
              </Box>
              <Typography component="h2" sx={{ fontSize: 18, fontWeight: 700 }}>
                {tab === 0
                  ? "No upcoming appointments"
                  : "No previous appointments"}
              </Typography>
              <Typography
                sx={{ ...secondarySx, mt: 0.75, mb: tab === 0 ? 2 : 0 }}
              >
                {tab === 0
                  ? "You do not have any upcoming appointments."
                  : "You do not have any previous appointments."}
              </Typography>
              {tab === 0 && (
                <Button
                  component={Link}
                  to="/patient/doctors"
                  variant="contained"
                  startIcon={<CalendarMonthIcon />}
                >
                  Book Appointment
                </Button>
              )}
            </Paper>
          )}
        </Stack>
      )}

      <Dialog
        open={Boolean(selectedAppointment)}
        onClose={() => {
          if (!saving && !loadingSlots) {
            setSelectedAppointment(null);
          }
        }}
        fullWidth
        maxWidth="sm"
        sx={dialogSx}
      >
        <Box component="form" onSubmit={handleReschedule}>
          <DialogTitle>Reschedule Appointment</DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2.5}>
              {formError && <Alert severity="error">{formError}</Alert>}

              <Typography sx={{ fontSize: 14, color: colors.muted }}>
                Select another available time slot for the same doctor, clinic
                and service.
              </Typography>

              {selectedAppointment && (
                <Detail
                  label="Current appointment"
                  icon={CalendarMonthIcon}
                  highlight
                >
                  <Typography sx={valueSx}>
                    {formatDate(
                      selectedAppointment.doctor_schedules.start_time,
                    )}
                  </Typography>
                </Detail>
              )}

              {loadingSlots ? (
                <CircularProgress size={30} sx={{ mx: "auto" }} />
              ) : (
                <>
                  {slots.length === 0 ? (
                    <Alert severity="warning">
                      No alternative appointment slots are currently available.
                    </Alert>
                  ) : (
                    <TextField
                      select
                      label="New Appointment Time"
                      value={selectedSlot}
                      onChange={(e) => setSelectedSlot(e.target.value)}
                      required
                      fullWidth
                    >
                      {slots.map((slot) => (
                        <MenuItem key={slot.id} value={slot.id}>
                          {formatDate(slot.start_time)}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                </>
              )}

              <Alert
                severity="info"
                sx={{
                  bgcolor: "#eef6f7",
                  color: colors.accentDark,
                  borderRadius: "10px",
                  "& .MuiAlert-icon": { color: colors.accent },
                }}
              >
                Your original appointment will be cancelled and replaced with a
                new pending appointment.
              </Alert>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              variant="outlined"
              onClick={() => setSelectedAppointment(null)}
              disabled={saving || loadingSlots}
            >
              Close
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving || loadingSlots || !selectedSlot}
            >
              {saving ? "Rescheduling..." : "Confirm Reschedule"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={4000}
        onClose={() => setSuccess("")}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity="success"
          variant="filled"
          sx={{ borderRadius: "12px" }}
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
