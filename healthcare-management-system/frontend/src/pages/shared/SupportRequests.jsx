import { useCallback, useEffect, useId, useState } from "react";

import {
  Alert,
  InputAdornment,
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
  TextField,
  Typography,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const endpoint = "/support";

const typeLabels = {
  INQUIRY: "Inquiry",
  COMPLAINT: "Complaint",
  FEEDBACK: "Feedback",
  APPOINTMENT_REQUEST: "Appointment Assistance",
};

const statusLabels = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

const statusColors = {
  OPEN: "warning",
  IN_PROGRESS: "primary",
  RESOLVED: "success",
  CLOSED: "default",
};

const typeColors = {
  INQUIRY: "primary",
  COMPLAINT: "error",
  FEEDBACK: "success",
  APPOINTMENT_REQUEST: "secondary",
};

const allowedTransitions = {
  OPEN: ["OPEN", "IN_PROGRESS", "RESOLVED"],

  IN_PROGRESS: ["IN_PROGRESS", "RESOLVED"],

  RESOLVED: ["RESOLVED", "CLOSED"],

  CLOSED: [],
};

const emptyForm = {
  clinic_id: "",
  appointment_id: "",
  type: "INQUIRY",
  subject: "",
  message: "",
};

function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
}

const teal = "#237a8a";
const darkTeal = "#1b6372";
const border = "#dce5e9";

const primaryButton = {
  bgcolor: teal,
  color: "#fff",
  borderRadius: "10px",
  textTransform: "none",
  fontWeight: 700,
  px: 2,
  minHeight: 42,
  boxShadow: "0 8px 18px rgba(35, 122, 138, 0.28)",
  "&:hover": {
    bgcolor: darkTeal,
    boxShadow: "0 10px 22px rgba(35, 122, 138, 0.34)",
  },
};

const outlineButton = {
  color: teal,
  borderColor: "#bfd5da",
  borderRadius: "10px",
  textTransform: "none",
  fontWeight: 650,
  minHeight: 42,
  "&:hover": { borderColor: teal, bgcolor: "#eaf5f6" },
};

const fieldStyle = {
  minWidth: 0,
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    bgcolor: "#f9fbfc",
    "& fieldset": { borderColor: "#c3ccd3" },
    "&:hover fieldset": { borderColor: teal },
    "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(35, 122, 138, 0.12)" },
    "&.Mui-focused fieldset": { borderColor: teal },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: teal },
  "& .MuiSelect-select": { whiteSpace: "normal", overflowWrap: "anywhere" },
};

const panel = {
  borderRadius: "16px",
  borderColor: border,
  boxShadow: "0 3px 14px rgba(27, 42, 54, 0.045)",
  minWidth: 0,
};

const labelStyle = { fontSize: 13, fontWeight: 700, color: "#3d5260" };
const wrap = { minWidth: 0, overflowWrap: "anywhere" };

const dialogStyle = {
  "& .MuiDialog-paper": {
    borderRadius: { xs: "14px", sm: "18px" },
    m: { xs: 1.5, sm: 4 },
    width: { xs: "calc(100% - 24px)", sm: "calc(100% - 64px)" },
    maxHeight: { xs: "calc(100% - 24px)", sm: "calc(100% - 64px)" },
  },
  "& .MuiDialogTitle-root": {
    bgcolor: "#f5fafb",
    color: "#1b2a36",
    fontWeight: 750,
    fontSize: { xs: "1.15rem", sm: "1.3rem" },
    p: { xs: 2, sm: 3 },
    overflowWrap: "anywhere",
  },
  "& .MuiDialogContent-root": {
    p: { xs: 2, sm: 3 },
    borderColor: border,
    minHeight: 0,
    overflowY: "auto",
    ...fieldStyle,
  },
  "& .MuiDialogActions-root": {
    p: { xs: 1.5, sm: 2.5 },
    gap: 1,
    flexWrap: "wrap",
    "& .MuiButton-root": { textTransform: "none", borderRadius: "10px" },
    "& .MuiButton-containedPrimary": primaryButton,
  },
};

