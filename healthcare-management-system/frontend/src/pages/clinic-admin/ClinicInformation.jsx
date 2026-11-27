import { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import SaveIcon from "@mui/icons-material/Save";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";

import api from "../../api/axios";

const endpoint = "/clinic-admin/clinic";

const colors = {
  text: "#1b2a36",
  label: "#3d5260",
  muted: "#637783",
  border: "#dce5e9",
  fieldBorder: "#c3ccd3",
  accent: "#237a8a",
  accentDark: "#1b6372",
  tint: "#e3f1f3",
  fieldBg: "#f9fbfc",
};

const panelSx = {
  p: { xs: 2, sm: 2.5, lg: 3 },
  minWidth: 0,
  borderRadius: "18px",
  borderColor: colors.border,
  bgcolor: "#fff",
  boxShadow: "0 5px 22px rgba(27, 42, 54, 0.045)",
};

const fieldSx = {
  minWidth: 0,
  "& .MuiOutlinedInput-root": {
    bgcolor: colors.fieldBg,
    borderRadius: "10px",
    fontSize: 15,
    color: colors.text,
    transition: "background-color .18s ease, box-shadow .18s ease",
    "& fieldset": { borderColor: colors.fieldBorder },
    "&:hover fieldset": { borderColor: colors.accent },
    "&.Mui-focused": {
      bgcolor: "#fff",
      boxShadow: "0 0 0 4px rgba(35, 122, 138, 0.14)",
    },
    "&.Mui-focused fieldset": {
      borderColor: colors.accent,
      borderWidth: 1,
    },
  },
  "& .MuiOutlinedInput-input:not(textarea)": {
    padding: "13px 14px",
  },
};

const outlineButtonSx = {
  minHeight: 44,
  px: 2.5,
  borderRadius: "10px",
  fontSize: 14,
  fontWeight: 600,
  textTransform: "none",
  color: colors.accent,
  borderColor: colors.fieldBorder,
  transition:
    "background-color .18s ease, border-color .18s ease, box-shadow .18s ease",
  "&:hover": { bgcolor: colors.tint, borderColor: colors.accent },
};

const primaryButtonSx = {
  ...outlineButtonSx,
  bgcolor: colors.accent,
  color: "#fff",
  boxShadow: "0 8px 18px rgba(35, 122, 138, 0.28)",
  "&:hover": {
    bgcolor: colors.accentDark,
    boxShadow: "0 10px 22px rgba(35, 122, 138, 0.34)",
  },
  "&.Mui-disabled": { boxShadow: "none" },
};

function SectionHeading({ title, description }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          aria-hidden="true"
          sx={{
            width: 4,
            height: 20,
            borderRadius: "4px",
            bgcolor: colors.accent,
            flexShrink: 0,
          }}
        />
        <Typography
          component="h2"
          sx={{ fontSize: 18, fontWeight: 700, color: colors.text }}
        >
          {title}
        </Typography>
      </Box>
      <Typography sx={{ mt: 0.5, fontSize: 13, color: colors.muted }}>
        {description}
      </Typography>
    </Box>
  );
}

function ClinicField({ label, name, required, ...props }) {
  const id = `clinic-${name}`;

  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        component="label"
        htmlFor={id}
        sx={{
          display: "block",
          mb: 0.75,
          fontSize: 13,
          fontWeight: 600,
          color: colors.label,
        }}
      >
        {label}
        {required && (
          <Box component="span" sx={{ color: colors.accent }}>
            {" "}
            *
          </Box>
        )}
      </Typography>
      <TextField
        id={id}
        name={name}
        required={required}
        fullWidth
        sx={fieldSx}
        {...props}
      />
    </Box>
  );
}

function getFormData(clinic) {
  return {
    name: clinic.name,
    address: clinic.address,
    city: clinic.city || "",
    phone: clinic.phone || "",
    email: clinic.email || "",
  };
}

