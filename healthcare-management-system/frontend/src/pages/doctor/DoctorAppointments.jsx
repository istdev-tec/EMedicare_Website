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
  InputAdornment,
  Divider,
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

import api from "../../api/axios";
import { useSearchParams } from "react-router-dom";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import RefreshIcon from "@mui/icons-material/Refresh";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import SearchIcon from "@mui/icons-material/Search";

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
  "& .MuiButton-contained.MuiButton-colorPrimary, & .MuiButton-containedPrimary":
    {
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
  "& .MuiButton-outlined.MuiButton-colorPrimary, & .MuiButton-outlinedPrimary":
    {
      color: colors.accent,
      borderColor: "#c3ccd3",
      "&:hover": { bgcolor: colors.tint, borderColor: colors.accent },
      "&.Mui-disabled": { color: "#89949b", borderColor: colors.border },
    },
  "& .MuiButton-text.MuiButton-colorPrimary, & .MuiButton-textPrimary": {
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

const grid = (width) => `repeat(auto-fit, minmax(min(100%, ${width}px), 1fr))`;
const sectionTitleSx = {
  fontSize: 18,
  fontWeight: 700,
  color: colors.text,
  letterSpacing: "-0.02em",
  lineHeight: 1.35,
};
const compactButtonSx = {
  minHeight: 36,
  px: 1.5,
  whiteSpace: "nowrap",
  "@container doctorAppointments (max-width: 519px)": { minHeight: 44 },
};
const wrappingHeaderSx = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: 1.5,
  minWidth: 0,
};

const filterLabelSx = {
  display: "block",
  fontSize: 12.5,
  fontWeight: 600,
  color: colors.label,
  mb: 0.75,
};
const filterFieldSx = {
  minWidth: 0,
  "& .MuiOutlinedInput-root": { minHeight: 44 },
  "& .MuiSelect-select": { overflow: "hidden", textOverflow: "ellipsis" },
  "@container doctorAppointments (max-width: 519px)": {
    "& .MuiOutlinedInput-root": { minHeight: 44, fontSize: 14 },
    "& input, & .MuiSelect-select": { fontSize: 16, minWidth: 0 },
  },
};
const dateButtonSx = {
  ...compactButtonSx,
  minHeight: "36px !important",
  "@container doctorAppointments (max-width: 519px)": {
    minWidth: 0,
    minHeight: "44px !important",
    px: 0.25,
    fontSize: 12.5,
    border: "1px solid transparent !important",
    boxShadow: "none !important",
  },
};

function SectionHeading({ children, description }) {
  return (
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
          {children}
        </Typography>
      </Box>
      {description && (
        <Typography sx={{ mt: 0.6, fontSize: 13, color: colors.muted }}>
          {description}
        </Typography>
      )}
    </Box>
  );
}

function AppointmentActions({ appointment, saving, onView, onStatus }) {
  return (
    <Stack direction="row" useFlexGap flexWrap="wrap" spacing={0.75}>
      <Button
        size="small"
        variant="outlined"
        sx={compactButtonSx}
        disabled={saving}
        onClick={() => onView(appointment)}
      >
        Details
      </Button>
      {canComplete(appointment) && (
        <Button
          size="small"
          variant="outlined"
          color="success"
          sx={compactButtonSx}
          disabled={saving}
          onClick={() => onStatus(appointment, "COMPLETED")}
        >
          Complete
        </Button>
      )}
      {canMarkNoShow(appointment) && (
        <Button
          size="small"
          variant="outlined"
          color="warning"
          sx={compactButtonSx}
          disabled={saving}
          onClick={() => onStatus(appointment, "NO_SHOW")}
        >
          No Show
        </Button>
      )}
    </Stack>
  );
}

function StatusBadge({ status }) {
  return (
    <Chip
      size="small"
      label={statusLabels[status]}
      color={statusColors[status]}
      sx={{ flexShrink: 0, height: 27, fontSize: 12, ml: "auto" }}
    />
  );
}

const endpoint = "/doctor/appointments";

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

// Format date and time
function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
}

