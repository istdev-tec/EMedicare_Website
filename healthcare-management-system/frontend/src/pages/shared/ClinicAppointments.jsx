import { useCallback, useEffect, useId, useState } from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  InputAdornment,
  Menu,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";

import api from "../../api/axios";

const endpoint = "/clinic-appointments";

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

function getLocalDate(value) {
  const date = new Date(value);

  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function getDoctorName(schedule) {
  return schedule.doctor_clinics.doctors.users.full_name;
}

function getActions(appointment) {
  const now = new Date();

  const start = new Date(appointment.doctor_schedules.start_time);

  const end = new Date(appointment.doctor_schedules.end_time);

  const actions = [];

  if (appointment.status === "PENDING") {
    if (start > now) {
      actions.push({
        label: "Confirm",
        status: "CONFIRMED",
        color: "success",
      });
    }

    actions.push({
      label: "Cancel",
      status: "CANCELLED",
      color: "error",
    });
  }

  if (appointment.status === "CONFIRMED") {
    if (start > now) {
      actions.push({
        label: "Cancel",
        status: "CANCELLED",
        color: "error",
      });
    }

    if (start <= now) {
      actions.push({
        label: "Complete",
        status: "COMPLETED",
        color: "success",
      });
    }

    if (end <= now) {
      actions.push({
        label: "No Show",
        status: "NO_SHOW",
        color: "warning",
      });
    }
  }

  return actions;
}

const colors = {
  text: "#1b2a36",
  label: "#3d5260",
  muted: "#647885",
  border: "#d5e1e6",
  fieldBorder: "#c3ccd3",
  fieldBg: "#f9fbfc",
  accent: "#237a8a",
  accentDark: "#1b6372",
  tint: "#e3f1f3",
};

const cardSx = {
  borderColor: colors.border,
  borderRadius: "18px",
  boxShadow: "0 5px 18px rgba(27, 42, 54, 0.035)",
  minWidth: 0,
  bgcolor: "#fff",
};

const buttonBase = {
  borderRadius: "10px",
  textTransform: "none",
  fontWeight: 600,
  minHeight: 40,
  px: 2,
  lineHeight: 1.4,
  transition:
    "background-color .18s ease, border-color .18s ease, box-shadow .18s ease",
};

const primaryButtonSx = {
  ...buttonBase,
  bgcolor: colors.accent,
  color: "#fff",
  boxShadow: "0 7px 16px rgba(35, 122, 138, .24)",
  "&:hover": {
    bgcolor: colors.accentDark,
    boxShadow: "0 9px 20px rgba(35, 122, 138, .32)",
  },
  "&.Mui-disabled": { boxShadow: "none" },
};

const outlineButtonSx = {
  ...buttonBase,
  color: colors.accent,
  borderColor: colors.fieldBorder,
  "&:hover": { bgcolor: colors.tint, borderColor: colors.accent },
};

const fieldSx = {
  minWidth: 0,
  "& .MuiOutlinedInput-root": {
    bgcolor: colors.fieldBg,
    borderRadius: "10px",
    color: colors.text,
    fontSize: 15,
    minHeight: 46,
    transition: "box-shadow .18s ease, background-color .18s ease",
    "& fieldset": { borderColor: colors.fieldBorder },
    "&:hover fieldset": { borderColor: "#8fa1ad" },
    "&.Mui-focused": {
      bgcolor: "#fff",
      boxShadow: "0 0 0 4px rgba(35, 122, 138, .14)",
    },
    "&.Mui-focused fieldset": { borderColor: colors.accent, borderWidth: 1 },
    "&.Mui-disabled": { bgcolor: "#f0f3f5" },
  },
  "& .MuiFormHelperText-root": { mx: 0, color: colors.muted },
};

function Field({ label, children, slotProps, ...props }) {
  const id = useId();
  const labelId = `${id}-label`;
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        component="label"
        htmlFor={id}
        id={labelId}
        sx={{
          display: "block",
          mb: 0.75,
          fontSize: 13,
          fontWeight: 600,
          color: colors.label,
        }}
      >
        {label}
        {props.required && (
          <Box component="span" sx={{ color: colors.accent }}>
            {" "}
            *
          </Box>
        )}
      </Typography>
      <TextField
        id={id}
        size="small"
        fullWidth
        sx={fieldSx}
        {...props}
        slotProps={
          props.select
            ? { ...slotProps, select: { ...slotProps?.select, labelId } }
            : slotProps
        }
      >
        {children}
      </TextField>
    </Box>
  );
}

