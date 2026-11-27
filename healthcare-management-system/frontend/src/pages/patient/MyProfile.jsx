import { useEffect, useState } from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import SaveIcon from "@mui/icons-material/Save";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";

import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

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

const fieldSx = {
  minWidth: 0,
  "& .MuiOutlinedInput-root": {
    bgcolor: colors.fieldBg,
    color: colors.text,
    borderRadius: "10px",
    fontSize: 15,
    transition: "box-shadow .15s ease, background-color .15s ease",
    "& fieldset": { borderColor: "#c3ccd3" },
    "&:hover fieldset": { borderColor: "#8fa1ad" },
    "&.Mui-focused": {
      bgcolor: "#fff",
      boxShadow: "0 0 0 4px rgba(35, 122, 138, 0.14)",
    },
    "&.Mui-focused fieldset": { borderColor: colors.accent, borderWidth: 1 },
    "&.Mui-focused .MuiInputAdornment-root": { color: colors.accent },
    "&.Mui-disabled": { bgcolor: "#f0f3f5" },
    "&.Mui-disabled fieldset": { borderColor: colors.border },
  },
  "& .MuiOutlinedInput-input": { py: "14px" },
  "& .MuiInputAdornment-root": { color: colors.muted },
  "& .MuiFormHelperText-root": { mx: 0, color: colors.muted },
  "& .MuiInputBase-input.Mui-disabled": { WebkitTextFillColor: colors.label },
};

const outlineButtonSx = {
  minHeight: 44,
  px: 2.5,
  borderRadius: "10px",
  color: colors.accent,
  borderColor: "#c3ccd3",
  fontWeight: 600,
  textTransform: "none",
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

function FieldLabel({ htmlFor, children }) {
  return (
    <Typography
      component="label"
      htmlFor={htmlFor}
      sx={{
        display: "block",
        mb: 0.75,
        fontSize: 13,
        fontWeight: 600,
        color: colors.label,
      }}
    >
      {children}
    </Typography>
  );
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center">
      <Box
        aria-hidden="true"
        sx={{
          width: 44,
          height: 44,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          borderRadius: "12px",
          bgcolor: colors.tint,
          color: colors.accent,
        }}
      >
        <Icon fontSize="small" />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          component="h2"
          sx={{
            fontSize: 18,
            fontWeight: 700,
            lineHeight: 1.35,
            color: colors.text,
          }}
        >
          {title}
        </Typography>
        <Typography sx={{ mt: 0.4, fontSize: 13, color: colors.muted }}>
          {description}
        </Typography>
      </Box>
    </Stack>
  );
}

const startIcon = (Icon) => ({
  startAdornment: (
    <InputAdornment position="start">
      <Icon fontSize="small" />
    </InputAdornment>
  ),
});

const endpoint = "/patient/profile";

function getFormData(profile) {
  return {
    full_name: profile.full_name,
    phone: profile.phone || "",
    appointment_preferences: profile.appointment_preferences || "BOTH",
  };
}