export default function ClinicInformation() {
  const [clinic, setClinic] = useState(null);
  const [form, setForm] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve clinic information
  useEffect(() => {
    api
      .get(endpoint)
      .then((response) => {
        const data = response.data.clinic;

        setClinic(data);
        setForm(getFormData(data));
      })
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            "Unable to retrieve clinic information.",
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));

    setSuccess("");
  }

  // Save clinic information
  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const response = await api.patch(endpoint, form);

      setClinic(response.data.clinic);
      setForm(getFormData(response.data.clinic));

      setSuccess(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update clinic information.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Reset unsaved changes
  function handleReset() {
    setForm(getFormData(clinic));
    setError("");
    setSuccess("");
  }

  if (loading) {
    return (
      <Box sx={{ p: 5, textAlign: "center" }}>
        <CircularProgress sx={{ color: colors.accent }} />
      </Box>
    );
  }

  if (!clinic || !form) {
    return (
      <Alert severity="error">
        {error || "Clinic information unavailable."}
      </Alert>
    );
  }

  return (
    <Stack spacing={{ xs: 2, sm: 3 }} sx={{ minWidth: 0 }}>
      <Box>
        <Typography
          sx={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: colors.accent,
            textTransform: "uppercase",
          }}
        >
          EMedicare / Clinic Admin Portal
        </Typography>
        <Typography
          component="h1"
          sx={{
            mt: 0.5,
            fontSize: { xs: 25, sm: 30 },
            fontWeight: 700,
            letterSpacing: "-0.025em",
            color: colors.text,
            lineHeight: 1.2,
          }}
        >
          Clinic Information
        </Typography>
        <Typography sx={{ mt: 0.75, fontSize: 14, color: colors.muted }}>
          View and update your assigned clinic's information.
        </Typography>
      </Box>

      <Paper
        variant="outlined"
        sx={{
          ...panelSx,
          background: "linear-gradient(115deg, #e3f1f3 0%, #ffffff 76%)",
          borderColor: "#d4e5e8",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: { xs: 1.5, sm: 2 },
          }}
        >
          <Box
            sx={{
              width: { xs: 52, sm: 64 },
              height: { xs: 52, sm: 64 },
              borderRadius: "16px",
              bgcolor: colors.accent,
              color: "#fff",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
              boxShadow: "0 6px 16px rgba(35, 122, 138, 0.18)",
            }}
          >
            <LocalHospitalIcon sx={{ fontSize: { xs: 27, sm: 32 } }} />
          </Box>

          <Box
            sx={{ flex: "1 1 180px", minWidth: 0, overflowWrap: "anywhere" }}
          >
            <Typography
              sx={{ fontSize: 12, fontWeight: 600, color: colors.accent }}
            >
              Assigned clinic
            </Typography>
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: 20, sm: 24 },
                fontWeight: 700,
                color: colors.text,
                lineHeight: 1.3,
              }}
            >
              {clinic.name}
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: 14, color: colors.muted }}>
              {clinic.city || clinic.address}
            </Typography>
          </Box>

          <Chip
            label={clinic.status}
            color={clinic.status === "ACTIVE" ? "success" : "default"}
            size="small"
            sx={{
              flexShrink: 0,
              borderRadius: "8px",
              fontSize: 12,
              fontWeight: 700,
              bgcolor: clinic.status === "ACTIVE" ? "#e2f3e9" : "#edf1f3",
              color: clinic.status === "ACTIVE" ? "#207548" : colors.label,
            }}
          />
        </Box>
      </Paper>

      <Stack
        component="form"
        spacing={2}
        onSubmit={handleSubmit}
        sx={{ minWidth: 0 }}
      >
        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
            gap: 2,
            alignItems: "stretch",
          }}
        >
          <Paper variant="outlined" sx={panelSx}>
            <Stack spacing={2.25}>
              <SectionHeading
                title="General Information"
                description="Update your clinic's name and location."
              />
              <Box sx={{ borderTop: `1px solid ${colors.border}` }} />

              <ClinicField
                label="Clinic Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <ClinicField
                label="Address"
                name="address"
                value={form.address}
                onChange={handleChange}
                multiline
                rows={3}
                required
              />

              <ClinicField
                label="City"
                name="city"
                value={form.city}
                onChange={handleChange}
              />
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={panelSx}>
            <Stack spacing={2.25}>
              <SectionHeading
                title="Contact Information"
                description="Manage your clinic's contact details."
              />
              <Box sx={{ borderTop: `1px solid ${colors.border}` }} />

              <ClinicField
                label="Phone Number"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
              />

              <ClinicField
                label="Email Address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
              />

              <Alert
                severity="info"
                sx={{
                  alignItems: "flex-start",
                  borderRadius: "10px",
                  bgcolor: colors.tint,
                  color: colors.label,
                  fontSize: 13,
                  "& .MuiAlert-icon": { color: colors.accent },
                }}
              >
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: colors.text,
                    mb: 0.4,
                  }}
                >
                  Clinic status
                </Typography>
                Clinic activation and deactivation are managed by the super
                administrator.
              </Alert>
            </Stack>
          </Paper>
        </Box>

        <Paper variant="outlined" sx={{ ...panelSx, p: { xs: 2, sm: 2 } }}>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Typography
              sx={{
                fontSize: 13,
                color: colors.muted,
                flex: "1 1 180px",
                minWidth: 0,
              }}
            >
              Save your changes to update your clinic information.
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "flex-end",
                gap: 1.25,
                width: { xs: "100%", sm: "auto" },
                "& > .MuiButton-root": {
                  flex: { xs: "1 1 140px", sm: "0 0 auto" },
                },
              }}
            >
              <Button
                variant="outlined"
                onClick={handleReset}
                disabled={saving}
                sx={outlineButtonSx}
              >
                Reset Changes
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={saving}
                sx={primaryButtonSx}
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Stack>
    </Stack>
  );
}
