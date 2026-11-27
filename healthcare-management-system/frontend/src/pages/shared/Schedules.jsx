import { useCallback, useEffect, useId, useState } from "react";

import {
  Alert,
  Avatar,
  Divider,
  InputAdornment,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import SearchIcon from "@mui/icons-material/Search";
import api from "../../api/axios";

const emptyForm = {
  doctor_clinic_id: "",
  service_id: "",
  start_time: "",
  slot_count: "1",
};

// Convert UTC date to a local datetime input value
function toLocalInput(value) {
  const date = new Date(value);

  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

// Format date and time for display
function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Determine whether a slot has been booked
function isBooked(schedule) {
  return schedule.appointments.some((item) => item.status !== "CANCELLED");
}

function getStatus(schedule) {
  if (isBooked(schedule)) return "BOOKED";

  if (new Date(schedule.start_time) <= new Date()) {
    return "PAST";
  }

  return schedule.status;
}

const statusColors = {
  AVAILABLE: "success",
  UNAVAILABLE: "default",
  BOOKED: "warning",
  PAST: "default",
};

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

const statusTone = { success: "green", warning: "amber", default: "neutral" };

function ScheduleBadge({ status }) {
  return (
    <StatusBadge
      label={status}
      tone={statusTone[statusColors[status]] || "neutral"}
    />
  );
}

function DoctorClinic({ schedule }) {
  const name = schedule.doctor_clinics.doctors.users.full_name;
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
        {(name || "?").charAt(0).toUpperCase()}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{ fontSize: 15, fontWeight: 700, overflowWrap: "anywhere" }}
        >
          {name}
        </Typography>
        <Typography
          sx={{ fontSize: 13, color: colors.muted, overflowWrap: "anywhere" }}
        >
          {schedule.doctor_clinics.clinics.name}
        </Typography>
      </Box>
    </Box>
  );
}

function ScheduleTime({ schedule }) {
  return (
    <Stack spacing={0.75} sx={{ minWidth: 0 }}>
      <Box sx={{ display: "flex", gap: 0.75, alignItems: "flex-start" }}>
        <CalendarMonthIcon
          sx={{ fontSize: 18, color: colors.accent, flexShrink: 0, mt: "2px" }}
        />
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 11, color: colors.muted }}>
            Start
          </Typography>
          <Typography
            sx={{ fontSize: 13, fontWeight: 600, overflowWrap: "anywhere" }}
          >
            {formatDate(schedule.start_time)}
          </Typography>
          <Typography sx={{ mt: 0.75, fontSize: 11, color: colors.muted }}>
            End
          </Typography>
          <Typography sx={{ fontSize: 13, overflowWrap: "anywhere" }}>
            {formatDate(schedule.end_time)}
          </Typography>
        </Box>
      </Box>
    </Stack>
  );
}

function ScheduleActions({
  schedule,
  saving,
  onEdit,
  onStatus,
  compact = false,
}) {
  const locked =
    isBooked(schedule) || new Date(schedule.start_time) <= new Date();

  const actionSx = {
    ...buttonBase,
    px: 1.25,
    minHeight: compact ? 34 : 44,
    fontSize: 13,
    flex: compact ? "0 0 auto" : "1 1 0",
  };
  return (
    <Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
        <Button
          variant="outlined"
          size="small"
          onClick={() => onEdit(schedule)}
          disabled={saving || locked || schedule.appointments.length > 0}
          sx={{ ...outlineButtonSx, ...actionSx }}
        >
          Edit
        </Button>
        <Button
          variant="outlined"
          size="small"
          color={schedule.status === "AVAILABLE" ? "error" : "success"}
          onClick={() => onStatus(schedule)}
          disabled={saving || locked}
          sx={actionSx}
        >
          {schedule.status === "AVAILABLE" ? "Disable" : "Enable"}
        </Button>
      </Box>
      {locked && (
        <Typography sx={{ mt: 0.75, fontSize: 12, color: colors.muted }}>
          Booked or past slot
        </Typography>
      )}
    </Box>
  );
}