const tones = {
  primary: { bg: "#e3f1f3", fg: darkTeal },
  warning: { bg: "#fff1db", fg: "#89580b" },
  success: { bg: "#e6f4eb", fg: "#216b49" },
  error: { bg: "#fce9e9", fg: "#a83239" },
  secondary: { bg: "#edeaf8", fg: "#655096" },
  default: { bg: "#edf1f4", fg: "#536572" },
};

function Badge({ label, tone }) {
  const { bg, fg } = tones[tone] || tones.default;
  return (
    <Chip
      size="small"
      label={label}
      sx={{
        bgcolor: bg,
        color: fg,
        fontWeight: 700,
        height: "auto",
        minHeight: 26,
        maxWidth: "100%",
        "& .MuiChip-label": { whiteSpace: "normal", py: 0.45 },
      }}
    />
  );
}

function Field({ label, children, slotProps, ...props }) {
  const id = useId();
  const labelId = `${id}-label`;
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        component="label"
        htmlFor={id}
        id={labelId}
        sx={{ ...labelStyle, display: "block", mb: 0.75 }}
      >
        {label}
        {props.required && (
          <Box component="span" sx={{ color: teal }}>
            {" "}
            *
          </Box>
        )}
      </Typography>
      <TextField
        id={id}
        fullWidth
        size="small"
        sx={fieldStyle}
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
      <Stack direction="row" spacing={1} alignItems="center">
        <Box
          sx={{
            width: 4,
            height: 19,
            borderRadius: 1,
            bgcolor: teal,
            flexShrink: 0,
          }}
        />
        <Typography
          component="h2"
          sx={{ fontSize: 17, color: "#1b2a36", fontWeight: 700 }}
        >
          {title}
        </Typography>
      </Stack>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {description}
        </Typography>
      )}
    </Box>
  );
}

const typeIcons = {
  INQUIRY: EmailOutlinedIcon,
  COMPLAINT: CancelOutlinedIcon,
  FEEDBACK: CheckCircleOutlinedIcon,
  APPOINTMENT_REQUEST: CalendarMonthIcon,
};