export default function MyProfile() {
  const { updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve profile
  useEffect(() => {
    api
      .get(endpoint)
      .then((response) => {
        const data = response.data.profile;

        setProfile(data);
        setForm(getFormData(data));
      })
      .catch((err) => {
        setError(
          err.response?.data?.message || "Unable to retrieve your profile.",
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

  // Update profile
  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.patch(endpoint, form);

      const updated = response.data.profile;

      setProfile(updated);
      setForm(getFormData(updated));

      // Update authenticated user display
      updateUser({
        full_name: updated.full_name,
      });

      setSuccess(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setForm(getFormData(profile));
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

  if (!profile || !form) {
    return <Alert severity="error">{error || "Profile unavailable."}</Alert>;
  }

  return (
    <Stack spacing={3} sx={{ minWidth: 0, color: colors.text }}>
      <Box>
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
          EMedicare / Patient Portal
        </Typography>
        <Typography
          component="h1"
          sx={{
            fontSize: { xs: 25, sm: 30 },
            fontWeight: 700,
            letterSpacing: "-0.025em",
            lineHeight: 1.2,
          }}
        >
          My Profile
        </Typography>
        <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
          Manage your personal information and appointment preferences.
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ ...panelSx, overflow: "hidden", p: 0 }}>
        <Box
          aria-hidden="true"
          sx={{
            height: 6,
            background: "linear-gradient(90deg, #1b6372, #237a8a, #85bdc5)",
          }}
        />
        <Box
          sx={{
            p: { xs: 2, sm: 3 },
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2.5,
          }}
        >
          <Avatar
            sx={{
              width: { xs: 64, sm: 80 },
              height: { xs: 64, sm: 80 },
              flexShrink: 0,
              borderRadius: "22px",
              bgcolor: colors.tint,
              color: colors.accentDark,
              fontSize: { xs: 27, sm: 34 },
              fontWeight: 700,
            }}
          >
            {profile.full_name.charAt(0).toUpperCase()}
          </Avatar>
          <Box
            sx={{ flex: "1 1 180px", minWidth: 0, overflowWrap: "anywhere" }}
          >
            <Typography
              sx={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: ".1em",
                color: colors.muted,
                fontWeight: 700,
                mb: 0.5,
              }}
            >
              Patient account
            </Typography>
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: 20, sm: 24 },
                lineHeight: 1.3,
                fontWeight: 700,
              }}
            >
              {profile.full_name}
            </Typography>
            <Typography sx={{ fontSize: 14, color: colors.label, mt: 0.5 }}>
              {profile.email}
            </Typography>
            <Typography sx={{ fontSize: 13, color: colors.muted, mt: 0.5 }}>
              Member since{" "}
              {new Date(profile.created_at).toLocaleDateString("en-LK", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </Typography>
          </Box>
          <Chip
            label={profile.email_verified ? "Email Verified" : "Unverified"}
            color={profile.email_verified ? "success" : "warning"}
            size="small"
            sx={{
              flexShrink: 0,
              maxWidth: "100%",
              fontWeight: 600,
              px: 0.5,
              bgcolor: profile.email_verified ? "#e4f3ea" : "#fff0d8",
              color: profile.email_verified ? "#28764d" : "#925b0b",
            }}
          />
        </Box>
      </Paper>

      <Stack
        component="form"
        spacing={2.5}
        onSubmit={handleSubmit}
        sx={{ minWidth: 0 }}
      >
        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
            gap: 2.5,
            alignItems: "start",
          }}
        >
          <Paper variant="outlined" sx={panelSx}>
            <Stack spacing={2.5}>
              <SectionHeading
                icon={PersonOutlined}
                title="Personal Information"
                description="Your name and registered contact details."
              />
              <Divider sx={{ borderColor: colors.border }} />
              <Box>
                <FieldLabel htmlFor="profile-full-name">Full Name</FieldLabel>
                <TextField
                  id="profile-full-name"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                  fullWidth
                  sx={fieldSx}
                  slotProps={{ input: startIcon(PersonOutlined) }}
                />
              </Box>
              <Box>
                <FieldLabel htmlFor="profile-email">Email Address</FieldLabel>
                <TextField
                  id="profile-email"
                  value={profile.email}
                  disabled
                  fullWidth
                  helperText="Your registered email address cannot be changed here."
                  sx={fieldSx}
                  slotProps={{ input: startIcon(EmailOutlined) }}
                />
              </Box>
              <Box>
                <FieldLabel htmlFor="profile-phone">Phone Number</FieldLabel>
                <TextField
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  fullWidth
                  sx={fieldSx}
                  slotProps={{ input: startIcon(PhoneOutlined) }}
                />
              </Box>
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={panelSx}>
            <Stack spacing={2.5}>
              <SectionHeading
                icon={CalendarMonthIcon}
                title="Appointment Preferences"
                description="Personalize how you find appointments."
              />
              <Divider sx={{ borderColor: colors.border }} />
              <Box>
                <FieldLabel htmlFor="profile-preference">
                  Preferred Consultation Type
                </FieldLabel>
                <TextField
                  id="profile-preference"
                  select
                  name="appointment_preferences"
                  value={form.appointment_preferences}
                  onChange={handleChange}
                  fullWidth
                  sx={fieldSx}
                  slotProps={{
                    select: {
                      SelectDisplayProps: {
                        "aria-label": "Preferred Consultation Type",
                      },
                    },
                  }}
                >
                  <MenuItem value="BOTH">No Preference / Both</MenuItem>
                  <MenuItem value="IN_PERSON">In-Person Consultations</MenuItem>
                  <MenuItem value="ONLINE">Online Consultations</MenuItem>
                </TextField>
              </Box>
              <Alert
                severity="info"
                sx={{
                  bgcolor: colors.tint,
                  color: colors.accentDark,
                  borderRadius: "12px",
                  "& .MuiAlert-icon": { color: colors.accent },
                }}
              >
                Your preference helps you find suitable appointment slots from
                your dashboard.
              </Alert>
            </Stack>
          </Paper>
        </Box>

        <Paper variant="outlined" sx={{ ...panelSx, p: { xs: 2, sm: 2.5 } }}>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Box sx={{ flex: "1 1 180px", minWidth: 0 }}>
              <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                Profile changes
              </Typography>
              <Typography sx={{ color: colors.muted, fontSize: 13, mt: 0.4 }}>
                Save your updates or restore your last saved details.
              </Typography>
            </Box>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1.25,
                width: { xs: "100%", sm: "auto" },
                "& > *": { flex: { xs: "1 1 135px", sm: "0 0 auto" } },
              }}
            >
              <Button
                type="button"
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
                disableElevation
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