export default function Schedules({ endpoint = "/schedules" }) {
  const [schedules, setSchedules] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [open, setOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve schedules and dropdown options
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(endpoint);

      setSchedules(response.data.schedules);
      setAssignments(response.data.assignments);
      setServices(response.data.services);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to retrieve schedules.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleAdd() {
    setEditingSchedule(null);
    setForm({ ...emptyForm });
    setFormError("");
    setOpen(true);
  }

  function handleEdit(schedule) {
    setEditingSchedule(schedule);

    setForm({
      doctor_clinic_id: schedule.doctor_clinic_id,
      service_id: schedule.service_id,
      start_time: toLocalInput(schedule.start_time),
      slot_count: "1",
    });

    setFormError("");
    setOpen(true);
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,

      // Reset service when changing doctor or clinic
      ...(name === "doctor_clinic_id" ? { service_id: "" } : {}),
    }));
  }

  // Determine services belonging to the selected clinic
  const selectedAssignment = assignments.find(
    (item) => item.id === form.doctor_clinic_id,
  );

  const availableServices = services.filter(
    (service) => service.clinic_id === selectedAssignment?.clinic_id,
  );

  const selectedService = services.find(
    (service) => service.id === form.service_id,
  );

  // Calculate preview duration and end time
  const duration = editingSchedule
    ? (new Date(editingSchedule.end_time) -
        new Date(editingSchedule.start_time)) /
      60000
    : selectedService?.duration_minutes || 0;

  const previewEnd =
    form.start_time && duration
      ? new Date(
          new Date(form.start_time).getTime() +
            duration * Number(form.slot_count) * 60000,
        )
      : null;

  // Create or edit schedule
  async function handleSubmit(e) {
    e.preventDefault();

    setFormError("");
    setSaving(true);

    try {
      const startTime = new Date(form.start_time).toISOString();

      let response;

      if (editingSchedule) {
        response = await api.patch(`${endpoint}/${editingSchedule.id}`, {
          start_time: startTime,
        });
      } else {
        response = await api.post(endpoint, {
          doctor_clinic_id: form.doctor_clinic_id,
          service_id: form.service_id,
          start_time: startTime,
          slot_count: Number(form.slot_count),
        });
      }

      setSuccess(response.data.message);
      setOpen(false);

      await loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || "Unable to save schedule.");
    } finally {
      setSaving(false);
    }
  }

  // Change slot availability
  async function handleStatus(schedule) {
    const status =
      schedule.status === "AVAILABLE" ? "UNAVAILABLE" : "AVAILABLE";

    if (!window.confirm(`Change this slot to ${status}?`)) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await api.patch(`${endpoint}/${schedule.id}`, {
        status,
      });

      setSuccess(response.data.message);

      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update schedule.");
    } finally {
      setSaving(false);
    }
  }

  // Search and filter
  const filteredSchedules = schedules.filter((schedule) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      schedule.doctor_clinics.doctors.users.full_name,
      schedule.doctor_clinics.clinics.name,
      schedule.services.name,
    ].some((value) => value.toLowerCase().includes(query));

    const matchesStatus =
      statusFilter === "ALL" || getStatus(schedule) === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statistics = [
    {
      label: "Total Slots",
      value: schedules.length,
      tone: "teal",
      icon: CalendarMonthIcon,
    },
    {
      label: "Available Slots",
      value: schedules.filter((s) => getStatus(s) === "AVAILABLE").length,
      tone: "green",
      icon: CheckCircleOutlinedIcon,
    },
    {
      label: "Booked Slots",
      value: schedules.filter((s) => getStatus(s) === "BOOKED").length,
      tone: "amber",
      icon: CalendarMonthIcon,
    },
  ];

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "schedulePage",
        minWidth: 0,
        color: colors.text,
      }}
    >
      <Stack spacing={{ xs: 2, sm: 3 }}>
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
              EMedicare / Scheduling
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
              Appointment Schedules
            </Typography>
            <Typography sx={{ mt: 0.75, fontSize: 14, color: colors.muted }}>
              Create and manage consultation time slots.
            </Typography>
          </Box>
          <Button
            variant="contained"
            disableElevation
            startIcon={<AddIcon />}
            onClick={handleAdd}
            disabled={saving || loading}
            sx={{
              ...primaryButtonSx,
              minHeight: 44,
              width: "100%",
              "@container schedulePage (min-width: 540px)": { width: "auto" },
            }}
          >
            Add Schedule
          </Button>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: { xs: 1, sm: 2 },
            "@container schedulePage (max-width: 300px)": {
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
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
                sx={{ ...cardSx, p: { xs: 1.25, sm: 2 } }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    "@container schedulePage (max-width: 620px)": {
                      flexDirection: "column",
                      alignItems: "flex-start",
                      gap: 1,
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: 34, sm: 46 },
                      height: { xs: 34, sm: 46 },
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "12px",
                      bgcolor: tone.bg,
                      color: tone.fg,
                    }}
                  >
                    <Icon sx={{ fontSize: { xs: 20, sm: 26 } }} />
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
                        fontSize: { xs: 25, sm: 30 },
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
                title="Schedule Directory"
                description="Find consultation slots and manage their availability."
              />
              {!loading && !error && (
                <StatusBadge
                  label={`${filteredSchedules.length} ${filteredSchedules.length === 1 ? "slot" : "slots"} found`}
                  tone="teal"
                />
              )}
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                gap: 1.5,
                "@container schedulePage (min-width: 520px)": {
                  gridTemplateColumns: "minmax(0, 1.7fr) minmax(0, 1fr)",
                },
              }}
            >
              <Field
                label="Search schedules"
                placeholder="Doctor, clinic or service"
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
              <Field
                select
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                <MenuItem value="AVAILABLE">Available</MenuItem>
                <MenuItem value="BOOKED">Booked</MenuItem>
                <MenuItem value="UNAVAILABLE">Unavailable</MenuItem>
                <MenuItem value="PAST">Past</MenuItem>
              </Field>
            </Box>
          </Box>

          {loading ? (
            <Box sx={{ p: 5, textAlign: "center" }}>
              <CircularProgress sx={{ color: colors.accent }} />
            </Box>
          ) : filteredSchedules.length === 0 ? (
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
                {error ? "Unable to display schedules." : "No schedules found."}
              </Typography>
              {!error && (
                <Typography sx={{ fontSize: 13, color: colors.muted }}>
                  {search || statusFilter !== "ALL"
                    ? "Try a different search or status filter."
                    : "Create a schedule to make consultation slots available."}
                </Typography>
              )}
            </Box>
          ) : (
            <>
              <TableContainer
                sx={{
                  display: "none",
                  "@container schedulePage (min-width: 900px)": {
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
                      <TableCell sx={{ width: "26%" }}>
                        Doctor &amp; Clinic
                      </TableCell>
                      <TableCell sx={{ width: "20%" }}>Service</TableCell>
                      <TableCell sx={{ width: "25%" }}>Schedule Time</TableCell>
                      <TableCell sx={{ width: "13%" }}>Status</TableCell>
                      <TableCell sx={{ width: "16%" }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredSchedules.map((schedule) => (
                      <TableRow key={schedule.id} hover>
                        <TableCell>
                          <DoctorClinic schedule={schedule} />
                        </TableCell>
                        <TableCell>{schedule.services.name}</TableCell>
                        <TableCell>
                          <ScheduleTime schedule={schedule} />
                        </TableCell>
                        <TableCell>
                          <ScheduleBadge status={getStatus(schedule)} />
                        </TableCell>
                        <TableCell>
                          <ScheduleActions
                            compact
                            schedule={schedule}
                            saving={saving}
                            onEdit={handleEdit}
                            onStatus={handleStatus}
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
                  "@container schedulePage (min-width: 650px)": {
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  },
                  "@container schedulePage (min-width: 900px)": {
                    display: "none",
                  },
                }}
              >
                {filteredSchedules.map((schedule) => (
                  <Paper
                    key={schedule.id}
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
                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 1,
                      }}
                    >
                      <Box sx={{ flex: "1 1 170px", minWidth: 0 }}>
                        <DoctorClinic schedule={schedule} />
                      </Box>
                      <ScheduleBadge status={getStatus(schedule)} />
                    </Box>
                    <Divider sx={{ borderColor: colors.border }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{ fontSize: 12, color: colors.muted, mb: 0.5 }}
                      >
                        Healthcare Service
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: 600,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {schedule.services.name}
                      </Typography>
                    </Box>
                    <ScheduleTime schedule={schedule} />
                    <Box
                      sx={{
                        mt: "auto",
                        pt: 1.25,
                        borderTop: `1px solid ${colors.border}`,
                      }}
                    >
                      <ScheduleActions
                        schedule={schedule}
                        saving={saving}
                        onEdit={handleEdit}
                        onStatus={handleStatus}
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
        open={open}
        onClose={() => {
          if (!saving) setOpen(false);
        }}
        fullWidth
        maxWidth="sm"
        aria-labelledby="schedule-dialog-title"
        slotProps={{
          paper: {
            sx: {
              borderRadius: "18px",
              m: { xs: 1.5, sm: 3 },
              width: { xs: "calc(100% - 24px)", sm: "calc(100% - 48px)" },
              maxHeight: { xs: "calc(100% - 24px)", sm: "calc(100% - 48px)" },
              overflow: "hidden",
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
            id="schedule-dialog-title"
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2.5,
              flexShrink: 0,
              bgcolor: "#fff",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                  borderRadius: "12px",
                  bgcolor: colors.tint,
                  color: colors.accentDark,
                }}
              >
                <CalendarMonthIcon sx={{ fontSize: 25 }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  component="h2"
                  sx={{
                    fontSize: { xs: 19, sm: 22 },
                    lineHeight: 1.3,
                    fontWeight: 700,
                    color: colors.text,
                  }}
                >
                  {editingSchedule ? "Edit Schedule" : "Create Schedule"}
                </Typography>
                <Typography
                  sx={{
                    mt: 0.4,
                    fontSize: 13,
                    lineHeight: 1.5,
                    color: colors.muted,
                  }}
                >
                  {editingSchedule
                    ? "Update the start time of this slot."
                    : "Set up consultation time slots for a doctor."}
                </Typography>
              </Box>
            </Box>
          </DialogTitle>

          <DialogContent
            dividers
            sx={{
              "&&": { px: { xs: 2, sm: 3 }, py: { xs: 2, sm: 2.75 } },
              borderColor: colors.border,
              minHeight: 0,
              overflowY: "auto",
              "& .MuiSelect-select": {
                whiteSpace: "normal",
                overflowWrap: "anywhere",
              },
              "& input[type='datetime-local']": {
                minWidth: 0,
                width: "100%",
                boxSizing: "border-box",
                height: 46,
              },
            }}
          >
            <Stack spacing={2.5}>
              {formError && <Alert severity="error">{formError}</Alert>}

              <Box sx={{ minWidth: 0 }}>
                <Typography
                  component="h3"
                  sx={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: colors.text,
                    mb: 1.75,
                  }}
                >
                  Doctor and service
                </Typography>
                <Stack spacing={1.75}>
                  {editingSchedule ? (
                    <>
                      <Field
                        label="Doctor"
                        value={
                          editingSchedule.doctor_clinics.doctors.users.full_name
                        }
                        disabled
                        fullWidth
                      />
                      <Field
                        label="Service"
                        value={editingSchedule.services.name}
                        disabled
                        fullWidth
                      />
                    </>
                  ) : (
                    <>
                      {assignments.length === 0 && (
                        <Alert severity="warning">
                          No active, verified doctor assignments are available.
                        </Alert>
                      )}
                      <Field
                        select
                        label="Doctor and Clinic"
                        name="doctor_clinic_id"
                        value={form.doctor_clinic_id}
                        onChange={handleChange}
                        required
                        fullWidth
                        slotProps={{ select: { displayEmpty: true } }}
                      >
                        <MenuItem value="" disabled>
                          <Box component="span" sx={{ color: colors.muted }}>
                            Select a doctor and clinic
                          </Box>
                        </MenuItem>
                        {assignments.map((item) => (
                          <MenuItem
                            key={item.id}
                            value={item.id}
                            sx={{
                              whiteSpace: "normal",
                              overflowWrap: "anywhere",
                            }}
                          >
                            {item.doctors.users.full_name}
                            {" — "}
                            {item.clinics.name}
                          </MenuItem>
                        ))}
                      </Field>
                      <Field
                        select
                        label="Healthcare Service"
                        name="service_id"
                        value={form.service_id}
                        onChange={handleChange}
                        disabled={!selectedAssignment}
                        required
                        fullWidth
                        slotProps={{ select: { displayEmpty: true } }}
                      >
                        <MenuItem value="" disabled>
                          <Box component="span" sx={{ color: colors.muted }}>
                            {selectedAssignment
                              ? "Select a service"
                              : "Select a doctor first"}
                          </Box>
                        </MenuItem>
                        {availableServices.map((service) => (
                          <MenuItem
                            key={service.id}
                            value={service.id}
                            sx={{
                              whiteSpace: "normal",
                              overflowWrap: "anywhere",
                            }}
                          >
                            {service.name}
                            {" — "}
                            {service.duration_minutes} min
                          </MenuItem>
                        ))}
                      </Field>
                    </>
                  )}
                </Stack>
              </Box>

              <Divider sx={{ borderColor: colors.border }} />

              <Box sx={{ minWidth: 0 }}>
                <Typography
                  component="h3"
                  sx={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: colors.text,
                    mb: 1.75,
                  }}
                >
                  Schedule timing
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: editingSchedule
                      ? "minmax(0, 1fr)"
                      : {
                          xs: "minmax(0, 1fr)",
                          sm: "minmax(0, 1.5fr) minmax(0, 1fr)",
                        },
                    alignItems: "start",
                    gap: 1.75,
                  }}
                >
                  <Field
                    label="Start Date and Time"
                    name="start_time"
                    type="datetime-local"
                    value={form.start_time}
                    onChange={handleChange}
                    slotProps={{
                      inputLabel: { shrink: true },
                      htmlInput: { min: toLocalInput(new Date()) },
                    }}
                    required
                    fullWidth
                  />
                  {!editingSchedule && (
                    <Field
                      label="Consecutive Slots"
                      name="slot_count"
                      type="number"
                      value={form.slot_count}
                      onChange={handleChange}
                      helperText="1–20 consecutive slots"
                      slotProps={{ htmlInput: { min: 1, max: 20, step: 1 } }}
                      required
                      fullWidth
                    />
                  )}
                </Box>
              </Box>

              {duration > 0 && (
                <Box
                  sx={{
                    border: "1px solid #cce2e5",
                    bgcolor: "#f3f9fa",
                    borderRadius: "12px",
                    p: 1.75,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.8,
                      mb: 1.25,
                      color: colors.accentDark,
                    }}
                  >
                    <CalendarMonthIcon sx={{ fontSize: 19 }} />
                    <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                      Schedule preview
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                    <Box sx={{ flex: "1 1 110px", minWidth: 0 }}>
                      <Typography sx={{ fontSize: 12, color: colors.muted }}>
                        Duration per slot
                      </Typography>
                      <Typography
                        sx={{ fontSize: 15, fontWeight: 700, mt: 0.35 }}
                      >
                        {duration} minutes
                      </Typography>
                    </Box>
                    {previewEnd && !Number.isNaN(previewEnd.getTime()) && (
                      <Box sx={{ flex: "1 1 190px", minWidth: 0 }}>
                        <Typography sx={{ fontSize: 12, color: colors.muted }}>
                          Final end time
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 14,
                            fontWeight: 700,
                            mt: 0.35,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {formatDate(previewEnd)}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              )}
            </Stack>
          </DialogContent>

          <DialogActions
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
              gap: 1,
              flexShrink: 0,
              flexWrap: "wrap",
              justifyContent: "flex-end",
              bgcolor: "#fff",
              "& > :not(style) ~ :not(style)": { ml: 0 },
            }}
          >
            <Button
              variant="outlined"
              sx={{ ...outlineButtonSx, height: 42, flex: "0 0 auto" }}
              onClick={() => setOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              sx={{ ...primaryButtonSx, height: 42, flex: "0 0 auto" }}
              disabled={
                saving || (!editingSchedule && assignments.length === 0)
              }
            >
              {saving
                ? "Saving..."
                : editingSchedule
                  ? "Save Changes"
                  : "Create Slots"}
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
