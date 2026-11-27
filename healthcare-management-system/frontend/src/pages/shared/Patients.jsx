import { useCallback, useEffect, useId, useState } from "react";

import {
  Alert,
  Avatar,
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
  TextField,
  Typography,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const endpoint = "/clinic-patients";

const emptyForm = {
  full_name: "",
  email: "",
  phone: "",
  password: "",
};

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
};

const panel = {
  borderRadius: "16px",
  borderColor: border,
  boxShadow: "0 5px 18px rgba(27, 42, 54, 0.045)",
  bgcolor: "#fff",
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
    background: "linear-gradient(120deg, #f0f7f8, #ffffff)",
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
    "& .MuiButton-text": { color: teal, minHeight: 42, fontWeight: 650 },
  },
};

function Field({ label, slotProps, ...props }) {
  const id = useId();
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        component="label"
        htmlFor={id}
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
        size="small"
        fullWidth
        {...props}
        slotProps={slotProps}
        sx={{
          ...fieldStyle,
          "& .MuiOutlinedInput-root": {
            ...fieldStyle["& .MuiOutlinedInput-root"],
            minHeight: 46,
          },
        }}
      />
    </Box>
  );
}

const tones = {
  green: { bg: "#e5f3eb", fg: "#216b49" },
  amber: { bg: "#fff2dc", fg: "#865400" },
  red: { bg: "#fcebed", fg: "#a83239" },
  neutral: { bg: "#eef2f5", fg: "#526674" },
  teal: { bg: "#e3f1f3", fg: darkTeal },
};

function SoftBadge({ label, tone = "neutral", icon }) {
  const { bg, fg } = tones[tone];
  return (
    <Chip
      size="small"
      label={label}
      icon={icon}
      sx={{
        bgcolor: bg,
        color: fg,
        fontWeight: 650,
        fontSize: 12,
        borderRadius: "8px",
        minHeight: 26,
        height: "auto",
        maxWidth: "100%",
        "& .MuiChip-label": {
          px: 1,
          py: 0.4,
          whiteSpace: "normal",
          overflowWrap: "anywhere",
        },
        "& .MuiChip-icon": { color: fg, fontSize: 16, ml: 0.8 },
      }}
    />
  );
}

