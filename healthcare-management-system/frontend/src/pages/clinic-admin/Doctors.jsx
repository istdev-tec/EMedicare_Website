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
import PersonAddIcon from "@mui/icons-material/PersonAdd";

import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import SearchIcon from "@mui/icons-material/Search";

import api from "../../api/axios";

const emptyForm = {
  full_name: "",
  email: "",
  phone: "",
  password: "",
  specialization_id: "",
  medical_license: "",
  qualifications: "",
  experience_years: "0",
  bio: "",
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

function DoctorIdentity({ user, isShared }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
      <Avatar
        sx={{
          width: 46,
          height: 46,
          flexShrink: 0,
          bgcolor: colors.tint,
          color: colors.accentDark,
          fontSize: 17,
          fontWeight: 700,
          borderRadius: "12px",
        }}
      >
        {user.full_name.charAt(0).toUpperCase()}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: 15,
            fontWeight: 700,
            color: colors.text,
            overflowWrap: "anywhere",
          }}
        >
          {user.full_name}
        </Typography>
        <Typography
          sx={{ fontSize: 13, color: colors.muted, overflowWrap: "anywhere" }}
        >
          {user.email}
        </Typography>
        {isShared && (
          <Box sx={{ mt: 0.75 }}>
            <StatusBadge label="Shared Doctor" tone="teal" />
          </Box>
        )}
      </Box>
    </Box>
  );
}

function DoctorActions({
  assignment,
  isShared,
  isSuperAdmin,
  saving,
  onEdit,
  onStatus,
  compact = false,
}) {
  const active = assignment.status === "ACTIVE";
  return (
    <Box
      sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}
    >
      <Button
        size="small"
        variant="outlined"
        disabled={saving || (isShared && !isSuperAdmin)}
        onClick={() => onEdit(assignment)}
        sx={{
          ...outlineButtonSx,
          minHeight: compact ? 36 : 44,
          px: 1.5,
          fontSize: 13,
          flex: compact ? "0 0 auto" : "1 1 80px",
        }}
      >
        Edit
      </Button>
      <Button
        size="small"
        variant="outlined"
        disabled={saving}
        color={active ? "error" : "success"}
        onClick={() => onStatus(assignment)}
        sx={{
          ...buttonBase,
          minHeight: compact ? 36 : 44,
          px: 1.5,
          fontSize: 13,
          flex: compact ? "0 0 auto" : "1 1 110px",
        }}
      >
        {active ? "Deactivate" : "Activate"}
      </Button>
    </Box>
  );
}