function SectionHeading({ title, description }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          sx={{
            width: 4,
            height: 19,
            borderRadius: "3px",
            bgcolor: colors.accent,
            flexShrink: 0,
          }}
        />
        <Typography
          component="h2"
          sx={{ fontSize: 17, fontWeight: 700, color: colors.text }}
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
  );
}

const badgeTones = {
  teal: { bg: colors.tint, fg: colors.accentDark },
  green: { bg: "#e1f2e9", fg: "#216b49" },
  amber: { bg: "#fff0d9", fg: "#865400" },
  red: { bg: "#fce8e9", fg: "#a83239" },
  neutral: { bg: "#edf1f4", fg: "#526674" },
};

function StatusBadge({ label, tone = "neutral" }) {
  const { bg, fg } = badgeTones[tone];
  return (
    <Chip
      size="small"
      label={label}
      sx={{
        height: 27,
        maxWidth: "100%",
        bgcolor: bg,
        color: fg,
        fontWeight: 600,
        fontSize: 12,
        borderRadius: "8px",
        "& .MuiChip-label": { px: 1 },
      }}
    />
  );
}

const statusTone = {
  warning: "amber",
  success: "green",
  primary: "teal",
  error: "red",
  default: "neutral",
};

function AppointmentBadge({ status }) {
  return (
    <StatusBadge
      label={statusLabels[status]}
      tone={statusTone[statusColors[status]] || "neutral"}
    />
  );
}

function PatientIdentity({ patient }) {
  return (
    <Box
      sx={{ display: "flex", alignItems: "flex-start", gap: 1.25, minWidth: 0 }}
    >
      <Avatar
        sx={{
          width: 42,
          height: 42,
          borderRadius: "12px",
          bgcolor: colors.tint,
          color: colors.accentDark,
          fontSize: 17,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        {(patient.full_name || "?").charAt(0).toUpperCase()}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{ fontSize: 15, fontWeight: 700, overflowWrap: "anywhere" }}
        >
          {patient.full_name}
        </Typography>
        <Typography
          sx={{ fontSize: 13, color: colors.muted, overflowWrap: "anywhere" }}
        >
          {patient.email}
        </Typography>
        <Typography
          sx={{ fontSize: 13, color: colors.muted, overflowWrap: "anywhere" }}
        >
          {patient.phone || "—"}
        </Typography>
      </Box>
    </Box>
  );
}

function ConsultationDetails({ schedule }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{ fontWeight: 600, fontSize: 14, overflowWrap: "anywhere" }}
      >
        {getDoctorName(schedule)}
      </Typography>
      <Typography sx={{ mt: 0.4, fontSize: 13, overflowWrap: "anywhere" }}>
        {schedule.services.name}
      </Typography>
      <Typography sx={{ mt: 0.25, fontSize: 12, color: colors.muted }}>
        {schedule.services.consultation_type === "ONLINE"
          ? "Online"
          : "In Person"}
      </Typography>
    </Box>
  );
}

function AppointmentTime({ schedule }) {
  return (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.75 }}>
      <CalendarMonthIcon
        sx={{ color: colors.accent, fontSize: 18, flexShrink: 0, mt: "2px" }}
      />
      <Typography
        sx={{ fontSize: 13, fontWeight: 600, overflowWrap: "anywhere" }}
      >
        {formatDate(schedule.start_time)}
      </Typography>
    </Box>
  );
}