function RequestCard({ request, isPatient, saving, handleRespond }) {
  const schedule = request.appointments?.doctor_schedules;
  const patientName =
    request.users_support_requests_patient_idTousers?.full_name;
  const Icon = typeIcons[request.type] || NotificationsOutlinedIcon;
  const tone = tones[typeColors[request.type]] || tones.default;
  const statusTone = tones[statusColors[request.status]] || tones.default;

  return (
    <Paper
      variant="outlined"
      sx={{
        ...panel,
        overflow: "hidden",
        borderLeft: `4px solid ${statusTone.fg}`,
        transition: "box-shadow 160ms ease",
        "&:hover": { boxShadow: "0 5px 20px rgba(27,42,54,0.08)" },
      }}
    >
      <Box sx={{ p: { xs: 1.75, sm: 2.5 } }}>
        <Stack spacing={2}>
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              flexWrap: "wrap",
              alignItems: "flex-start",
            }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="flex-start"
              sx={{ flex: "1 1 245px", minWidth: 0 }}
            >
              <Box
                sx={{
                  display: "grid",
                  placeItems: "center",
                  width: 44,
                  height: 44,
                  borderRadius: "12px",
                  bgcolor: tone.bg,
                  color: tone.fg,
                  flexShrink: 0,
                }}
              >
                <Icon fontSize="small" />
              </Box>
              <Box sx={wrap}>
                <Typography
                  component="h3"
                  sx={{
                    fontSize: "1.05rem",
                    fontWeight: 750,
                    color: "#1b2a36",
                    ...wrap,
                  }}
                >
                  {request.subject}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", mt: 0.4 }}
                >
                  Submitted: {formatDate(request.created_at)}
                </Typography>
              </Box>
            </Stack>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 0.75,
                maxWidth: "100%",
              }}
            >
              <Badge
                label={typeLabels[request.type]}
                tone={typeColors[request.type]}
              />
              <Badge
                label={statusLabels[request.status]}
                tone={statusColors[request.status]}
              />
            </Box>
          </Box>

          <Stack
            direction="row"
            spacing={0.8}
            alignItems="center"
            sx={{ color: "#3d5260", minWidth: 0 }}
          >
            {isPatient ? (
              <LocalHospitalIcon sx={{ fontSize: 18, color: teal }} />
            ) : (
              <PersonOutlinedIcon sx={{ fontSize: 18, color: teal }} />
            )}
            <Typography variant="body2" sx={wrap}>
              <Box component="span" sx={{ fontWeight: 700 }}>
                {isPatient ? "Clinic: " : "Patient: "}
              </Box>
              {isPatient
                ? request.clinics?.name || "Not specified"
                : patientName}
            </Typography>
          </Stack>

          {schedule && (
            <Box
              sx={{
                border: "1px solid #d5e6e9",
                bgcolor: "#f4f9fa",
                borderRadius: "12px",
                p: 1.5,
              }}
            >
              <Stack direction="row" spacing={1.2} alignItems="flex-start">
                <CalendarMonthIcon
                  sx={{ fontSize: 22, color: teal, flexShrink: 0, mt: 0.2 }}
                />
                <Box sx={wrap}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: darkTeal,
                      fontWeight: 750,
                      letterSpacing: 0.3,
                    }}
                  >
                    ASSOCIATED APPOINTMENT
                  </Typography>
                  <Typography
                    variant="body2"
                    fontWeight={700}
                    sx={{ mt: 0.5, ...wrap }}
                  >
                    {schedule.doctor_clinics.doctors.users.full_name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={wrap}>
                    {schedule.services.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 0.5, ...wrap }}
                  >
                    {formatDate(schedule.start_time)} —{" "}
                    {request.appointments.status.replace("_", " ")}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          )}

          <Divider sx={{ borderColor: border }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr)",
              gap: 2,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle2"
                sx={{ color: "#3d5260", fontWeight: 700, mb: 0.75 }}
              >
                Message
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "#1b2a36",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {request.message}
              </Typography>
            </Box>
            <Box
              sx={{
                bgcolor: request.admin_response ? "#f2f8f5" : "#f7f9fa",
                border: `1px solid ${request.admin_response ? "#d5e7db" : border}`,
                borderRadius: "12px",
                borderLeft: `3px solid ${request.admin_response ? "#388460" : "#c3ccd3"}`,
                p: 1.5,
                minWidth: 0,
              }}
            >
              <Stack
                direction="row"
                spacing={0.75}
                alignItems="center"
                sx={{ mb: 0.6 }}
              >
                <MedicalServicesIcon
                  sx={{
                    fontSize: 17,
                    color: request.admin_response ? "#216b49" : "#647885",
                  }}
                />
                <Typography
                  variant="subtitle2"
                  fontWeight={700}
                  color="#3d5260"
                >
                  Clinic Response
                </Typography>
              </Stack>
              <Typography
                variant="body2"
                sx={{
                  color: request.admin_response ? "#1b2a36" : "#647885",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {request.admin_response || "No response has been provided yet."}
              </Typography>
            </Box>
          </Box>
        </Stack>
      </Box>
      <Box
        sx={{
          bgcolor: "#f9fbfc",
          borderTop: `1px solid ${border}`,
          px: { xs: 1.75, sm: 2.5 },
          py: 1.25,
          display: "flex",
          gap: 1,
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ ...wrap, flex: "1 1 160px" }}
        >
          Last updated: {formatDate(request.updated_at)}
        </Typography>
        {!isPatient && request.status !== "CLOSED" && (
          <Button
            variant="outlined"
            size="small"
            startIcon={
              <EmailOutlinedIcon sx={{ fontSize: "16px !important" }} />
            }
            onClick={() => handleRespond(request)}
            disabled={saving}
            aria-label={`Respond or update status: ${request.subject}`}
            title="Respond or update status"
            sx={{
              ...outlineButton,
              minHeight: 34,
              minWidth: 0,
              px: 1.25,
              py: 0.5,
              fontSize: 12,
              whiteSpace: "nowrap",
              flex: "0 0 auto",
              ml: "auto",
            }}
          >
            Manage Request
          </Button>
        )}
      </Box>
    </Paper>
  );
}

