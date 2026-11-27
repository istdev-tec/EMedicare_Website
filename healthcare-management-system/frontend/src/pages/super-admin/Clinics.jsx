import { useEffect, useId, useState } from "react";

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
  InputAdornment,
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
import EditIcon from "@mui/icons-material/Edit";

import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import SearchIcon from "@mui/icons-material/Search";

import api from "../../api/axios";

const emptyForm = {
  name: "",
  address: "",
  city: "",
  phone: "",
  email: "",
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
        height: "auto",
        minHeight: 27,
        maxWidth: "100%",
        bgcolor: bg,
        color: fg,
        fontWeight: 600,
        fontSize: 12,
        borderRadius: "8px",
        "& .MuiChip-label": {
          px: 1,
          py: 0.35,
          whiteSpace: "normal",
          overflowWrap: "anywhere",
        },
      }}
    />
  );
}

function ClinicIdentity({ clinic }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
      <Box
        sx={{
          width: 46,
          height: 46,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          borderRadius: "12px",
          bgcolor: colors.tint,
          color: colors.accentDark,
        }}
      >
        <LocalHospitalIcon sx={{ fontSize: 24 }} />
      </Box>
      <Typography
        sx={{
          fontSize: 15,
          fontWeight: 700,
          overflowWrap: "anywhere",
          minWidth: 0,
        }}
      >
        {clinic.name}
      </Typography>
    </Box>
  );
}

function ClinicStatus({ clinic }) {
  return (
    <StatusBadge
      label={clinic.status}
      tone={clinic.status === "ACTIVE" ? "green" : "neutral"}
    />
  );
}

function ClinicLocation({ clinic }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{ fontSize: 14, fontWeight: 600, overflowWrap: "anywhere" }}
      >
        {clinic.city || "—"}
      </Typography>
      <Typography
        sx={{
          fontSize: 13,
          mt: 0.4,
          color: colors.muted,
          overflowWrap: "anywhere",
        }}
      >
        {clinic.address}
      </Typography>
    </Box>
  );
}

function ClinicContact({ clinic }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontSize: 14, overflowWrap: "anywhere" }}>
        {clinic.phone || "—"}
      </Typography>
      <Typography
        sx={{
          fontSize: 13,
          mt: 0.4,
          color: colors.muted,
          overflowWrap: "anywhere",
        }}
      >
        {clinic.email || "—"}
      </Typography>
    </Box>
  );
}

function ClinicActions({ clinic, saving, onEdit, onStatus, compact = false }) {
  const active = clinic.status === "ACTIVE";
  return (
    <Box
      sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}
    >
      <Button
        variant="outlined"
        size="small"
        startIcon={<EditIcon sx={{ fontSize: 16 }} />}
        onClick={() => onEdit(clinic)}
        disabled={saving}
        sx={{
          ...outlineButtonSx,
          minHeight: compact ? 36 : 44,
          px: 1.25,
          fontSize: 13,
          flex: compact ? "0 0 auto" : "1 1 85px",
          "& .MuiButton-startIcon": { mr: 0.5 },
        }}
      >
        Edit
      </Button>
      <Button
        variant="outlined"
        size="small"
        color={active ? "error" : "success"}
        onClick={() => onStatus(clinic)}
        disabled={saving}
        sx={{
          ...buttonBase,
          minHeight: compact ? 36 : 44,
          px: 1.25,
          fontSize: 13,
          flex: compact ? "0 0 auto" : "1 1 115px",
        }}
      >
        {active ? "Deactivate" : "Activate"}
      </Button>
    </Box>
  );
}