function AppointmentActions({
  appointment,
  saving,
  onStatus,
  onReschedule,
  compact = false,
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const id = useId();
  const schedule = appointment.doctor_schedules;
  const actions = getActions(appointment);
  const canReschedule =
    ["PENDING", "CONFIRMED"].includes(appointment.status) &&
    new Date(schedule.start_time) > new Date();
  const hasActions = actions.length > 0 || canReschedule;
  const menuOpen = Boolean(anchorEl) && hasActions;

  const menuItemSx = {
    minHeight: 42,
    px: 1.5,
    borderRadius: "8px",
    fontSize: 14,
    fontWeight: 600,
    gap: 1.25,
    whiteSpace: "normal",
    "&:hover": { bgcolor: colors.fieldBg },
  };

  function closeMenu() {
    setAnchorEl(null);
  }

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        minWidth: 0,
      }}
    >
      {hasActions ? (
        <>
          <Button
            id={`${id}-button`}
            variant="outlined"
            size="small"
            aria-label={`Manage appointment for ${appointment.users.full_name}`}
            aria-haspopup="menu"
            aria-controls={menuOpen ? `${id}-menu` : undefined}
            aria-expanded={menuOpen ? true : undefined}
            disabled={saving}
            onClick={(event) => setAnchorEl(event.currentTarget)}
            endIcon={
              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  width: 7,
                  height: 7,
                  borderRight: "1.7px solid currentColor",
                  borderBottom: "1.7px solid currentColor",
                  transform: menuOpen
                    ? "translateY(2px) rotate(225deg)"
                    : "translateY(-2px) rotate(45deg)",
                }}
              />
            }
            sx={{
              ...outlineButtonSx,
              width: compact ? 124 : "100%",
              maxWidth: "100%",
              minWidth: 0,
              minHeight: compact ? 38 : 44,
              px: 1.5,
              fontSize: 13,
              letterSpacing: 0,
              bgcolor: "#fff",
              justifyContent: "space-between",
              "& .MuiButton-endIcon": { ml: 1, mr: 0, flexShrink: 0 },
              ...(menuOpen && {
                bgcolor: colors.tint,
                borderColor: colors.accent,
              }),
            }}
          >
            Manage
          </Button>
          <Menu
            id={`${id}-menu`}
            anchorEl={anchorEl}
            open={menuOpen}
            onClose={closeMenu}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            slotProps={{
              list: { "aria-labelledby": `${id}-button`, sx: { p: 0.75 } },
              paper: {
                elevation: 0,
                sx: {
                  mt: 0.75,
                  minWidth: 190,
                  maxWidth: "calc(100vw - 32px)",
                  borderRadius: "12px",
                  border: `1px solid ${colors.border}`,
                  boxShadow: "0 12px 32px rgba(27, 42, 54, .14)",
                },
              },
            }}
          >
            {actions.map((action) => {
              const tone = badgeTones[statusTone[action.color] || "neutral"];
              return (
                <MenuItem
                  key={action.status}
                  disabled={saving}
                  onClick={() => {
                    closeMenu();
                    onStatus(appointment, action);
                  }}
                  sx={{ ...menuItemSx, color: tone.fg }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      bgcolor: tone.fg,
                      flexShrink: 0,
                    }}
                  />
                  {action.label}
                </MenuItem>
              );
            })}
            {canReschedule && (
              <MenuItem
                disabled={saving}
                onClick={() => {
                  closeMenu();
                  onReschedule(appointment);
                }}
                sx={{ ...menuItemSx, color: colors.accentDark }}
              >
                <Box
                  aria-hidden="true"
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: colors.accent,
                    flexShrink: 0,
                  }}
                />
                Reschedule
              </MenuItem>
            )}
          </Menu>
        </>
      ) : (
        <Typography
          sx={{
            fontSize: 12,
            color: colors.muted,
            width: compact ? 124 : "100%",
            textAlign: "center",
            lineHeight: 1.5,
            py: 1,
          }}
        >
          No actions available
        </Typography>
      )}
    </Box>
  );
}