export default function SupportRequests() {
  const { user } = useAuth();

  const isPatient = user.role === "PATIENT";

  const [requests, setRequests] = useState([]);

  const [clinics, setClinics] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Search and filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Patient submission dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loadingOptions, setLoadingOptions] = useState(false);

  // Staff response dialog
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [response, setResponse] = useState("");
  const [responseStatus, setResponseStatus] = useState("OPEN");

  const [formError, setFormError] = useState("");

  // Retrieve support requests
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await api.get(endpoint);

      setRequests(result.data.requests);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to retrieve support requests.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Open patient submission dialog
  async function handleCreate() {
    setForm({ ...emptyForm });
    setFormError("");

    setClinics([]);
    setAppointments([]);

    setCreateOpen(true);
    setLoadingOptions(true);

    try {
      const result = await api.get(`${endpoint}/options`);

      setClinics(result.data.clinics);
      setAppointments(result.data.appointments);
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to retrieve request options.",
      );
    } finally {
      setLoadingOptions(false);
    }
  }

  // Update form values
  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,

      // Reset appointment when clinic changes
      ...(name === "clinic_id" && {
        appointment_id: "",
      }),
    }));
  }

  // Submit patient support request
  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setFormError("");

    try {
      const result = await api.post(endpoint, {
        ...form,

        appointment_id: form.appointment_id || null,
      });

      setSuccess(result.data.message);
      setCreateOpen(false);
      setForm({ ...emptyForm });

      await loadData();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to submit support request.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Open staff response dialog
  function handleRespond(request) {
    setSelectedRequest(request);

    setResponse(request.admin_response || "");

    setResponseStatus(request.status);
    setFormError("");
  }

  // Save staff response
  async function handleSaveResponse(e) {
    e.preventDefault();

    if (!selectedRequest) return;

    setSaving(true);
    setFormError("");

    try {
      const result = await api.patch(`${endpoint}/${selectedRequest.id}`, {
        status: responseStatus,
        admin_response: response,
      });

      setSuccess(result.data.message);
      setSelectedRequest(null);

      await loadData();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to update support request.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Filter appointments according to selected clinic
  const availableAppointments = appointments.filter(
    (appointment) => appointment.doctor_schedules.clinic_id === form.clinic_id,
  );

  const selectedClinic = clinics.find((clinic) => clinic.id === form.clinic_id);

  // Search and filter requests
  const filteredRequests = requests.filter((request) => {
    const query = search.trim().toLowerCase();

    const patientName =
      request.users_support_requests_patient_idTousers?.full_name;

    const matchesSearch = [
      request.subject,
      request.message,
      request.clinics?.name,
      patientName,
    ].some((value) => (value || "").toLowerCase().includes(query));

    const matchesType = typeFilter === "ALL" || request.type === typeFilter;

    const matchesStatus =
      statusFilter === "ALL" || request.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  const responseChanged =
    selectedRequest &&
    (response.trim() !== (selectedRequest.admin_response || "") ||
      responseStatus !== selectedRequest.status);

  const statistics = [
    {
      label: "Total Requests",
      value: requests.length,
      tone: "primary",
      Icon: NotificationsOutlinedIcon,
    },
    {
      label: "Open Requests",
      value: requests.filter((r) => r.status === "OPEN").length,
      tone: "warning",
      Icon: EmailOutlinedIcon,
    },
    {
      label: "In Progress",
      value: requests.filter((r) => r.status === "IN_PROGRESS").length,
      tone: "primary",
      Icon: MedicalServicesIcon,
    },
    {
      label: "Resolved / Closed",
      value: requests.filter((r) => ["RESOLVED", "CLOSED"].includes(r.status))
        .length,
      tone: "success",
      Icon: CheckCircleOutlinedIcon,
    },
  ];

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "support",
        minWidth: 0,
      }}
    >
      <Stack spacing={{ xs: 2, sm: 3 }} sx={{ minWidth: 0 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 2,
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box sx={{ flex: "1 1 280px", minWidth: 0 }}>
            <Typography
              sx={{
                color: teal,
                fontSize: 11,
                letterSpacing: 1.2,
                fontWeight: 750,
                mb: 0.5,
              }}
            >
              EMedicare /{" "}
              {isPatient
                ? "PATIENT PORTAL"
                : user.role === "CLINIC_ADMIN"
                  ? "CLINIC ADMIN PORTAL"
                  : "STAFF PORTAL"}
            </Typography>
            <Typography
              variant="h4"
              sx={{
                fontSize: { xs: "1.55rem", sm: "1.9rem" },
                fontWeight: 750,
                color: "#1b2a36",
              }}
            >
              Support Requests
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.7 }}>
              {isPatient
                ? "Submit inquiries, complaints, feedback and appointment-related requests."
                : "Review and respond to patient support requests at your clinic."}
            </Typography>
          </Box>
          {isPatient && (
            <Button
              variant="contained"
              disableElevation
              startIcon={<AddIcon />}
              onClick={handleCreate}
              disabled={saving}
              sx={{
                ...primaryButton,
                flex: "0 0 auto",
                alignSelf: "center",
                ml: "auto",
                width: "fit-content",
                maxWidth: "100%",
                minWidth: 0,
                height: 44,
                minHeight: 44,
                maxHeight: 44,
                py: 0,
                px: 2,
                fontSize: 14,
                lineHeight: 1.4,
                whiteSpace: "nowrap",
                "@container support (max-width: 320px)": {
                  whiteSpace: "normal",
                },
              }}
            >
              New Support Request
            </Button>
          )}
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 1.5,
            "@container support (min-width: 820px)": {
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            },
          }}
        >
          {statistics.map(({ label, value, tone, Icon }) => (
            <Paper
              key={label}
              variant="outlined"
              sx={{ ...panel, p: { xs: 1.5, sm: 2.25 } }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  flexWrap: "wrap",
                }}
              >
                <Box
                  sx={{
                    display: "grid",
                    placeItems: "center",
                    width: 40,
                    height: 40,
                    borderRadius: "11px",
                    bgcolor: tones[tone].bg,
                    color: tones[tone].fg,
                    flexShrink: 0,
                  }}
                >
                  <Icon fontSize="small" />
                </Box>
                <Box sx={{ flex: "1 1 85px", minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#647885",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {label}
                  </Typography>
                  <Typography
                    sx={{
                      color: tones[tone].fg,
                      fontWeight: 750,
                      fontSize: "1.65rem",
                      lineHeight: 1.25,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {loading || error ? "—" : value}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          ))}
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        <Paper variant="outlined" sx={{ ...panel, p: { xs: 1.75, sm: 2.5 } }}>
          <Stack spacing={2}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <SectionHeading
                title={isPatient ? "My Requests" : "Request Inbox"}
                description={
                  loading
                    ? "Loading requests…"
                    : `${filteredRequests.length} of ${requests.length} requests`
                }
              />
            </Box>
            <Divider sx={{ borderColor: border }} />
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                alignItems: "end",
                gap: 1.5,
                "@container support (min-width: 520px)": {
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  "& > :first-child": { gridColumn: "1 / -1" },
                },
                "@container support (min-width: 780px)": {
                  gridTemplateColumns:
                    "minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1fr)",
                  "& > :first-child": { gridColumn: "auto" },
                },
              }}
            >
              <Field
                label="Search requests"
                placeholder={
                  isPatient
                    ? "Subject, message or clinic"
                    : "Subject, message or patient"
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 20, color: "#647885" }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Field
                select
                label="Request Type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Types</MenuItem>
                {Object.entries(typeLabels).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </Field>
              <Field
                select
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </Field>
            </Box>
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 1,
                justifyContent: "flex-end",
                alignItems: "center",
                width: "100%",
              }}
            >
              <Button
                size="small"
                variant="text"
                sx={{
                  ...outlineButton,
                  height: 38,
                  minHeight: 38,
                  minWidth: 0,
                  px: 1.25,
                  py: 0,
                  fontSize: 12,
                  whiteSpace: "nowrap",
                  flex: "0 0 auto",
                }}
                onClick={() => {
                  setSearch("");
                  setTypeFilter("ALL");
                  setStatusFilter("ALL");
                }}
              >
                Clear Filters
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={loadData}
                disabled={loading || saving}
                sx={{
                  ...outlineButton,
                  height: 38,
                  minHeight: 38,
                  minWidth: 0,
                  px: 1.25,
                  py: 0,
                  fontSize: 12,
                  whiteSpace: "nowrap",
                  flex: "0 0 auto",
                }}
              >
                Refresh
              </Button>
            </Box>
          </Stack>
        </Paper>

        {loading ? (
          <Paper
            variant="outlined"
            sx={{ ...panel, p: 5, textAlign: "center" }}
          >
            <CircularProgress size={30} sx={{ color: teal }} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              Loading support requests…
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={1.75}>
            {filteredRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                isPatient={isPatient}
                saving={saving}
                handleRespond={handleRespond}
              />
            ))}
            {!error && filteredRequests.length === 0 && (
              <Paper
                variant="outlined"
                sx={{ ...panel, p: { xs: 3, sm: 5 }, textAlign: "center" }}
              >
                <Box
                  sx={{
                    mx: "auto",
                    mb: 1.5,
                    width: 64,
                    height: 64,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: "#e3f1f3",
                    color: teal,
                    borderRadius: "18px",
                  }}
                >
                  <SearchIcon sx={{ fontSize: 30 }} />
                </Box>
                <Typography variant="h6" fontWeight={700} color="#1b2a36">
                  No support requests found
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  No support requests match your filters.
                </Typography>
              </Paper>
            )}
          </Stack>
        )}

        <Dialog
          open={createOpen}
          onClose={() => {
            if (!saving && !loadingOptions) {
              setCreateOpen(false);
            }
          }}
          fullWidth
          maxWidth="sm"
          sx={dialogStyle}
        >
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: "flex", flexDirection: "column", minHeight: 0 }}
          >
            <DialogTitle>
              New Support Request
              <Typography variant="body2" sx={{ mt: 0.5, color: "#647885" }}>
                Send a request directly to your clinic.
              </Typography>
            </DialogTitle>

            <DialogContent dividers>
              <Stack spacing={2.5}>
                {formError && <Alert severity="error">{formError}</Alert>}

                {loadingOptions ? (
                  <CircularProgress sx={{ mx: "auto" }} />
                ) : (
                  <>
                    <SectionHeading title="Request Details" />
                    <Field
                      select
                      label="Select Clinic"
                      name="clinic_id"
                      value={form.clinic_id}
                      onChange={handleChange}
                      disabled={saving}
                      required
                      fullWidth
                    >
                      {clinics.map((clinic) => (
                        <MenuItem key={clinic.id} value={clinic.id}>
                          {clinic.name}
                          {clinic.status === "INACTIVE" ? " (Inactive)" : ""}
                        </MenuItem>
                      ))}
                    </Field>

                    <Field
                      select
                      label="Request Type"
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                      disabled={saving}
                      required
                      fullWidth
                    >
                      {Object.entries(typeLabels).map(([value, label]) => (
                        <MenuItem key={value} value={value}>
                          {label}
                        </MenuItem>
                      ))}
                    </Field>

                    <Field
                      select
                      label="Related Appointment"
                      name="appointment_id"
                      value={form.appointment_id}
                      onChange={handleChange}
                      disabled={!form.clinic_id || saving}
                      required={selectedClinic?.status === "INACTIVE"}
                      helperText="Select an appointment if your request relates to an existing booking."
                      fullWidth
                    >
                      <MenuItem value="">No appointment</MenuItem>

                      {availableAppointments.map((appointment) => {
                        const schedule = appointment.doctor_schedules;

                        return (
                          <MenuItem key={appointment.id} value={appointment.id}>
                            <Box sx={{ whiteSpace: "normal" }}>
                              <Typography variant="body2">
                                {
                                  schedule.doctor_clinics.doctors.users
                                    .full_name
                                }
                              </Typography>

                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {schedule.services.name}
                                {" — "}
                                {formatDate(schedule.start_time)}
                              </Typography>
                            </Box>
                          </MenuItem>
                        );
                      })}
                    </Field>

                    {selectedClinic?.status === "INACTIVE" && (
                      <Alert severity="warning">
                        Requests to inactive clinics must be associated with an
                        existing appointment.
                      </Alert>
                    )}

                    <Divider sx={{ borderColor: border }} />
                    <SectionHeading title="Your Message" />
                    <Field
                      label="Subject"
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      required
                      disabled={saving}
                      slotProps={{
                        htmlInput: {
                          maxLength: 200,
                        },
                      }}
                      fullWidth
                    />

                    <Field
                      label="Message"
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      multiline
                      minRows={5}
                      required
                      disabled={saving}
                      helperText={`${form.message.length}/3000 characters`}
                      slotProps={{
                        htmlInput: {
                          maxLength: 3000,
                        },
                      }}
                      fullWidth
                    />

                    <Alert severity="info">
                      Your request will be reviewed by the selected clinic's
                      staff. You will receive a notification when it is updated.
                    </Alert>

                    <Alert severity="warning">
                      This support facility is not intended for medical
                      emergencies.
                    </Alert>
                  </>
                )}
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button
                onClick={() => setCreateOpen(false)}
                disabled={saving || loadingOptions}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="contained"
                disabled={saving || loadingOptions || !form.clinic_id}
              >
                {saving ? "Submitting..." : "Submit Request"}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
        <Dialog
          open={Boolean(selectedRequest)}
          onClose={() => {
            if (!saving) setSelectedRequest(null);
          }}
          fullWidth
          maxWidth="sm"
          sx={dialogStyle}
        >
          {selectedRequest && (
            <Box
              component="form"
              onSubmit={handleSaveResponse}
              sx={{ display: "flex", flexDirection: "column", minHeight: 0 }}
            >
              <DialogTitle>
                Respond to Support Request
                <Typography variant="body2" sx={{ mt: 0.5, color: "#647885" }}>
                  Review the message and update the request.
                </Typography>
              </DialogTitle>

              <DialogContent dividers>
                <Stack spacing={2.5}>
                  {formError && <Alert severity="error">{formError}</Alert>}

                  <SectionHeading title="Patient Request" />
                  <Paper
                    variant="outlined"
                    sx={{ ...panel, p: 2, bgcolor: "#f9fbfc" }}
                  >
                    <Stack
                      direction="row"
                      gap={1}
                      useFlexGap
                      flexWrap="wrap"
                      alignItems="center"
                      sx={{ mb: 1 }}
                    >
                      <Typography
                        fontWeight={700}
                        sx={{ flex: "1 1 170px", ...wrap }}
                      >
                        {selectedRequest.subject}
                      </Typography>
                      <Badge
                        label={statusLabels[selectedRequest.status]}
                        tone={statusColors[selectedRequest.status]}
                      />
                    </Stack>
                    <Typography
                      variant="body2"
                      sx={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {selectedRequest.message}
                    </Typography>
                  </Paper>

                  <SectionHeading title="Clinic Response" />
                  <Field
                    select
                    label="Request Status"
                    value={responseStatus}
                    onChange={(e) => setResponseStatus(e.target.value)}
                    disabled={saving}
                    fullWidth
                  >
                    {allowedTransitions[selectedRequest.status].map(
                      (status) => (
                        <MenuItem key={status} value={status}>
                          {statusLabels[status]}
                        </MenuItem>
                      ),
                    )}
                  </Field>

                  <Field
                    label="Response"
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    multiline
                    minRows={5}
                    required={["RESOLVED", "CLOSED"].includes(responseStatus)}
                    disabled={saving}
                    helperText={`${response.length}/3000 characters`}
                    slotProps={{
                      htmlInput: {
                        maxLength: 3000,
                      },
                    }}
                    fullWidth
                  />

                  {responseStatus === "CLOSED" && (
                    <Alert severity="warning">
                      Closed support requests cannot be modified again.
                    </Alert>
                  )}

                  <Alert severity="info">
                    The patient will receive a notification when this request is
                    updated.
                  </Alert>
                </Stack>
              </DialogContent>

              <DialogActions sx={{ p: 2 }}>
                <Button
                  onClick={() => setSelectedRequest(null)}
                  disabled={saving}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving || !responseChanged}
                >
                  {saving ? "Saving..." : "Save Response"}
                </Button>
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
    </Box>
  );
}