function PatientIdentity({ patient, showPhone = false }) {
  const initials =
    patient.full_name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "P";
  return (
    <Box
      sx={{ display: "flex", gap: 1.5, alignItems: "flex-start", minWidth: 0 }}
    >
      <Avatar
        sx={{
          width: 46,
          height: 46,
          borderRadius: "13px",
          bgcolor: "#e3f1f3",
          color: darkTeal,
          fontWeight: 700,
          fontSize: 16,
          flexShrink: 0,
        }}
      >
        {initials}
      </Avatar>
      <Box sx={wrap}>
        <Typography
          sx={{
            ...wrap,
            fontSize: 15,
            fontWeight: 700,
            color: "#1b2a36",
            lineHeight: 1.4,
          }}
        >
          {patient.full_name}
        </Typography>
        <Typography sx={{ ...wrap, fontSize: 13, color: "#647885", mt: 0.35 }}>
          {patient.email}
        </Typography>
        {showPhone && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.6,
              mt: 0.65,
              minWidth: 0,
            }}
          >
            <PhoneOutlinedIcon
              sx={{ fontSize: 14, color: "#7d8c97", flexShrink: 0 }}
            />
            <Typography sx={{ ...wrap, fontSize: 12.5, color: "#647885" }}>
              {patient.phone || "—"}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

function AccountBadge({ patient }) {
  const status = patient.account_status;
  const tone =
    status === "ACTIVE"
      ? "green"
      : status === "SUSPENDED"
        ? "amber"
        : status === "DEACTIVATED"
          ? "red"
          : "neutral";
  return <SoftBadge label={status} tone={tone} />;
}

function VerificationBadge({ patient }) {
  return (
    <SoftBadge
      label={patient.email_verified ? "Verified" : "Unverified"}
      tone={patient.email_verified ? "green" : "amber"}
      icon={
        patient.email_verified ? (
          <CheckCircleOutlinedIcon />
        ) : (
          <EmailOutlinedIcon />
        )
      }
    />
  );
}

const directoryColumns =
  "minmax(0, 2.4fr) minmax(105px, 1fr) minmax(115px, 1fr) minmax(158px, 1.25fr)";
const directoryRow = {
  display: "grid",
  gridTemplateColumns: directoryColumns,
  alignItems: "center",
  columnGap: 2.5,
  px: { xs: 2, sm: 3 },
  "@container patients (max-width: 859px)": {
    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
    rowGap: 1.5,
  },
  "@container patients (min-width: 620px) and (max-width: 859px)": {
    gridTemplateColumns: "minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1fr)",
  },
};
const mobileLabel = {
  display: "none",
  fontSize: 11,
  fontWeight: 650,
  color: "#647885",
  mb: 0.5,
  "@container patients (max-width: 859px)": { display: "block" },
};

export default function Patients() {
  const { user } = useAuth();

  const canRegister = user.role === "RECEPTIONIST";

  const [patients, setPatients] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState("");
  const [lookingUp, setLookingUp] = useState(false);

  const [historyPatient, setHistoryPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState("");

  // Retrieve clinic patients
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(endpoint);

      setPatients(response.data.patients);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to retrieve patients.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Open registration dialog
  function handleAdd() {
    setForm({ ...emptyForm });
    setFormError("");
    setOpen(true);
  }

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  // Register patient
  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setFormError("");

    try {
      const response = await api.post(endpoint, form);

      setSuccess(response.data.message);
      setOpen(false);
      setForm({ ...emptyForm });

      await loadData();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to register patient.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Open existing patient lookup
  function handleOpenLookup() {
    setLookupEmail("");
    setLookupResult(null);
    setLookupError("");
    setLookupOpen(true);
  }

  // Find existing patient
  async function handleLookup(e) {
    e.preventDefault();

    setLookingUp(true);
    setLookupError("");
    setLookupResult(null);

    try {
      const response = await api.post(`${endpoint}/lookup`, {
        email: lookupEmail,
      });

      setLookupResult(response.data.patient);
    } catch (err) {
      setLookupError(err.response?.data?.message || "Unable to find patient.");
    } finally {
      setLookingUp(false);
    }
  }

  // View appointment history
  async function handleHistory(patient) {
    setHistoryPatient(patient);
    setHistory([]);
    setHistoryError("");
    setLoadingHistory(true);

    try {
      const response = await api.get(`${endpoint}/${patient.id}/appointments`);

      setHistory(response.data.appointments);
    } catch (err) {
      setHistoryError(
        err.response?.data?.message ||
          "Unable to retrieve appointment history.",
      );
    } finally {
      setLoadingHistory(false);
    }
  }

  // Search and filter
  const filteredPatients = patients.filter((patient) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      patient.full_name,
      patient.email,
      patient.phone,
    ].some((value) => (value || "").toLowerCase().includes(query));

    const matchesStatus =
      statusFilter === "ALL" || patient.account_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statistics = [
    {
      label: "Total Patients",
      value: patients.length,
      color: teal,
      tint: "#e3f1f3",
      Icon: PersonOutlinedIcon,
    },
    {
      label: "Verified Patients",
      value: patients.filter((p) => p.email_verified).length,
      color: "#2e7d50",
      tint: "#e8f5ed",
      Icon: CheckCircleOutlinedIcon,
    },
    {
      label: "Unverified Patients",
      value: patients.filter((p) => !p.email_verified).length,
      color: "#9a650b",
      tint: "#fff4df",
      Icon: EmailOutlinedIcon,
    },
  ];

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "patients",
        minWidth: 0,
      }}
    >
      <Stack spacing={{ xs: 2, sm: 3 }} sx={{ minWidth: 0 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box sx={{ flex: "1 1 280px", minWidth: 0 }}>
            <Typography
              sx={{
                color: teal,
                fontSize: 11,
                letterSpacing: 1.2,
                fontWeight: 700,
                mb: 0.6,
              }}
            >
              EMedicare /{" "}
              {canRegister ? "RECEPTIONIST PORTAL" : "CLINIC ADMIN PORTAL"}
            </Typography>
            <Typography
              component="h1"
              variant="h4"
              sx={{
                fontSize: { xs: "1.55rem", sm: "1.9rem" },
                fontWeight: 750,
                color: "#1b2a36",
                lineHeight: 1.25,
              }}
            >
              Patient Management
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.8 }}>
              View and manage patients associated with your clinic.
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              gap: 1.25,
              flexWrap: "wrap",
              alignItems: "center",
              "@container patients (max-width: 480px)": {
                width: "100%",
                "& > button": { flex: "1 1 100%" },
              },
            }}
          >
            <Button
              variant="outlined"
              startIcon={<SearchIcon />}
              onClick={handleOpenLookup}
              sx={{ ...outlineButton, px: 2 }}
            >
              Find Existing Patient
            </Button>
            {canRegister && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAdd}
                disabled={saving}
                sx={primaryButton}
              >
                Register Patient
              </Button>
            )}
          </Box>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: { xs: 1.25, sm: 2 },
            "@container patients (max-width: 520px)": {
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              "& > :first-child": { gridColumn: "1 / -1" },
            },
          }}
        >
          {statistics.map(({ label, value, color, tint, Icon }) => (
            <Paper
              key={label}
              variant="outlined"
              sx={{
                ...panel,
                p: { xs: 1.75, sm: 2.5 },
                position: "relative",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 1,
                  "@container patients (max-width: 360px)": {
                    flexDirection: "column-reverse",
                    gap: 0.75,
                  },
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#526775",
                      lineHeight: 1.4,
                      overflowWrap: "break-word",
                    }}
                  >
                    {label}
                  </Typography>
                  <Typography
                    sx={{
                      mt: 1,
                      fontSize: { xs: 30, sm: 35 },
                      lineHeight: 1.1,
                      fontWeight: 750,
                      color,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {loading || error ? "—" : value}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: "12px",
                    bgcolor: tint,
                    color,
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                    "@container patients (max-width: 520px)": {
                      width: 32,
                      height: 32,
                      borderRadius: "9px",
                    },
                  }}
                >
                  <Icon sx={{ fontSize: { xs: 19, sm: 23 } }} />
                </Box>
              </Box>
            </Paper>
          ))}
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        <Paper variant="outlined" sx={{ ...panel, overflow: "hidden" }}>
          <Stack spacing={2} sx={{ p: { xs: 2, sm: 3 } }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                  <Box
                    sx={{
                      width: 4,
                      height: 20,
                      bgcolor: teal,
                      borderRadius: "3px",
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    component="h2"
                    sx={{ fontSize: 18, fontWeight: 700, color: "#1b2a36" }}
                  >
                    Patient Directory
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: 13, color: "#647885", mt: 0.5 }}>
                  {loading
                    ? "Loading patients…"
                    : `${filteredPatients.length} of ${patients.length} patients`}
                </Typography>
              </Box>
              <Button
                variant="outlined"
                onClick={loadData}
                disabled={loading}
                aria-label="Refresh patients"
                title="Refresh patients"
                sx={{
                  ...outlineButton,
                  minWidth: 42,
                  width: 42,
                  px: 0,
                  flexShrink: 0,
                }}
              >
                <RefreshIcon fontSize="small" />
              </Button>
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) minmax(160px, 240px)",
                gap: 2,
                "@container patients (max-width: 540px)": {
                  gridTemplateColumns: "1fr",
                  gap: 1.5,
                },
              }}
            >
              <Field
                label="Search patients"
                placeholder="Name, email or phone"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: "#7d8c97", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  id="patients-status-label"
                  sx={{ ...labelStyle, display: "block", mb: 0.75 }}
                >
                  Account Status
                </Typography>
                <TextField
                  select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  slotProps={{ select: { labelId: "patients-status-label" } }}
                  size="small"
                  fullWidth
                  sx={{
                    ...fieldStyle,
                    "& .MuiOutlinedInput-root": {
                      ...fieldStyle["& .MuiOutlinedInput-root"],
                      minHeight: 46,
                    },
                  }}
                >
                  <MenuItem value="ALL">All Statuses</MenuItem>
                  <MenuItem value="ACTIVE">Active</MenuItem>
                  <MenuItem value="SUSPENDED">Suspended</MenuItem>
                  <MenuItem value="DEACTIVATED">Deactivated</MenuItem>
                </TextField>
              </Box>
            </Box>
          </Stack>

          {loading ? (
            <Stack
              alignItems="center"
              spacing={1.5}
              sx={{ p: 5, borderTop: `1px solid ${border}` }}
            >
              <CircularProgress size={30} sx={{ color: teal }} />
              <Typography variant="body2" color="text.secondary">
                Loading patients…
              </Typography>
            </Stack>
          ) : filteredPatients.length === 0 ? (
            <Stack
              spacing={1}
              alignItems="center"
              textAlign="center"
              sx={{ p: 5, borderTop: `1px solid ${border}` }}
            >
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: "14px",
                  bgcolor: "#e3f1f3",
                  color: teal,
                  display: "grid",
                }}
              >
                <PersonOutlinedIcon sx={{ fontSize: 34 }} />
              </Box>
              <Typography fontWeight={700} color="#1b2a36">
                {error ? "Unable to display patients." : "No patients found."}
              </Typography>
              {!error && (
                <Typography variant="body2" color="text.secondary">
                  Try a different search or account status.
                </Typography>
              )}
            </Stack>
          ) : (
            <>
              <Box
                aria-hidden="true"
                sx={{
                  ...directoryRow,
                  py: 1.4,
                  bgcolor: "#f3f7f8",
                  borderTop: `1px solid ${border}`,
                  borderBottom: `1px solid ${border}`,
                  "& > *": { fontSize: 12, fontWeight: 700, color: "#3d5260" },
                  "@container patients (max-width: 859px)": { display: "none" },
                }}
              >
                <Typography>Patient &amp; contact</Typography>
                <Typography>Account status</Typography>
                <Typography>Email verification</Typography>
                <Typography textAlign="right">Actions</Typography>
              </Box>
              <Box
                component="ul"
                aria-label="Patient directory"
                sx={{
                  listStyle: "none",
                  p: 0,
                  m: 0,
                  "@container patients (max-width: 859px)": {
                    borderTop: `1px solid ${border}`,
                  },
                }}
              >
                {filteredPatients.map((patient) => (
                  <Box
                    component="li"
                    key={patient.id}
                    sx={{
                      ...directoryRow,
                      py: { xs: 2, sm: 2.25 },
                      borderBottom: `1px solid ${border}`,
                      "&:last-child": { borderBottom: 0 },
                      transition: "background-color .15s ease",
                      "&:hover": { bgcolor: "#f8fbfc" },
                    }}
                  >
                    <Box
                      sx={{
                        minWidth: 0,
                        "@container patients (max-width: 859px)": {
                          gridColumn: "1 / -1",
                        },
                        "@container patients (min-width: 620px) and (max-width: 859px)":
                          {
                            gridColumn: "1",
                            gridRow: "span 2",
                            alignSelf: "start",
                          },
                      }}
                    >
                      <PatientIdentity patient={patient} showPhone />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={mobileLabel}>Account status</Typography>
                      <AccountBadge patient={patient} />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={mobileLabel}>
                        Email verification
                      </Typography>
                      <VerificationBadge patient={patient} />
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        minWidth: 0,
                        "@container patients (max-width: 859px)": {
                          gridColumn: "1 / -1",
                          borderTop: `1px solid ${border}`,
                          pt: 1.25,
                        },
                        "@container patients (min-width: 620px) and (max-width: 859px)":
                          { gridColumn: "2 / -1", borderTop: 0, pt: 0 },
                        "@container patients (max-width: 420px)": {
                          "& > button": { width: "100%" },
                        },
                      }}
                    >
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<CalendarMonthIcon />}
                        onClick={() => handleHistory(patient)}
                        sx={{
                          ...outlineButton,
                          minHeight: 38,
                          px: 1.3,
                          fontSize: 12.5,
                          lineHeight: 1.4,
                          whiteSpace: "normal",
                          "& .MuiButton-startIcon": { mr: 0.7 },
                        }}
                      >
                        Appointment History
                      </Button>
                    </Box>
                  </Box>
                ))}
              </Box>
            </>
          )}
        </Paper>

        <Dialog
          open={open}
          onClose={() => {
            if (!saving) setOpen(false);
          }}
          sx={dialogStyle}
          fullWidth
          maxWidth="sm"
        >
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: "flex", flexDirection: "column", minHeight: 0 }}
          >
            <DialogTitle>
              Register Patient
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Create a patient account for your clinic.
              </Typography>
            </DialogTitle>

            <DialogContent dividers>
              <Stack spacing={2.5}>
                {formError && <Alert severity="error">{formError}</Alert>}

                <Typography
                  sx={{ ...labelStyle, fontSize: 15, color: "#1b2a36" }}
                >
                  Personal information
                </Typography>
                <Field
                  label="Full Name"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                  fullWidth
                />

                <Field
                  label="Email Address"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  fullWidth
                />

                <Field
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  fullWidth
                />

                <Typography
                  sx={{
                    ...labelStyle,
                    fontSize: 15,
                    color: "#1b2a36",
                    pt: 1.5,
                    borderTop: `1px solid ${border}`,
                  }}
                >
                  Account setup
                </Typography>
                <Field
                  label="Initial Password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  helperText="Minimum 8 characters with letters and numbers"
                  required
                  fullWidth
                />

                <Alert severity="info">
                  The patient must verify their email address before logging in
                  using the registered credentials.
                </Alert>
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setOpen(false)} disabled={saving}>
                Cancel
              </Button>

              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? "Registering..." : "Register Patient"}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>

        <Dialog
          open={lookupOpen}
          onClose={() => {
            if (!lookingUp) setLookupOpen(false);
          }}
          sx={dialogStyle}
          fullWidth
          maxWidth="sm"
        >
          <Box
            component="form"
            onSubmit={handleLookup}
            sx={{ display: "flex", flexDirection: "column", minHeight: 0 }}
          >
            <DialogTitle>
              Find Existing Patient
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Search for a registered account before creating a new one.
              </Typography>
            </DialogTitle>

            <DialogContent dividers>
              <Stack spacing={2.5}>
                <Typography color="text.secondary">
                  Enter the patient's exact registered email address.
                </Typography>

                {lookupError && <Alert severity="error">{lookupError}</Alert>}

                <Field
                  label="Patient Email"
                  type="email"
                  value={lookupEmail}
                  onChange={(e) => {
                    setLookupEmail(e.target.value);
                    setLookupResult(null);
                    setLookupError("");
                  }}
                  disabled={lookingUp}
                  required
                  fullWidth
                />

                {lookupResult && (
                  <Paper
                    variant="outlined"
                    sx={{ ...panel, p: 2, bgcolor: "#f5fafb" }}
                  >
                    <Stack spacing={1.5}>
                      <PatientIdentity patient={lookupResult} />

                      <Box>
                        <SoftBadge
                          label="Active and Verified"
                          tone="green"
                          icon={<CheckCircleOutlinedIcon />}
                        />
                      </Box>

                      <Alert severity="success">
                        This patient already has an account.
                      </Alert>
                    </Stack>
                  </Paper>
                )}
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setLookupOpen(false)} disabled={lookingUp}>
                Close
              </Button>

              <Button type="submit" variant="contained" disabled={lookingUp}>
                {lookingUp ? "Searching..." : "Find Patient"}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>

        <Dialog
          open={Boolean(historyPatient)}
          onClose={() => {
            if (!loadingHistory) setHistoryPatient(null);
          }}
          sx={dialogStyle}
          fullWidth
          maxWidth="md"
        >
          <DialogTitle>
            Appointment History
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5, ...wrap }}
            >
              {historyPatient?.full_name}
            </Typography>
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2}>
              <Alert severity="info">
                Only appointments associated with your clinic are displayed.
              </Alert>

              {historyError && <Alert severity="error">{historyError}</Alert>}

              {loadingHistory ? (
                <Box sx={{ p: 3, textAlign: "center" }}>
                  <CircularProgress />
                </Box>
              ) : (
                <>
                  {history.length === 0 && !historyError && (
                    <Alert severity="info">
                      This patient has no appointments at your clinic.
                    </Alert>
                  )}

                  {history.map((appointment) => {
                    const schedule = appointment.doctor_schedules;

                    return (
                      <Paper
                        key={appointment.id}
                        variant="outlined"
                        sx={{ ...panel, p: { xs: 1.75, sm: 2 } }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 1.5,
                            minWidth: 0,
                          }}
                        >
                          <Avatar
                            sx={{
                              bgcolor: "#e3f1f3",
                              color: teal,
                              width: 40,
                              height: 40,
                              borderRadius: "11px",
                              flexShrink: 0,
                            }}
                          >
                            <CalendarMonthIcon fontSize="small" />
                          </Avatar>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "flex-start",
                                flexWrap: "wrap",
                                gap: 1,
                              }}
                            >
                              <Typography
                                fontWeight={700}
                                color="#1b2a36"
                                sx={wrap}
                              >
                                {
                                  schedule.doctor_clinics.doctors.users
                                    .full_name
                                }
                              </Typography>
                              <SoftBadge
                                label={appointment.status.replace("_", " ")}
                                tone={
                                  {
                                    warning: "amber",
                                    success: "green",
                                    primary: "teal",
                                    error: "red",
                                    default: "neutral",
                                  }[statusColors[appointment.status]] ||
                                  "neutral"
                                }
                              />
                            </Box>
                            <Typography
                              variant="body2"
                              color="#3d5260"
                              sx={{ mt: 0.5, ...wrap }}
                            >
                              {schedule.services.name}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mt: 0.25 }}
                            >
                              {schedule.services.consultation_type === "ONLINE"
                                ? "Online Consultation"
                                : "In-Person Consultation"}
                            </Typography>
                            <Box
                              sx={{
                                mt: 1,
                                pt: 1,
                                borderTop: `1px solid ${border}`,
                              }}
                            >
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 650,
                                  color: darkTeal,
                                  ...wrap,
                                }}
                              >
                                {formatDate(schedule.start_time)}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      </Paper>
                    );
                  })}
                </>
              )}
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() => setHistoryPatient(null)}
              disabled={loadingHistory}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={Boolean(success)}
          autoHideDuration={6000}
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