export default function Clinics() {
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");

  const [open, setOpen] = useState(false);
  const [editingClinic, setEditingClinic] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve clinics when page loads
  useEffect(() => {
    api
      .get("/super-admin/clinics")
      .then((response) => {
        setClinics(response.data.clinics);
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Unable to retrieve clinics.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Open registration dialog
  function handleAdd() {
    setEditingClinic(null);
    setForm({ ...emptyForm });
    setFormError("");
    setOpen(true);
  }

  // Open edit dialog
  function handleEdit(clinic) {
    setEditingClinic(clinic);

    setForm({
      name: clinic.name,
      address: clinic.address,
      city: clinic.city || "",
      phone: clinic.phone || "",
      email: clinic.email || "",
    });

    setFormError("");
    setOpen(true);
  }

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  // Register or update clinic
  async function handleSubmit(e) {
    e.preventDefault();

    setFormError("");
    setSaving(true);

    try {
      let response;

      if (editingClinic) {
        response = await api.patch(
          `/super-admin/clinics/${editingClinic.id}`,
          form,
        );

        setClinics((previous) =>
          previous.map((clinic) =>
            clinic.id === editingClinic.id ? response.data.clinic : clinic,
          ),
        );
      } else {
        response = await api.post("/super-admin/clinics", form);

        setClinics((previous) => [...previous, response.data.clinic]);
      }

      setSuccess(response.data.message);
      setOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message || "Unable to save clinic.");
    } finally {
      setSaving(false);
    }
  }

  // Activate or deactivate clinic
  async function handleStatus(clinic) {
    const newStatus = clinic.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const action = newStatus === "ACTIVE" ? "activate" : "deactivate";

    if (!window.confirm(`Are you sure you want to ${action} ${clinic.name}?`)) {
      return;
    }

    setError("");
    setSaving(true);

    try {
      const response = await api.patch(`/super-admin/clinics/${clinic.id}`, {
        status: newStatus,
      });

      setClinics((previous) =>
        previous.map((item) =>
          item.id === clinic.id ? response.data.clinic : item,
        ),
      );

      setSuccess(
        newStatus === "ACTIVE"
          ? "Clinic activated successfully."
          : "Clinic deactivated successfully.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update clinic status.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Search clinics
  const filteredClinics = clinics
    .filter((clinic) => {
      const query = search.trim().toLowerCase();

      return [clinic.name, clinic.city, clinic.address, clinic.email].some(
        (value) => (value || "").toLowerCase().includes(query),
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const statistics = [
    {
      label: "Total Clinics",
      value: clinics.length,
      tone: "teal",
      icon: LocalHospitalIcon,
    },
    {
      label: "Active Clinics",
      value: clinics.filter((c) => c.status === "ACTIVE").length,
      tone: "green",
      icon: CheckCircleOutlinedIcon,
    },
    {
      label: "Inactive Clinics",
      value: clinics.filter((c) => c.status === "INACTIVE").length,
      tone: "red",
      icon: CancelOutlinedIcon,
    },
  ];

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "clinicDirectory",
        width: "100%",
        minWidth: 0,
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
          <Box sx={{ flex: "1 1 270px", minWidth: 0 }}>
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
              EMedicare / Super Admin Portal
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
              Clinic Management
            </Typography>
            <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
              Register and manage clinics in the healthcare network.
            </Typography>
          </Box>
          <Button
            variant="contained"
            disableElevation
            startIcon={<AddIcon />}
            onClick={handleAdd}
            disabled={saving}
            sx={{
              ...primaryButtonSx,
              minHeight: 44,
              width: "100%",
              "@container clinicDirectory (min-width: 620px)": {
                width: "auto",
              },
            }}
          >
            Add Clinic
          </Button>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: { xs: 1.25, sm: 2 },
            "@container clinicDirectory (min-width: 560px)": {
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
                  "@container clinicDirectory (min-width: 560px)": {
                    gridColumn: "auto",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: { xs: 1.25, sm: 2 },
                    "@container clinicDirectory (max-width: 559px)": {
                      flexDirection: index === 0 ? "row" : "column",
                      alignItems: index === 0 ? "center" : "flex-start",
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
                mb: 2,
              }}
            >
              <SectionHeading
                title="Clinic Directory"
                description="View clinic locations, contact information and activation status."
              />
              {!loading && !error && (
                <StatusBadge
                  label={`${filteredClinics.length} ${filteredClinics.length === 1 ? "clinic" : "clinics"} found`}
                  tone="teal"
                />
              )}
            </Box>
            <Box sx={{ width: "100%", maxWidth: 520 }}>
              <Field
                label="Search clinics"
                placeholder="Name, city, address or email"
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
            </Box>
          </Box>

          {loading ? (
            <Box sx={{ p: 5, textAlign: "center" }}>
              <CircularProgress sx={{ color: colors.accent }} />
            </Box>
          ) : filteredClinics.length === 0 ? (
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
                <LocalHospitalIcon />
              </Box>
              <Typography fontWeight={700}>
                {error ? "Unable to display clinics." : "No clinics found."}
              </Typography>
              {!error && (
                <Typography sx={{ fontSize: 13, color: colors.muted }}>
                  {search.trim()
                    ? "Try a different search."
                    : "Register a clinic to start building your healthcare network."}
                </Typography>
              )}
            </Box>
          ) : (
            <>
              <TableContainer
                sx={{
                  display: "none",
                  "@container clinicDirectory (min-width: 900px)": {
                    display: "block",
                  },
                }}
              >
                <Table
                  sx={{
                    width: "100%",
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
                      <TableCell sx={{ width: "23%" }}>Clinic</TableCell>
                      <TableCell sx={{ width: "23%" }}>Location</TableCell>
                      <TableCell sx={{ width: "23%" }}>
                        Contact Details
                      </TableCell>
                      <TableCell sx={{ width: "12%" }}>Status</TableCell>
                      <TableCell sx={{ width: "19%" }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredClinics.map((clinic) => (
                      <TableRow key={clinic.id} hover>
                        <TableCell>
                          <ClinicIdentity clinic={clinic} />
                        </TableCell>
                        <TableCell>
                          <ClinicLocation clinic={clinic} />
                        </TableCell>
                        <TableCell>
                          <ClinicContact clinic={clinic} />
                        </TableCell>
                        <TableCell>
                          <ClinicStatus clinic={clinic} />
                        </TableCell>
                        <TableCell>
                          <ClinicActions
                            compact
                            clinic={clinic}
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
                  gap: 1.5,
                  p: { xs: 1.5, sm: 2 },
                  "@container clinicDirectory (min-width: 650px)": {
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  },
                  "@container clinicDirectory (min-width: 900px)": {
                    display: "none",
                  },
                }}
              >
                {filteredClinics.map((clinic) => (
                  <Paper
                    key={clinic.id}
                    variant="outlined"
                    sx={{
                      ...cardSx,
                      p: 2,
                      borderRadius: "12px",
                      boxShadow: "none",
                      bgcolor: colors.fieldBg,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        gap: 1,
                      }}
                    >
                      <Box sx={{ flex: "1 1 150px", minWidth: 0 }}>
                        <ClinicIdentity clinic={clinic} />
                      </Box>
                      <ClinicStatus clinic={clinic} />
                    </Box>
                    <Divider sx={{ borderColor: colors.border }} />
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(min(100%, 140px), 1fr))",
                        gap: 1.5,
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{ fontSize: 12, color: colors.muted, mb: 0.5 }}
                        >
                          Location
                        </Typography>
                        <ClinicLocation clinic={clinic} />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{ fontSize: 12, color: colors.muted, mb: 0.5 }}
                        >
                          Contact details
                        </Typography>
                        <ClinicContact clinic={clinic} />
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        mt: "auto",
                        pt: 1.5,
                        borderTop: `1px solid ${colors.border}`,
                      }}
                    >
                      <ClinicActions
                        clinic={clinic}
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
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2.25,
              borderBottom: `1px solid ${colors.border}`,
              background: "linear-gradient(120deg, #e3f1f3 0%, #f9fbfc 100%)",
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
              EMedicare / Clinic Management
            </Typography>
            <Typography
              component="h2"
              sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.25 }}
            >
              {editingClinic ? "Edit Clinic" : "Register Clinic"}
            </Typography>
            <Typography sx={{ mt: 0.75, fontSize: 13, color: colors.muted }}>
              {editingClinic
                ? "Update clinic information and contact details."
                : "Add a clinic to the healthcare network."}
            </Typography>
          </DialogTitle>

          <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2.5 }}>
            <Stack spacing={2.25}>
              {formError && <Alert severity="error">{formError}</Alert>}
              <SectionHeading title="General Information" />
              <Field
                label="Clinic Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
              <Field
                label="Address"
                name="address"
                value={form.address}
                onChange={handleChange}
                required
                multiline
                rows={2}
              />
              <Field
                label="City"
                name="city"
                value={form.city}
                onChange={handleChange}
              />
              <Divider sx={{ borderColor: colors.border }} />
              <SectionHeading title="Contact Information" />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(min(100%, 210px), 1fr))",
                  gap: 2,
                }}
              >
                <Field
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                />
                <Field
                  label="Email Address"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                />
              </Box>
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
              onClick={() => setOpen(false)}
              disabled={saving}
              sx={{
                ...outlineButtonSx,
                minHeight: 44,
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
                minHeight: 44,
                flex: { xs: "1 1 150px", sm: "0 0 auto" },
              }}
            >
              {saving
                ? "Saving..."
                : editingClinic
                  ? "Save Changes"
                  : "Register Clinic"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={4000}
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