// Get date in YYYY-MM-DD format using Sri Lankan time
function getLocalDate(value) {
  const date = new Date(value);

  return new Date(date.getTime() + 330 * 60000).toISOString().slice(0, 10);
}

// Check whether consultation notes can be modified
function canEditNotes(appointment) {
  return (
    ["CONFIRMED", "COMPLETED"].includes(appointment.status) &&
    new Date(appointment.doctor_schedules.start_time) <= new Date()
  );
}

// Check whether appointment can be completed
function canComplete(appointment) {
  return (
    appointment.status === "CONFIRMED" &&
    new Date(appointment.doctor_schedules.start_time) <= new Date()
  );
}

// Check whether appointment can be marked as no-show
function canMarkNoShow(appointment) {
  return (
    appointment.status === "CONFIRMED" &&
    new Date(appointment.doctor_schedules.end_time) <= new Date()
  );
}

// Check whether appointment is upcoming
function isUpcoming(appointment) {
  return (
    ["PENDING", "CONFIRMED"].includes(appointment.status) &&
    new Date(appointment.doctor_schedules.start_time) > new Date()
  );
}

export default function DoctorAppointments() {
  const [searchParams] = useSearchParams();

  const showUpcoming = searchParams.get("view") === "upcoming";
  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [clinicFilter, setClinicFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState(
    showUpcoming ? "" : getLocalDate(new Date()),
  );

  const [upcomingOnly, setUpcomingOnly] = useState(showUpcoming);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Appointment details dialog
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  // Retrieve assigned appointments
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

  // Open appointment details
  function handleView(appointment) {
    setSelectedAppointment(appointment);

    setNotes(appointment.consultation_notes || "");

    setFormError("");
  }

  // Save consultation notes
  async function handleSaveNotes(e) {
    e.preventDefault();

    if (!selectedAppointment) return;

    setSaving(true);
    setFormError("");

    try {
      const response = await api.patch(
        `${endpoint}/${selectedAppointment.id}/notes`,
        {
          consultation_notes: notes,
        },
      );

      setSuccess(response.data.message);
      setSelectedAppointment(null);

      await loadData();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to save consultation notes.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Update appointment status
  async function handleStatus(appointment, status) {
    const message =
      status === "COMPLETED"
        ? "Mark this appointment as completed?"
        : "Mark this appointment as a no-show?";

    if (!window.confirm(message)) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await api.patch(`${endpoint}/${appointment.id}/status`, {
        status,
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

  // Extract unique clinics from appointments
  const clinics = [
    ...new Map(
      appointments.map((appointment) => {
        const clinic = appointment.doctor_schedules.doctor_clinics.clinics;

        return [clinic.id, clinic];
      }),
    ).values(),
  ].sort((a, b) => a.name.localeCompare(b.name));

  // Today's appointment statistics
  const today = getLocalDate(new Date());

  const todayAppointments = appointments.filter(
    (appointment) =>
      getLocalDate(appointment.doctor_schedules.start_time) === today,
  );

  // Search and filter appointments
  const filteredAppointments = appointments.filter((appointment) => {
    const schedule = appointment.doctor_schedules;
    const clinic = schedule.doctor_clinics.clinics;

    const query = search.trim().toLowerCase();

    const matchesSearch = [
      appointment.users.full_name,
      schedule.services.name,
      clinic.name,
    ].some((value) => (value || "").toLowerCase().includes(query));

    const matchesStatus =
      statusFilter === "ALL" || appointment.status === statusFilter;

    const matchesClinic = clinicFilter === "ALL" || clinic.id === clinicFilter;

    const matchesDate =
      !dateFilter || getLocalDate(schedule.start_time) === dateFilter;

    const matchesUpcoming = !upcomingOnly || isUpcoming(appointment);

    return (
      matchesSearch &&
      matchesStatus &&
      matchesClinic &&
      matchesDate &&
      matchesUpcoming
    );
  });

  function clearFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setClinicFilter("ALL");
    setDateFilter("");
    setUpcomingOnly(false);
  }

  const selectedSchedule = selectedAppointment?.doctor_schedules;

  const notesEditable =
    selectedAppointment && canEditNotes(selectedAppointment);

  return (
    <Stack
      spacing={3}
      sx={{
        ...sharedSx,
        minWidth: 0,
        containerType: "inline-size",
        containerName: "doctorAppointments",
        "@media (max-width: 599.98px)": {
          gap: 2,
          "& > :not(style) ~ :not(style)": { marginTop: 0 },
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          "@container doctorAppointments (max-width: 519px)": {
            alignItems: "flex-start",
            gap: 1,
          },
        }}
      >
        <Box
          sx={{
            minWidth: 0,
            flex: "1 1 270px",
            "@container doctorAppointments (max-width: 519px)": {
              flex: "1 1 0",
            },
          }}
        >
          <Typography
            sx={{
              fontSize: 11.5,
              color: colors.accent,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: ".12em",
              mb: 0.5,
            }}
          >
            EMedicare / Doctor Portal
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 26, sm: 32 },
              fontWeight: 700,
              letterSpacing: "-0.035em",
              lineHeight: 1.2,
            }}
          >
            My Appointments
          </Typography>
          <Typography sx={{ mt: 0.75, fontSize: 14, color: colors.muted }}>
            Manage consultations and patient appointments across your assigned
            clinics.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          aria-label="Refresh appointments"
          sx={{
            ...outlineSx,
            gap: 0.75,
            "@container doctorAppointments (max-width: 519px)": {
              minWidth: 42,
              width: 42,
              px: 0,
              height: 42,
            },
          }}
          onClick={loadData}
          disabled={loading || saving}
        >
          <RefreshIcon sx={{ fontSize: 19 }} />
          <Box
            component="span"
            sx={{
              "@container doctorAppointments (max-width: 519px)": {
                display: "none",
              },
            }}
          >
            Refresh
          </Box>
        </Button>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: grid(210),
          gap: 2,
          "@container doctorAppointments (max-width: 519px)": {
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 1.25,
          },
        }}
      >
        {[
          {
            label: "Today's Appointments",
            value: todayAppointments.length,
            icon: CalendarMonthIcon,
            color: colors.accent,
            background: colors.tint,
          },
          {
            label: "Confirmed Today",
            value: todayAppointments.filter((a) => a.status === "CONFIRMED")
              .length,
            icon: CheckCircleOutlineIcon,
            color: "#28764d",
            background: "#e4f3ea",
          },
          {
            label: "Completed Today",
            value: todayAppointments.filter((a) => a.status === "COMPLETED")
              .length,
            icon: MedicalServicesIcon,
            color: colors.accent,
            background: colors.tint,
          },
          {
            label: "Upcoming Appointments",
            value: appointments.filter(isUpcoming).length,
            icon: CalendarMonthIcon,
            color: "#925b0b",
            background: "#fff0d8",
          },
        ].map((item) => (
          <Paper
            key={item.label}
            variant="outlined"
            sx={{
              ...panelSx,
              p: { xs: 1.75, sm: 2.25 },
              "@container doctorAppointments (max-width: 519px)": {
                p: 1.5,
                borderRadius: "14px",
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.4,
                mb: 1.25,
                "@container doctorAppointments (max-width: 519px)": {
                  gap: 1,
                  mb: 0.75,
                  "& > :first-of-type": {
                    width: 34,
                    height: 34,
                    borderRadius: "10px",
                  },
                },
              }}
            >
              <IconTile
                icon={item.icon}
                color={item.color}
                background={item.background}
              />
              <Typography
                sx={{
                  fontSize: 30,
                  fontWeight: 700,
                  lineHeight: 1.1,
                  "@container doctorAppointments (max-width: 519px)": {
                    fontSize: 25,
                  },
                }}
              >
                {loading || error ? "—" : item.value}
              </Typography>
            </Box>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 600,
                color: colors.label,
                lineHeight: 1.4,
                overflowWrap: "anywhere",
                "@container doctorAppointments (max-width: 519px)": {
                  fontSize: 12,
                },
              }}
            >
              {item.label}
            </Typography>
          </Paper>
        ))}
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      <Paper
        variant="outlined"
        sx={{
          ...panelSx,
          "@container doctorAppointments (max-width: 519px)": {
            p: 1.75,
            borderRadius: "16px",
          },
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <SectionHeading description="Search patients or narrow your appointment list by clinic, status and date.">
              Search &amp; Filters
            </SectionHeading>
            <Button
              size="small"
              onClick={clearFilters}
              sx={{
                ...compactButtonSx,
                display: "none",
                "@container doctorAppointments (max-width: 519px)": {
                  display: "inline-flex",
                  flexShrink: 0,
                  px: 0.75,
                  minHeight: 32,
                },
              }}
            >
              Clear
            </Button>
          </Box>
          <Box sx={filterFieldSx}>
            <Typography
              component="label"
              htmlFor="appointment-search"
              sx={filterLabelSx}
            >
              Search appointments
            </Typography>
            <TextField
              id="appointment-search"
              placeholder="Patient, service or clinic"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              fullWidth
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: grid(200),
              gap: 2,
              "@container doctorAppointments (max-width: 519px)": {
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 1.25,
              },
            }}
          >
            <Box sx={filterFieldSx}>
              <Typography
                id="appointment-clinic-label"
                component="label"
                htmlFor="appointment-clinic"
                sx={filterLabelSx}
              >
                Clinic
              </Typography>
              <TextField
                id="appointment-clinic"
                select
                value={clinicFilter}
                onChange={(e) => setClinicFilter(e.target.value)}
                size="small"
                fullWidth
                slotProps={{ select: { labelId: "appointment-clinic-label" } }}
              >
                <MenuItem value="ALL">All Clinics</MenuItem>
                {clinics.map((clinic) => (
                  <MenuItem key={clinic.id} value={clinic.id}>
                    {clinic.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            <Box sx={filterFieldSx}>
              <Typography
                id="appointment-status-label"
                component="label"
                htmlFor="appointment-status"
                sx={filterLabelSx}
              >
                Status
              </Typography>
              <TextField
                id="appointment-status"
                select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                size="small"
                fullWidth
                slotProps={{ select: { labelId: "appointment-status-label" } }}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                {Object.entries(statusLabels).map(([status, label]) => (
                  <MenuItem key={status} value={status}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            <Box
              sx={{
                ...filterFieldSx,
                "@container doctorAppointments (max-width: 519px)": {
                  ...filterFieldSx[
                    "@container doctorAppointments (max-width: 519px)"
                  ],
                  gridColumn: "1 / -1",
                },
              }}
            >
              <Typography
                component="label"
                htmlFor="appointment-date"
                sx={filterLabelSx}
              >
                Appointment Date
              </Typography>
              <TextField
                id="appointment-date"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                size="small"
                fullWidth
              />
            </Box>
          </Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.5,
            }}
          >
            <Box
              role="group"
              aria-label="Quick date filters"
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1,
                "@container doctorAppointments (max-width: 519px)": {
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  width: "100%",
                  gap: 0.5,
                  bgcolor: colors.fieldBg,
                  border: `1px solid ${colors.border}`,
                  borderRadius: "12px",
                  p: 0.5,
                },
              }}
            >
              <Button
                variant={
                  !upcomingOnly && dateFilter === today
                    ? "contained"
                    : "outlined"
                }
                size="small"
                aria-pressed={!upcomingOnly && dateFilter === today}
                sx={dateButtonSx}
                onClick={() => {
                  setUpcomingOnly(false);
                  setDateFilter(today);
                }}
              >
                Today
              </Button>
              <Button
                variant={upcomingOnly ? "contained" : "outlined"}
                size="small"
                aria-pressed={upcomingOnly}
                sx={dateButtonSx}
                onClick={() => {
                  setDateFilter("");
                  setUpcomingOnly(true);
                }}
              >
                Upcoming
              </Button>
              <Button
                variant={
                  !upcomingOnly && !dateFilter ? "contained" : "outlined"
                }
                size="small"
                aria-pressed={!upcomingOnly && !dateFilter}
                sx={dateButtonSx}
                onClick={() => {
                  setUpcomingOnly(false);
                  setDateFilter("");
                }}
              >
                All Dates
              </Button>
            </Box>
            <Button
              size="small"
              onClick={clearFilters}
              sx={{
                ...compactButtonSx,
                "@container doctorAppointments (max-width: 519px)": {
                  display: "none",
                },
              }}
            >
              Clear Filters
            </Button>
          </Box>
        </Box>
      </Paper>

      <Paper variant="outlined" sx={{ ...panelSx, p: 0, overflow: "hidden" }}>
        <Box
          sx={{
            px: { xs: 2, sm: 2.5 },
            py: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.5,
          }}
        >
          <SectionHeading>Appointment List</SectionHeading>
          {!loading && !error && (
            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 600,
                color: colors.accentDark,
                bgcolor: colors.tint,
                borderRadius: "8px",
                px: 1.25,
                py: 0.75,
              }}
            >
              {filteredAppointments.length} appointment
              {filteredAppointments.length === 1 ? "" : "s"} found
            </Typography>
          )}
        </Box>
        <Divider />
        {loading ? (
          <Stack spacing={1.5} alignItems="center" sx={{ p: 5 }}>
            <CircularProgress size={32} />
            <Typography sx={secondarySx}>Loading appointments…</Typography>
          </Stack>
        ) : filteredAppointments.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.25,
              m: { xs: 1.5, sm: 2 },
              p: { xs: 2.5, sm: 3 },
              textAlign: "center",
              bgcolor: colors.fieldBg,
              border: `1px dashed ${colors.border}`,
              borderRadius: "12px",
            }}
          >
            <IconTile icon={CalendarMonthIcon} />
            <Typography sx={{ fontWeight: 700 }}>
              {error
                ? "Unable to display appointments."
                : "No appointments found"}
            </Typography>
            {!error && (
              <>
                <Typography sx={secondarySx}>
                  No appointments match your filters.
                </Typography>
                <Button
                  variant="outlined"
                  onClick={clearFilters}
                  sx={{
                    ...outlineSx,
                    alignSelf: "center",
                    width: "auto",
                    minHeight: 44,
                  }}
                >
                  Clear Filters
                </Button>
              </>
            )}
          </Box>
        ) : (
          <>
            <TableContainer
              sx={{
                display: "none",
                "@container doctorAppointments (min-width: 960px)": {
                  display: "block",
                },
              }}
            >
              <Table
                aria-label="Doctor appointments"
                sx={{
                  tableLayout: "fixed",
                  width: "100%",
                  "& .MuiTableCell-root": {
                    borderColor: colors.border,
                    px: 1.5,
                    py: 1.75,
                    verticalAlign: "top",
                    overflowWrap: "anywhere",
                    color: colors.text,
                  },
                  "& .MuiTableCell-head": {
                    bgcolor: colors.fieldBg,
                    fontSize: 12,
                    fontWeight: 700,
                    color: colors.label,
                    py: 1.5,
                  },
                  "& .MuiTableRow-hover:hover": { bgcolor: "#f5fafb" },
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: "19%" }}>Patient</TableCell>
                    <TableCell sx={{ width: "16%" }}>Clinic</TableCell>
                    <TableCell sx={{ width: "17%" }}>Service</TableCell>
                    <TableCell sx={{ width: "17%" }}>
                      Appointment Time
                    </TableCell>
                    <TableCell sx={{ width: "12%" }}>Status</TableCell>
                    <TableCell sx={{ width: "19%" }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredAppointments.map((appointment) => {
                    const schedule = appointment.doctor_schedules;
                    const clinic = schedule.doctor_clinics.clinics;
                    return (
                      <TableRow key={appointment.id} hover>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 1,
                              minWidth: 0,
                            }}
                          >
                            <IconTile icon={PersonOutlineIcon} size={32} />
                            <Typography
                              sx={{
                                ...valueSx,
                                minWidth: 0,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {appointment.users.full_name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography sx={valueSx}>{clinic.name}</Typography>
                          <Typography sx={secondarySx}>
                            {clinic.city}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography sx={valueSx}>
                            {schedule.services.name}
                          </Typography>
                          <Typography sx={secondarySx}>
                            {schedule.services.consultation_type === "ONLINE"
                              ? "Online Consultation"
                              : "In-Person Consultation"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            sx={{ ...valueSx, color: colors.accentDark }}
                          >
                            {formatDate(schedule.start_time)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={appointment.status} />
                        </TableCell>
                        <TableCell>
                          <AppointmentActions
                            appointment={appointment}
                            saving={saving}
                            onView={handleView}
                            onStatus={handleStatus}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: grid(310),
                gap: 2,
                p: { xs: 1.5, sm: 2 },
                "@container doctorAppointments (max-width: 519px)": {
                  gridTemplateColumns: "minmax(0, 1fr)",
                  gap: 1.25,
                  p: 1.25,
                },
                "@container doctorAppointments (min-width: 960px)": {
                  display: "none",
                },
              }}
            >
              {filteredAppointments.map((appointment) => {
                const schedule = appointment.doctor_schedules;
                const clinic = schedule.doctor_clinics.clinics;
                return (
                  <Paper
                    key={appointment.id}
                    variant="outlined"
                    sx={{
                      ...panelSx,
                      p: 2,
                      boxShadow: "none",
                      "@container doctorAppointments (max-width: 519px)": {
                        p: 1.5,
                        borderRadius: "12px",
                      },
                    }}
                  >
                    <Stack spacing={1.75} sx={{ height: "100%" }}>
                      <Box sx={wrappingHeaderSx}>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            flex: "1 1 150px",
                            minWidth: 0,
                          }}
                        >
                          <IconTile icon={PersonOutlineIcon} size={36} />
                          <Typography
                            sx={{
                              ...valueSx,
                              overflowWrap: "anywhere",
                              minWidth: 0,
                            }}
                          >
                            {appointment.users.full_name}
                          </Typography>
                        </Box>
                        <StatusBadge status={appointment.status} />
                      </Box>
                      <Detail
                        label="Appointment Time"
                        icon={CalendarMonthIcon}
                        highlight
                      >
                        <Typography sx={valueSx}>
                          {formatDate(schedule.start_time)}
                        </Typography>
                      </Detail>
                      <Detail label="Clinic" icon={LocationOnIcon}>
                        <Typography sx={valueSx}>{clinic.name}</Typography>
                        <Typography sx={secondarySx}>{clinic.city}</Typography>
                      </Detail>
                      <Detail
                        label="Healthcare Service"
                        icon={MedicalServicesIcon}
                      >
                        <Typography sx={valueSx}>
                          {schedule.services.name}
                        </Typography>
                        <Typography sx={secondarySx}>
                          {schedule.services.consultation_type === "ONLINE"
                            ? "Online Consultation"
                            : "In-Person Consultation"}
                        </Typography>
                      </Detail>
                      <Box sx={{ flexGrow: 1 }} />
                      <Divider />
                      <AppointmentActions
                        appointment={appointment}
                        saving={saving}
                        onView={handleView}
                        onStatus={handleStatus}
                      />
                    </Stack>
                  </Paper>
                );
              })}
            </Box>
          </>
        )}
      </Paper>

      <Dialog
        open={Boolean(selectedAppointment)}
        onClose={() => {
          if (!saving) setSelectedAppointment(null);
        }}
        fullWidth
        maxWidth="md"
        sx={dialogSx}
      >
        {selectedAppointment && (
          <Box component="form" onSubmit={handleSaveNotes}>
            <DialogTitle>
              Appointment Details
              <Typography
                component="span"
                sx={{ ...secondarySx, display: "block", fontWeight: 400 }}
              >
                Patient information and consultation notes
              </Typography>
            </DialogTitle>

            <DialogContent dividers>
              <Stack spacing={3}>
                {formError && <Alert severity="error">{formError}</Alert>}

                <Box
                  sx={{
                    ...wrappingHeaderSx,
                    p: 2,
                    borderRadius: "12px",
                    bgcolor: colors.fieldBg,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      flex: "1 1 190px",
                      minWidth: 0,
                    }}
                  >
                    <IconTile icon={PersonOutlineIcon} size={48} />
                    <Box sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
                      <Typography sx={{ fontSize: 18, fontWeight: 700 }}>
                        {selectedAppointment.users.full_name}
                      </Typography>
                      {selectedAppointment.users.phone && (
                        <Typography sx={secondarySx}>
                          Phone: {selectedAppointment.users.phone}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                  <StatusBadge status={selectedAppointment.status} />
                </Box>
                <SectionHeading>Consultation Information</SectionHeading>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: grid(240),
                    gap: 1.5,
                  }}
                >
                  <Detail label="Clinic" icon={LocationOnIcon}>
                    <Typography sx={valueSx}>
                      {selectedSchedule.doctor_clinics.clinics.name}
                    </Typography>
                  </Detail>
                  <Detail label="Healthcare Service" icon={MedicalServicesIcon}>
                    <Typography sx={valueSx}>
                      {selectedSchedule.services.name}
                    </Typography>
                  </Detail>
                  <Detail label="Start Time" icon={CalendarMonthIcon} highlight>
                    <Typography sx={valueSx}>
                      {formatDate(selectedSchedule.start_time)}
                    </Typography>
                  </Detail>
                  <Detail label="End Time" icon={CalendarMonthIcon}>
                    <Typography sx={valueSx}>
                      {formatDate(selectedSchedule.end_time)}
                    </Typography>
                  </Detail>
                  <Detail label="Consultation Type" icon={MedicalServicesIcon}>
                    <Typography sx={valueSx}>
                      {selectedSchedule.services.consultation_type === "ONLINE"
                        ? "Online Consultation"
                        : "In-Person Consultation"}
                    </Typography>
                  </Detail>
                </Box>
                <Divider />

                <Box>
                  <Typography
                    variant="subtitle1"
                    fontWeight={700}
                    gutterBottom
                    sx={{ color: colors.text }}
                  >
                    Reason for Appointment
                  </Typography>

                  {["CONFIRMED", "COMPLETED"].includes(
                    selectedAppointment.status,
                  ) ? (
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        bgcolor: colors.fieldBg,
                        borderColor: colors.border,
                        borderRadius: "12px",
                      }}
                    >
                      <Typography
                        sx={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {selectedAppointment.reason ||
                          "No reason provided by the patient."}
                      </Typography>
                    </Paper>
                  ) : (
                    <Typography color="text.secondary">
                      Appointment reasons are available for confirmed and
                      completed consultations.
                    </Typography>
                  )}
                </Box>

                <Box>
                  <Typography
                    variant="subtitle1"
                    fontWeight={700}
                    gutterBottom
                    sx={{ color: colors.text }}
                  >
                    Consultation Notes
                  </Typography>

                  {notesEditable ? (
                    <TextField
                      label="Consultation Notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      multiline
                      minRows={6}
                      disabled={saving}
                      fullWidth
                      helperText={`${notes.length}/5000 characters`}
                      slotProps={{
                        htmlInput: {
                          maxLength: 5000,
                        },
                      }}
                    />
                  ) : (
                    <Alert severity="info">
                      Consultation notes can be added after a confirmed
                      appointment starts.
                    </Alert>
                  )}
                </Box>

                {notesEditable && (
                  <Alert severity="info">
                    Consultation notes are private and accessible only to the
                    assigned doctor through this system.
                  </Alert>
                )}
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button
                variant="outlined"
                sx={outlineSx}
                onClick={() => {
                  const originalNotes =
                    selectedAppointment.consultation_notes || "";

                  if (
                    notes !== originalNotes &&
                    !window.confirm("Discard unsaved changes?")
                  ) {
                    return;
                  }

                  setSelectedAppointment(null);
                }}
                disabled={saving}
              >
                Close
              </Button>

              {notesEditable && (
                <Button type="submit" variant="contained" disabled={saving}>
                  {saving ? "Saving..." : "Save Consultation Notes"}
                </Button>
              )}
            </DialogActions>
          </Box>
        )}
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
    </Stack>
  );
}