export default function ClinicAppointments() {
  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [mode, setMode] = useState(null);
  const [editingAppointment, setEditingAppointment] = useState(null);

  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [slotSearch, setSlotSearch] = useState("");

  const [loadingOptions, setLoadingOptions] = useState(false);
  const [formError, setFormError] = useState("");

  // Patient lookup
  const [clinicPatients, setClinicPatients] = useState([]);
  const [patientEmail, setPatientEmail] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [lookingUp, setLookingUp] = useState(false);

  const [reason, setReason] = useState("");

  // Retrieve appointments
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

  async function openDialog(appointment = null) {
    setMode(appointment ? "reschedule" : "book");
    setEditingAppointment(appointment);

    setSelectedPatient(null);
    setPatientEmail("");
    setReason("");

    setSelectedSlot("");
    setSlotSearch("");
    setSlots([]);
    setClinicPatients([]);

    setFormError("");
    setLoadingOptions(true);

    try {
      const slotsResponse = await api.get(`${endpoint}/slots`);

      let availableSlots = slotsResponse.data.slots;

      // Restrict rescheduling to same doctor and service
      if (appointment) {
        const current = appointment.doctor_schedules;

        availableSlots = availableSlots.filter(
          (slot) =>
            slot.doctor_clinic_id === current.doctor_clinic_id &&
            slot.service_id === current.service_id,
        );
      } else {
        const patientsResponse = await api.get("/clinic-patients");

        setClinicPatients(patientsResponse.data.patients);
      }

      setSlots(availableSlots);
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to retrieve booking options.",
      );
    } finally {
      setLoadingOptions(false);
    }
  }

  // Find patient by exact registered email
  async function handleLookup() {
    setLookingUp(true);
    setFormError("");
    setSelectedPatient(null);

    try {
      const email = patientEmail.trim().toLowerCase();

      if (!email) {
        setFormError("Enter the patient's email address.");
        return;
      }

      const localPatient = clinicPatients.find(
        (patient) => patient.email.toLowerCase() === email,
      );

      if (localPatient) {
        if (localPatient.account_status !== "ACTIVE") {
          setFormError("Patient account is inactive.");
          return;
        }

        setSelectedPatient(localPatient);
        return;
      }

      // Search verified patients in the healthcare network
      const response = await api.post("/clinic-patients/lookup", { email });

      setSelectedPatient(response.data.patient);
    } catch (err) {
      setFormError(err.response?.data?.message || "Unable to find patient.");
    } finally {
      setLookingUp(false);
    }
  }

  // Book or reschedule appointment
  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setFormError("");

    try {
      let response;

      if (mode === "reschedule") {
        response = await api.patch(
          `${endpoint}/${editingAppointment.id}/reschedule`,
          {
            schedule_id: selectedSlot,
          },
        );
      } else {
        response = await api.post(endpoint, {
          patient_id: selectedPatient.id,
          schedule_id: selectedSlot,
          reason,
        });
      }

      setSuccess(response.data.message);
      setMode(null);

      await loadData();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to save appointment.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Confirm, cancel, complete or mark as no-show
  async function handleStatus(appointment, action) {
    if (
      !window.confirm(
        `Are you sure you want to ${action.label.toLowerCase()} this appointment?`,
      )
    ) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await api.patch(`${endpoint}/${appointment.id}/status`, {
        status: action.status,
      });

      setSuccess(response.data.message);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update appointment status.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Search and filter appointments
  const filteredAppointments = appointments.filter((appointment) => {
    const schedule = appointment.doctor_schedules;

    const query = search.trim().toLowerCase();

    const matchesSearch = [
      appointment.users.full_name,
      appointment.users.email,
      getDoctorName(schedule),
      schedule.services.name,
    ].some((value) => (value || "").toLowerCase().includes(query));

    const matchesStatus =
      statusFilter === "ALL" || appointment.status === statusFilter;

    const matchesDate =
      !dateFilter || getLocalDate(schedule.start_time) === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Search available slots
  const filteredSlots = slots.filter((slot) => {
    const query = slotSearch.trim().toLowerCase();

    return [
      getDoctorName(slot),
      slot.services.name,
      formatDate(slot.start_time),
    ].some((value) => value.toLowerCase().includes(query));
  });

  const selectedSchedule = slots.find((slot) => slot.id === selectedSlot);

  const dialogBusy = saving || loadingOptions || lookingUp;

  const statistics = [
    {
      label: "Total Appointments",
      value: appointments.length,
      tone: "teal",
      icon: CalendarMonthIcon,
    },
    {
      label: "Pending",
      value: appointments.filter((a) => a.status === "PENDING").length,
      tone: "amber",
      icon: CalendarMonthIcon,
    },
    {
      label: "Confirmed",
      value: appointments.filter((a) => a.status === "CONFIRMED").length,
      tone: "green",
      icon: CheckCircleOutlinedIcon,
    },
    {
      label: "Completed",
      value: appointments.filter((a) => a.status === "COMPLETED").length,
      tone: "teal",
      icon: CheckCircleOutlinedIcon,
    },
  ];

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "clinicAppointments",
        minWidth: 0,
        width: "100%",
        color: colors.text,
      }}
    >
      <Stack spacing={{ xs: 2, sm: 2.5 }}>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box sx={{ flex: "1 1 260px", minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: ".09em",
                textTransform: "uppercase",
                color: colors.accent,
                mb: 0.5,
              }}
            >
              EMedicare / Clinic Appointments
            </Typography>
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: 25, sm: 30 },
                fontWeight: 700,
                letterSpacing: "-.025em",
                lineHeight: 1.2,
              }}
            >
              Appointment Management
            </Typography>
            <Typography sx={{ mt: 0.75, fontSize: 14, color: colors.muted }}>
              Manage appointments associated with your clinic.
            </Typography>
          </Box>
          <Button
            variant="contained"
            disableElevation
            startIcon={<AddIcon />}
            onClick={() => openDialog()}
            disabled={saving || loading}
            sx={{
              ...primaryButtonSx,
              minHeight: 44,
              width: "100%",
              "@container clinicAppointments (min-width: 620px)": {
                width: "auto",
              },
            }}
          >
            Book Appointment
          </Button>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: { xs: 1.25, sm: 2 },
            "@container clinicAppointments (min-width: 840px)": {
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            },
          }}
        >
          {statistics.map((item) => {
            const Icon = item.icon;
            const tone = badgeTones[item.tone];
            return (
              <Paper
                key={item.label}
                variant="outlined"
                sx={{ ...cardSx, p: { xs: 1.5, sm: 2 } }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    "@container clinicAppointments (max-width: 470px)": {
                      flexDirection: "column",
                      alignItems: "flex-start",
                      gap: 1,
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: 38, sm: 46 },
                      height: { xs: 38, sm: 46 },
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "12px",
                      bgcolor: tone.bg,
                      color: tone.fg,
                    }}
                  >
                    <Icon sx={{ fontSize: { xs: 22, sm: 26 } }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: 12.5,
                        fontWeight: 600,
                        lineHeight: 1.35,
                        color: colors.label,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {item.label}
                    </Typography>
                    <Typography
                      sx={{
                        mt: 0.5,
                        fontSize: { xs: 26, sm: 30 },
                        fontWeight: 700,
                        lineHeight: 1.1,
                      }}
                    >
                      {loading || error ? "—" : item.value}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            );
          })}
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        <Paper variant="outlined" sx={{ ...cardSx, overflow: "hidden" }}>
          <Box
            sx={{
              p: { xs: 1.75, sm: 2.5 },
              borderBottom: `1px solid ${colors.border}`,
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                mb: 2,
              }}
            >
              <SectionHeading
                title="Clinic Appointments"
                description="Find bookings and manage appointment status."
              />
              {!loading && !error && (
                <StatusBadge
                  label={`${filteredAppointments.length} ${filteredAppointments.length === 1 ? "appointment" : "appointments"} found`}
                  tone="teal"
                />
              )}
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                gap: 1.5,
                "@container clinicAppointments (min-width: 380px)": {
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                },
                "@container clinicAppointments (min-width: 780px)": {
                  gridTemplateColumns:
                    "minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1fr)",
                },
              }}
            >
              <Box
                sx={{
                  gridColumn: "1 / -1",
                  "@container clinicAppointments (min-width: 780px)": {
                    gridColumn: "auto",
                  },
                }}
              >
                <Field
                  label="Search appointments"
                  placeholder="Patient, doctor or service"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon
                            sx={{ color: colors.muted, fontSize: 20 }}
                          />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>
              <Field
                select
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                {Object.entries(statusLabels).map(([status, label]) => (
                  <MenuItem key={status} value={status}>
                    {label}
                  </MenuItem>
                ))}
              </Field>
              <Field
                label="Appointment Date"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </Box>
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                flexWrap: "wrap",
                gap: 1,
                mt: 1.5,
              }}
            >
              <Button
                size="small"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setDateFilter("");
                }}
                sx={{ ...buttonBase, color: colors.accent, px: 1.25 }}
              >
                Clear Filters
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={loadData}
                disabled={loading || saving}
                sx={{ ...outlineButtonSx, px: 1.5 }}
              >
                Refresh
              </Button>
            </Box>
          </Box>

          {loading ? (
            <Box sx={{ p: 5, textAlign: "center" }}>
              <CircularProgress sx={{ color: colors.accent }} />
            </Box>
          ) : filteredAppointments.length === 0 ? (
            <Box
              sx={{
                m: { xs: 1.5, sm: 2 },
                p: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 1.25,
                border: `1px dashed ${colors.border}`,
                borderRadius: "12px",
                bgcolor: colors.fieldBg,
              }}
            >
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "13px",
                  color: colors.accent,
                  bgcolor: colors.tint,
                }}
              >
                <CalendarMonthIcon />
              </Box>
              <Typography fontWeight={700}>
                {error
                  ? "Unable to display appointments."
                  : "No appointments found."}
              </Typography>
              {!error && (
                <Typography sx={{ fontSize: 13, color: colors.muted }}>
                  {search || statusFilter !== "ALL" || dateFilter
                    ? "Try a different search or filter."
                    : "Appointments booked at this clinic will appear here."}
                </Typography>
              )}
            </Box>
          ) : (
            <>
              <TableContainer
                sx={{
                  display: "none",
                  "@container clinicAppointments (min-width: 940px)": {
                    display: "block",
                  },
                }}
              >
                <Table
                  sx={{
                    tableLayout: "fixed",
                    "& .MuiTableCell-root": {
                      borderColor: "#e6ecef",
                      px: 2,
                      py: 2.25,
                      fontSize: 14,
                      verticalAlign: "middle",
                      overflowWrap: "anywhere",
                    },
                    "& .MuiTableCell-head": {
                      bgcolor: "#f1f6f7",
                      color: colors.label,
                      fontWeight: 700,
                      fontSize: 13,
                      py: 1.5,
                    },
                    "& .MuiTableRow-root:last-of-type .MuiTableCell-body": {
                      borderBottom: 0,
                    },
                    "& .MuiTableRow-root.MuiTableRow-hover:hover": {
                      bgcolor: "#f7fbfc",
                    },
                  }}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ width: "27%" }}>Patient</TableCell>
                      <TableCell sx={{ width: "24%" }}>Consultation</TableCell>
                      <TableCell sx={{ width: "19%" }}>
                        Appointment Time
                      </TableCell>
                      <TableCell sx={{ width: "13%" }}>Status</TableCell>
                      <TableCell align="right" sx={{ width: "17%" }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredAppointments.map((appointment) => (
                      <TableRow key={appointment.id} hover>
                        <TableCell>
                          <PatientIdentity patient={appointment.users} />
                        </TableCell>
                        <TableCell>
                          <ConsultationDetails
                            schedule={appointment.doctor_schedules}
                          />
                        </TableCell>
                        <TableCell>
                          <AppointmentTime
                            schedule={appointment.doctor_schedules}
                          />
                        </TableCell>
                        <TableCell>
                          <AppointmentBadge status={appointment.status} />
                        </TableCell>
                        <TableCell>
                          <AppointmentActions
                            compact
                            appointment={appointment}
                            saving={saving}
                            onStatus={handleStatus}
                            onReschedule={openDialog}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1fr)",
                  p: { xs: 1.5, sm: 2 },
                  gap: 1.5,
                  "@container clinicAppointments (min-width: 660px)": {
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  },
                  "@container clinicAppointments (min-width: 940px)": {
                    display: "none",
                  },
                }}
              >
                {filteredAppointments.map((appointment) => (
                  <Paper
                    key={appointment.id}
                    variant="outlined"
                    sx={{
                      ...cardSx,
                      borderRadius: "12px",
                      boxShadow: "none",
                      p: 1.75,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.5,
                    }}
                  >
                    <PatientIdentity patient={appointment.users} />
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 1,
                      }}
                    >
                      <AppointmentBadge status={appointment.status} />
                      <AppointmentTime
                        schedule={appointment.doctor_schedules}
                      />
                    </Box>
                    <Divider sx={{ borderColor: colors.border }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{ fontSize: 12, color: colors.muted, mb: 0.5 }}
                      >
                        Consultation
                      </Typography>
                      <ConsultationDetails
                        schedule={appointment.doctor_schedules}
                      />
                    </Box>
                    <Box
                      sx={{
                        mt: "auto",
                        pt: 1.25,
                        borderTop: `1px solid ${colors.border}`,
                      }}
                    >
                      <AppointmentActions
                        appointment={appointment}
                        saving={saving}
                        onStatus={handleStatus}
                        onReschedule={openDialog}
                      />
                    </Box>
                  </Paper>
                ))}
              </Box>
            </>
          )}
        </Paper>
      </Stack>

      <Dialog
        open={Boolean(mode)}
        onClose={() => {
          if (!dialogBusy) setMode(null);
        }}
        fullWidth
        maxWidth="sm"
        aria-labelledby="clinic-appointment-dialog-title"
        slotProps={{
          paper: {
            sx: {
              borderRadius: "18px",
              m: { xs: 1.5, sm: 3 },
              width: { xs: "calc(100% - 24px)", sm: "calc(100% - 48px)" },
              maxHeight: { xs: "calc(100% - 24px)", sm: "calc(100% - 48px)" },
            },
          },
        }}
      >
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            color: colors.text,
          }}
        >
          <DialogTitle
            component="div"
            id="clinic-appointment-dialog-title"
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2.25,
              borderBottom: `1px solid ${colors.border}`,
              background: "linear-gradient(120deg, #e3f1f3 0%, #f4f9fa 85%)",
            }}
          >
            <Typography
              sx={{
                fontSize: 11,
                color: colors.accent,
                fontWeight: 700,
                letterSpacing: ".09em",
                textTransform: "uppercase",
                mb: 0.5,
              }}
            >
              EMedicare / Clinic Appointments
            </Typography>
            <Typography
              component="h2"
              sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.25 }}
            >
              {mode === "reschedule"
                ? "Reschedule Appointment"
                : "Book Appointment"}
            </Typography>
            <Typography sx={{ mt: 0.75, fontSize: 13, color: colors.muted }}>
              {mode === "reschedule"
                ? "Select a replacement slot for the current appointment."
                : "Find the patient and select an available consultation slot."}
            </Typography>
          </DialogTitle>

          <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2.5 }}>
            <Stack spacing={2.5}>
              {formError && <Alert severity="error">{formError}</Alert>}

              {loadingOptions ? (
                <CircularProgress sx={{ mx: "auto" }} />
              ) : (
                <>
                  {mode === "book" && (
                    <>
                      <SectionHeading
                        title="Patient Information"
                        description="Find an existing patient using their registered email."
                      />

                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1}
                        alignItems={{ xs: "stretch", sm: "flex-end" }}
                        sx={{ "& > :first-of-type": { flex: 1, minWidth: 0 } }}
                      >
                        <Field
                          label="Patient Email"
                          type="email"
                          value={patientEmail}
                          onChange={(e) => {
                            setPatientEmail(e.target.value);
                            setSelectedPatient(null);
                            setFormError("");
                          }}
                          disabled={dialogBusy}
                          required
                          fullWidth
                        />

                        <Button
                          type="button"
                          variant="outlined"
                          onClick={handleLookup}
                          disabled={dialogBusy || !patientEmail}
                          sx={{
                            ...outlineButtonSx,
                            minHeight: 46,
                            flexShrink: 0,
                          }}
                        >
                          {lookingUp ? "Searching..." : "Find"}
                        </Button>
                      </Stack>

                      {selectedPatient && (
                        <Alert severity="success">
                          Patient: {selectedPatient.full_name}
                        </Alert>
                      )}
                    </>
                  )}

                  {mode === "reschedule" && editingAppointment && (
                    <Alert
                      severity="info"
                      sx={{
                        borderRadius: "10px",
                        bgcolor: colors.tint,
                        color: colors.accentDark,
                        "& .MuiAlert-icon": { color: colors.accent },
                      }}
                    >
                      Patient: {editingAppointment.users.full_name}
                      <br />
                      Current appointment:{" "}
                      {formatDate(
                        editingAppointment.doctor_schedules.start_time,
                      )}
                    </Alert>
                  )}

                  <Divider sx={{ borderColor: colors.border }} />
                  <SectionHeading
                    title="Appointment Schedule"
                    description="Search and select a suitable available slot."
                  />

                  <Field
                    label="Search available slots"
                    placeholder="Doctor, service or date"
                    value={slotSearch}
                    onChange={(e) => {
                      setSlotSearch(e.target.value);
                      setSelectedSlot("");
                    }}
                    disabled={dialogBusy}
                    fullWidth
                  />

                  {filteredSlots.length === 0 ? (
                    <Alert severity="warning">
                      No matching appointment slots available.
                    </Alert>
                  ) : (
                    <Field
                      select
                      label="Available Appointment Slot"
                      sx={{
                        ...fieldSx,
                        "& .MuiSelect-select": {
                          whiteSpace: "normal",
                          overflowWrap: "anywhere",
                        },
                      }}
                      value={selectedSlot}
                      onChange={(e) => setSelectedSlot(e.target.value)}
                      disabled={dialogBusy}
                      required
                      fullWidth
                    >
                      {filteredSlots.map((slot) => (
                        <MenuItem
                          key={slot.id}
                          value={slot.id}
                          sx={{
                            whiteSpace: "normal",
                            py: 1.25,
                            overflowWrap: "anywhere",
                          }}
                        >
                          <Box sx={{ whiteSpace: "normal" }}>
                            <Typography variant="body2">
                              {getDoctorName(slot)}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {slot.services.name}
                              {" — "}
                              {formatDate(slot.start_time)}
                            </Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </Field>
                  )}

                  {selectedSchedule && (
                    <Paper
                      variant="outlined"
                      sx={{
                        ...cardSx,
                        borderRadius: "12px",
                        bgcolor: colors.fieldBg,
                        boxShadow: "none",
                        p: 2,
                      }}
                    >
                      <Stack spacing={1}>
                        <Typography
                          sx={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: colors.accent,
                            letterSpacing: ".06em",
                            textTransform: "uppercase",
                          }}
                        >
                          Selected consultation
                        </Typography>
                        <Typography
                          fontWeight={600}
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {getDoctorName(selectedSchedule)}
                        </Typography>

                        <Typography variant="body2">
                          {selectedSchedule.services.name}
                        </Typography>

                        <Typography variant="body2">
                          {formatDate(selectedSchedule.start_time)}
                        </Typography>

                        <Typography variant="body2">
                          Consultation fee:{" "}
                          {selectedSchedule.services.price == null
                            ? "Not specified"
                            : `LKR ${Number(
                                selectedSchedule.services.price,
                              ).toLocaleString("en-LK", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}`}
                        </Typography>
                      </Stack>
                    </Paper>
                  )}

                  {mode === "book" && (
                    <Field
                      label="Appointment Reason"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      multiline
                      rows={3}
                      disabled={dialogBusy}
                      helperText="Optional"
                      slotProps={{
                        htmlInput: {
                          maxLength: 1000,
                        },
                      }}
                      fullWidth
                    />
                  )}

                  <Alert
                    severity="info"
                    sx={{
                      borderRadius: "10px",
                      bgcolor: colors.tint,
                      color: colors.accentDark,
                      "& .MuiAlert-icon": { color: colors.accent },
                    }}
                  >
                    {mode === "reschedule"
                      ? "The original appointment will be cancelled and replaced with a new pending appointment."
                      : "The appointment will initially have Pending status."}
                  </Alert>
                </>
              )}
            </Stack>
          </DialogContent>

          <DialogActions
            sx={{
              p: { xs: 2, sm: 2.5 },
              gap: 1,
              flexWrap: "wrap",
              borderTop: `1px solid ${colors.border}`,
              "& > :not(style) ~ :not(style)": { ml: 0 },
            }}
          >
            <Button
              variant="outlined"
              onClick={() => setMode(null)}
              disabled={dialogBusy}
              sx={{
                ...outlineButtonSx,
                minHeight: 44,
                flex: { xs: "1 1 95px", sm: "0 0 auto" },
              }}
            >
              Close
            </Button>

            <Button
              type="submit"
              variant="contained"
              disableElevation
              sx={{
                ...primaryButtonSx,
                minHeight: 44,
                flex: { xs: "1 1 150px", sm: "0 0 auto" },
              }}
              disabled={
                dialogBusy ||
                !selectedSlot ||
                (mode === "book" && !selectedPatient)
              }
            >
              {saving
                ? "Saving..."
                : mode === "reschedule"
                  ? "Confirm Reschedule"
                  : "Book Appointment"}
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
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}