function Detail({ label, children }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontSize: 12, color: colors.muted, mb: 0.5 }}>
        {label}
      </Typography>
      <Box
        sx={{
          fontSize: 14,
          fontWeight: 600,
          color: colors.text,
          overflowWrap: "anywhere",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

export default function Doctors({
  endpoint = "/clinic-admin/doctors",
  isSuperAdmin = false,
}) {
  const [assignments, setAssignments] = useState([]);
  const [specializations, setSpecializations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [specializationFilter, setSpecializationFilter] = useState("ALL");

  const [mode, setMode] = useState(null);
  const [editingAssignment, setEditingAssignment] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve doctors and specializations
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(endpoint);

      setAssignments(response.data.assignments);
      setSpecializations(response.data.specializations);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to retrieve doctors.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Open registration dialog
  function handleAdd() {
    setMode("create");
    setEditingAssignment(null);
    setForm({ ...emptyForm });
    setFormError("");
  }

  // Open existing doctor assignment dialog
  function handleAssign() {
    setMode("assign");
    setEditingAssignment(null);
    setForm({ ...emptyForm });
    setFormError("");
  }

  // Open editing dialog
  function handleEdit(assignment) {
    const doctor = assignment.doctors;
    const user = doctor.users;

    setEditingAssignment(assignment);
    setMode("edit");

    setForm({
      full_name: user.full_name,
      email: user.email,
      phone: user.phone || "",
      password: "",
      specialization_id: doctor.specialization_id,
      medical_license: doctor.medical_license || "",
      qualifications: doctor.qualifications || "",
      experience_years: String(doctor.experience_years ?? 0),
      bio: doctor.bio || "",
    });

    setFormError("");
  }

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  // Register, assign or update doctor
  async function handleSubmit(e) {
    e.preventDefault();

    setFormError("");
    setSaving(true);

    try {
      let response;

      if (mode === "assign") {
        response = await api.post(`${endpoint}/assign`, {
          email: form.email,
        });
      } else {
        const profile = {
          full_name: form.full_name,
          phone: form.phone,
          specialization_id: form.specialization_id,
          medical_license: form.medical_license,
          qualifications: form.qualifications,
          experience_years: Number(form.experience_years),
          bio: form.bio,
        };

        if (mode === "edit") {
          response = await api.patch(
            `${endpoint}/${editingAssignment.id}/profile`,
            profile,
          );
        } else {
          response = await api.post(endpoint, {
            ...profile,
            email: form.email,
            password: form.password,
          });
        }
      }

      setSuccess(response.data.message);
      setMode(null);
      setForm({ ...emptyForm });

      await loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || "Unable to save doctor.");
    } finally {
      setSaving(false);
    }
  }

  // Change clinic assignment status
  async function handleStatus(assignment) {
    const newStatus = assignment.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const action = newStatus === "ACTIVE" ? "activate" : "deactivate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} this doctor at your clinic?`,
      )
    ) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await api.patch(`${endpoint}/${assignment.id}/status`, {
        status: newStatus,
      });

      setSuccess(response.data.message);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update doctor status.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Search and filter
  const filteredAssignments = assignments.filter((assignment) => {
    const doctor = assignment.doctors;
    const user = doctor.users;
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      user.full_name,
      user.email,
      doctor.specializations.name,
      doctor.medical_license,
    ].some((value) => (value || "").toLowerCase().includes(query));

    const matchesSpecialization =
      specializationFilter === "ALL" ||
      doctor.specialization_id === specializationFilter;

    return matchesSearch && matchesSpecialization;
  });

  const statistics = [
    {
      label: "Total Doctors",
      value: assignments.length,
      tone: "teal",
      icon: PersonOutlinedIcon,
    },
    {
      label: "Active Assignments",
      value: assignments.filter((item) => item.status === "ACTIVE").length,
      tone: "green",
      icon: CheckCircleOutlinedIcon,
    },
    {
      label: "Inactive Assignments",
      value: assignments.filter((item) => item.status === "INACTIVE").length,
      tone: "red",
      icon: CancelOutlinedIcon,
    },
  ];

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "doctorManagement",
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
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box sx={{ flex: "1 1 280px", minWidth: 0 }}>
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
              EMedicare /{" "}
              {isSuperAdmin ? "Super Admin Portal" : "Clinic Admin Portal"}
            </Typography>
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: 25, sm: 30 },
                lineHeight: 1.2,
                letterSpacing: "-.025em",
                fontWeight: 700,
              }}
            >
              Doctor Management
            </Typography>
            <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
              {isSuperAdmin
                ? "Register and manage doctors assigned to the selected clinic."
                : "Register and manage doctors assigned to your clinic."}
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1,
              width: "100%",
              "@container doctorManagement (min-width: 730px)": {
                width: "auto",
              },
            }}
          >
            <Button
              variant="outlined"
              startIcon={<PersonAddIcon />}
              onClick={handleAssign}
              disabled={saving}
              sx={{
                ...outlineButtonSx,
                flex: "1 1 155px",
                whiteSpace: "normal",
                "@container doctorManagement (min-width: 730px)": {
                  flex: "0 0 auto",
                },
              }}
            >
              Assign Existing Doctor
            </Button>
            <Button
              variant="contained"
              disableElevation
              startIcon={<AddIcon />}
              onClick={handleAdd}
              disabled={saving}
              sx={{
                ...primaryButtonSx,
                flex: "1 1 140px",
                whiteSpace: "normal",
                "@container doctorManagement (min-width: 730px)": {
                  flex: "0 0 auto",
                },
              }}
            >
              Register Doctor
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: { xs: 1.25, sm: 2 },
            "@container doctorManagement (min-width: 560px)": {
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            },
          }}
        >
          {statistics.map((item, index) => {
            const Icon = item.icon;
            const tone = badgeTones[item.tone];
            return (
              <Paper
                key={item.label}
                variant="outlined"
                sx={{
                  ...cardSx,
                  p: { xs: 1.75, sm: 2.5 },
                  gridColumn: index === 0 ? "1 / -1" : "auto",
                  "@container doctorManagement (min-width: 560px)": {
                    gridColumn: "auto",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: { xs: 1, sm: 2 },
                    "@container doctorManagement (max-width: 559px)": {
                      flexDirection: index === 0 ? "row" : "column",
                      alignItems: "flex-start",
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "grid",
                      placeItems: "center",
                      width: { xs: 42, sm: 54 },
                      height: { xs: 42, sm: 54 },
                      borderRadius: "14px",
                      bgcolor: tone.bg,
                      color: tone.fg,
                      flexShrink: 0,
                    }}
                  >
                    <Icon sx={{ fontSize: { xs: 23, sm: 27 } }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: colors.label,
                        lineHeight: 1.4,
                      }}
                    >
                      {item.label}
                    </Typography>
                    <Typography
                      sx={{
                        mt: 0.5,
                        fontSize: { xs: 27, sm: 32 },
                        fontWeight: 700,
                        lineHeight: 1.1,
                        color: colors.text,
                      }}
                    >
                      {loading ? "—" : item.value}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            );
          })}
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        <Paper variant="outlined" sx={{ ...cardSx, overflow: "hidden" }}>
          <Box
            sx={{
              p: { xs: 2, sm: 2.75 },
              borderBottom: `1px solid ${colors.border}`,
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.25,
                mb: 2.25,
              }}
            >
              <SectionHeading
                title="Doctor Directory"
                description="Search and manage doctors assigned to this clinic."
              />
              {!loading && (
                <StatusBadge
                  label={`${filteredAssignments.length} ${filteredAssignments.length === 1 ? "doctor" : "doctors"} found`}
                  tone="teal"
                />
              )}
            </Box>
            <Box
              sx={{
                display: "grid",
                gap: 1.75,
                gridTemplateColumns: "minmax(0, 1fr)",
                "@container doctorManagement (min-width: 530px)": {
                  gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 1fr)",
                },
              }}
            >
              <Field
                label="Search doctors"
                placeholder="Name, email, specialization or license"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon
                          sx={{ color: colors.muted, fontSize: 21 }}
                        />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Field
                select
                label="Specialization"
                value={specializationFilter}
                onChange={(e) => setSpecializationFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Specializations</MenuItem>
                {specializations.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </Field>
            </Box>
          </Box>

          {loading ? (
            <Box sx={{ p: 5, textAlign: "center" }}>
              <CircularProgress sx={{ color: colors.accent }} />
            </Box>
          ) : filteredAssignments.length === 0 ? (
            <Box
              sx={{
                m: { xs: 1.5, sm: 2 },
                p: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 1,
                border: `1px dashed ${colors.border}`,
                borderRadius: "12px",
                bgcolor: colors.fieldBg,
              }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "13px",
                  color: colors.accent,
                  bgcolor: colors.tint,
                }}
              >
                <PersonOutlinedIcon />
              </Box>
              <Typography fontWeight={700}>No doctors found.</Typography>
              <Typography sx={{ fontSize: 13, color: colors.muted }}>
                {error
                  ? "Doctor information could not be loaded."
                  : "Try another search or select a different specialization."}
              </Typography>
            </Box>
          ) : (
            <>
              <TableContainer
                sx={{
                  display: "none",
                  "@container doctorManagement (min-width: 980px)": {
                    display: "block",
                  },
                }}
              >
                <Table
                  sx={{
                    minWidth: 940,
                    "& .MuiTableCell-root": {
                      borderColor: "#e6ecef",
                      px: 2,
                      py: 2.25,
                      fontSize: 14,
                      verticalAlign: "middle",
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
                      <TableCell sx={{ width: "30%" }}>Doctor</TableCell>
                      <TableCell sx={{ width: "23%" }}>
                        Professional Details
                      </TableCell>
                      <TableCell>Account &amp; Email</TableCell>
                      <TableCell>Assignment</TableCell>
                      <TableCell sx={{ minWidth: 178 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredAssignments.map((assignment) => {
                      const doctor = assignment.doctors;
                      const user = doctor.users;
                      const isShared = doctor._count.doctor_clinics > 1;
                      return (
                        <TableRow key={assignment.id} hover>
                          <TableCell>
                            <DoctorIdentity user={user} isShared={isShared} />
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontSize: 14,
                                fontWeight: 600,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {doctor.specializations.name}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: 13,
                                color: colors.muted,
                                mt: 0.4,
                              }}
                            >
                              {doctor.experience_years ?? 0} years of experience
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "flex-start",
                                gap: 0.75,
                              }}
                            >
                              <StatusBadge
                                label={user.account_status}
                                tone={
                                  user.account_status === "ACTIVE"
                                    ? "green"
                                    : "amber"
                                }
                              />
                              <Box
                                sx={{
                                  display: "flex",
                                  gap: 0.6,
                                  alignItems: "center",
                                  color: user.email_verified
                                    ? badgeTones.green.fg
                                    : badgeTones.amber.fg,
                                }}
                              >
                                {user.email_verified ? (
                                  <CheckCircleOutlinedIcon
                                    sx={{ fontSize: 16 }}
                                  />
                                ) : (
                                  <CancelOutlinedIcon sx={{ fontSize: 16 }} />
                                )}
                                <Typography sx={{ fontSize: 12.5 }}>
                                  {user.email_verified
                                    ? "Email verified"
                                    : "Email unverified"}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <StatusBadge
                              label={assignment.status}
                              tone={
                                assignment.status === "ACTIVE"
                                  ? "green"
                                  : "neutral"
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <DoctorActions
                              compact
                              assignment={assignment}
                              isShared={isShared}
                              isSuperAdmin={isSuperAdmin}
                              saving={saving}
                              onEdit={handleEdit}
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
                  gridTemplateColumns: "minmax(0, 1fr)",
                  gap: 1.5,
                  p: { xs: 1.5, sm: 2 },
                  "@container doctorManagement (min-width: 620px)": {
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  },
                  "@container doctorManagement (min-width: 980px)": {
                    display: "none",
                  },
                }}
              >
                {filteredAssignments.map((assignment) => {
                  const doctor = assignment.doctors;
                  const user = doctor.users;
                  const isShared = doctor._count.doctor_clinics > 1;
                  return (
                    <Paper
                      key={assignment.id}
                      variant="outlined"
                      sx={{
                        borderColor: colors.border,
                        borderRadius: "12px",
                        bgcolor: "#fff",
                        p: 2,
                        minWidth: 0,
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.75,
                      }}
                    >
                      <DoctorIdentity user={user} isShared={isShared} />
                      <Divider sx={{ borderColor: colors.border }} />
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                          gap: 1.75,
                          "@container doctorManagement (max-width: 290px)": {
                            gridTemplateColumns: "minmax(0, 1fr)",
                          },
                        }}
                      >
                        <Detail label="Specialization">
                          {doctor.specializations.name}
                        </Detail>
                        <Detail label="Experience">
                          {doctor.experience_years ?? 0} years
                        </Detail>
                        <Detail label="Email Verification">
                          <StatusBadge
                            label={
                              user.email_verified ? "Verified" : "Unverified"
                            }
                            tone={user.email_verified ? "green" : "amber"}
                          />
                        </Detail>
                        <Detail label="Account Status">
                          <StatusBadge
                            label={user.account_status}
                            tone={
                              user.account_status === "ACTIVE"
                                ? "green"
                                : "amber"
                            }
                          />
                        </Detail>
                        <Detail label="Assignment Status">
                          <StatusBadge
                            label={assignment.status}
                            tone={
                              assignment.status === "ACTIVE"
                                ? "green"
                                : "neutral"
                            }
                          />
                        </Detail>
                      </Box>
                      <Box
                        sx={{
                          mt: "auto",
                          pt: 1.5,
                          borderTop: `1px solid ${colors.border}`,
                        }}
                      >
                        <DoctorActions
                          assignment={assignment}
                          isShared={isShared}
                          isSuperAdmin={isSuperAdmin}
                          saving={saving}
                          onEdit={handleEdit}
                          onStatus={handleStatus}
                        />
                      </Box>
                    </Paper>
                  );
                })}
              </Box>
            </>
          )}
        </Paper>
      </Stack>

      <Dialog
        open={Boolean(mode)}
        onClose={() => {
          if (!saving) setMode(null);
        }}
        fullWidth
        maxWidth={mode === "assign" ? "sm" : "md"}
        slotProps={{
          paper: {
            sx: {
              borderRadius: "18px",
              m: { xs: 1.5, sm: 4 },
              width: { xs: "calc(100% - 24px)", sm: "calc(100% - 64px)" },
              maxHeight: { xs: "calc(100% - 24px)", sm: "calc(100% - 64px)" },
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
            overflow: "hidden",
          }}
        >
          <DialogTitle
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
              background: "linear-gradient(120deg, #e3f1f3, #f9fbfc)",
              color: colors.text,
            }}
          >
            <Typography
              component="span"
              sx={{
                display: "block",
                fontSize: 11,
                letterSpacing: ".08em",
                fontWeight: 700,
                color: colors.accent,
                textTransform: "uppercase",
                mb: 0.5,
              }}
            >
              EMedicare / Doctor Management
            </Typography>
            <Typography
              component="span"
              sx={{
                display: "block",
                fontSize: 21,
                fontWeight: 700,
                lineHeight: 1.25,
              }}
            >
              {mode === "assign"
                ? "Assign Existing Doctor"
                : mode === "edit"
                  ? "Edit Doctor"
                  : "Register Doctor"}
            </Typography>
          </DialogTitle>
          <DialogContent
            dividers
            sx={{ p: { xs: 2, sm: 3 }, borderColor: colors.border }}
          >
            <Stack spacing={2.5}>
              {formError && <Alert severity="error">{formError}</Alert>}
              {mode === "assign" ? (
                <>
                  <Alert
                    severity="info"
                    sx={{
                      bgcolor: colors.tint,
                      color: colors.accentDark,
                      "& .MuiAlert-icon": { color: colors.accent },
                    }}
                  >
                    Enter the registered email address of an existing, verified
                    doctor.
                  </Alert>
                  <Field
                    label="Doctor Email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </>
              ) : (
                <>
                  <Box
                    sx={{
                      border: `1px solid ${colors.border}`,
                      borderRadius: "12px",
                      p: { xs: 1.75, sm: 2.25 },
                    }}
                  >
                    <Stack spacing={2}>
                      <SectionHeading
                        title="Account Information"
                        description="Enter the doctor's contact and account details."
                      />
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: {
                            xs: "1fr",
                            sm: "repeat(2, minmax(0, 1fr))",
                          },
                          gap: 1.75,
                        }}
                      >
                        <Field
                          label="Full Name"
                          name="full_name"
                          value={form.full_name}
                          onChange={handleChange}
                          required
                        />
                        <Field
                          label="Email Address"
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={handleChange}
                          disabled={mode === "edit"}
                          required
                        />
                        <Field
                          label="Phone Number"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                        />
                        {mode === "create" && (
                          <Field
                            label="Initial Password"
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            helperText="Minimum 8 characters with letters and numbers"
                            autoComplete="new-password"
                            required
                          />
                        )}
                      </Box>
                    </Stack>
                  </Box>
                  <Box
                    sx={{
                      border: `1px solid ${colors.border}`,
                      borderRadius: "12px",
                      p: { xs: 1.75, sm: 2.25 },
                    }}
                  >
                    <Stack spacing={2}>
                      <SectionHeading
                        title="Professional Information"
                        description="Add medical credentials and professional background."
                      />
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: {
                            xs: "1fr",
                            sm: "repeat(2, minmax(0, 1fr))",
                          },
                          gap: 1.75,
                        }}
                      >
                        <Field
                          select
                          label="Specialization"
                          name="specialization_id"
                          value={form.specialization_id}
                          onChange={handleChange}
                          required
                        >
                          {specializations.map((item) => (
                            <MenuItem key={item.id} value={item.id}>
                              {item.name}
                            </MenuItem>
                          ))}
                        </Field>
                        <Field
                          label="Medical License Number"
                          name="medical_license"
                          value={form.medical_license}
                          onChange={handleChange}
                        />
                        <Field
                          label="Qualifications"
                          name="qualifications"
                          value={form.qualifications}
                          onChange={handleChange}
                        />
                        <Field
                          label="Years of Experience"
                          name="experience_years"
                          type="number"
                          value={form.experience_years}
                          onChange={handleChange}
                          slotProps={{
                            htmlInput: { min: 0, max: 80, step: 1 },
                          }}
                          required
                        />
                      </Box>
                      <Field
                        label="Biography"
                        name="bio"
                        value={form.bio}
                        onChange={handleChange}
                        multiline
                        rows={3}
                      />
                    </Stack>
                  </Box>
                  {mode === "create" && (
                    <Alert
                      severity="info"
                      sx={{
                        bgcolor: colors.tint,
                        color: colors.accentDark,
                        "& .MuiAlert-icon": { color: colors.accent },
                      }}
                    >
                      The doctor must verify their email before logging in.
                    </Alert>
                  )}
                </>
              )}
            </Stack>
          </DialogContent>
          <DialogActions
            sx={{
              p: { xs: 2, sm: 2.5 },
              gap: 1,
              flexWrap: "wrap",
              "& > :not(style) ~ :not(style)": { ml: 0 },
            }}
          >
            <Button
              variant="outlined"
              onClick={() => setMode(null)}
              disabled={saving}
              sx={{
                ...outlineButtonSx,
                flex: { xs: "1 1 95px", sm: "0 0 auto" },
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disableElevation
              disabled={saving}
              sx={{
                ...primaryButtonSx,
                flex: { xs: "1 1 140px", sm: "0 0 auto" },
              }}
            >
              {saving
                ? "Saving..."
                : mode === "assign"
                  ? "Assign Doctor"
                  : mode === "edit"
                    ? "Save Changes"
                    : "Register Doctor"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={5000}
        onClose={() => setSuccess("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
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
