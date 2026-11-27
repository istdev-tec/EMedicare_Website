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
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import SaveIcon from "@mui/icons-material/Save";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";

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
  "& .MuiOutlinedInput-input": { py: "12px" },
  "& .MuiOutlinedInput-inputMultiline": { py: 0 },
  "& .MuiOutlinedInput-root.MuiInputBase-multiline": { p: "12px 14px" },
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
          width: 40,
          height: 40,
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

const badgeStyles = {
  success: { bgcolor: "#e0f1e8", color: "#23704e" },
  warning: { bgcolor: "#fff0d8", color: "#89560e" },
  neutral: { bgcolor: "#edf2f4", color: colors.label },
};

function StatusBadge({ label, tone = "neutral" }) {
  return (
    <Chip
      size="small"
      label={label}
      sx={{
        ...badgeStyles[tone],
        fontWeight: 600,
        flexShrink: 0,
        borderRadius: "8px",
        maxWidth: "100%",
        "& .MuiChip-label": { px: 1.25 },
      }}
    />
  );
}

function ProfileField({ id, label, icon, slotProps, ...props }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <TextField
        {...props}
        id={id}
        fullWidth
        sx={fieldSx}
        slotProps={{
          ...slotProps,
          ...(icon
            ? { input: { ...startIcon(icon), ...slotProps?.input } }
            : {}),
        }}
      />
    </Box>
  );
}

const responsiveFieldsSx = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
  gap: 2,
};

const endpoint = "/doctor/profile";

function getFormData(profile) {
  return {
    full_name: profile.users.full_name,
    phone: profile.users.phone || "",
    qualifications: profile.qualifications || "",

    experience_years:
      profile.experience_years == null ? "" : String(profile.experience_years),

    bio: profile.bio || "",
  };
}

export default function DoctorProfile() {
  const { updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve doctor profile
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
          err.response?.data?.message || "Unable to retrieve doctor profile.",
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

  // Save profile changes
  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.patch(endpoint, {
        ...form,

        experience_years:
          form.experience_years === "" ? null : Number(form.experience_years),
      });

      const updated = response.data.profile;

      setProfile(updated);
      setForm(getFormData(updated));

      // Update navigation bar display
      updateUser({
        full_name: updated.users.full_name,
      });

      setSuccess(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update doctor profile.",
      );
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
    return (
      <Alert severity="error">{error || "Doctor profile unavailable."}</Alert>
    );
  }

  return (
    <Stack spacing={{ xs: 2, sm: 3 }} sx={{ minWidth: 0, color: colors.text }}>
      <Box>
        <Typography
          sx={{
            color: colors.accent,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.09em",
            textTransform: "uppercase",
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
            letterSpacing: "-0.025em",
            lineHeight: 1.2,
          }}
        >
          My Profile
        </Typography>
        <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
          Manage your personal and professional information.
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ ...panelSx, p: 0, overflow: "hidden" }}>
        <Box
          sx={{
            height: 6,
            background: "linear-gradient(100deg, #237a8a, #3d929f, #154c5d)",
          }}
        />
        <Box
          sx={{
            p: { xs: 2, sm: 3 },
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: { xs: 1.5, sm: 2.5 },
          }}
        >
          <Avatar
            sx={{
              width: { xs: 60, sm: 76 },
              height: { xs: 60, sm: 76 },
              fontSize: { xs: 26, sm: 32 },
              fontWeight: 700,
              bgcolor: colors.tint,
              color: colors.accent,
              border: "1px solid #cde3e6",
              flexShrink: 0,
            }}
          >
            {profile.users.full_name.charAt(0).toUpperCase()}
          </Avatar>
          <Box
            sx={{ flex: "1 1 180px", minWidth: 0, overflowWrap: "anywhere" }}
          >
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: 20, sm: 24 },
                fontWeight: 700,
                lineHeight: 1.3,
              }}
            >
              {profile.users.full_name}
            </Typography>
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 600,
                color: colors.accent,
                mt: 0.5,
              }}
            >
              {profile.specializations.name}
            </Typography>
            <Typography sx={{ fontSize: 13, color: colors.muted, mt: 0.5 }}>
              {profile.users.email}
            </Typography>
          </Box>
          <StatusBadge
            label={
              profile.users.email_verified ? "Email Verified" : "Unverified"
            }
            tone={profile.users.email_verified ? "success" : "warning"}
          />
        </Box>
      </Paper>

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ minWidth: 0, containerType: "inline-size" }}
      >
        <Stack spacing={{ xs: 2, sm: 2.5 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr)",
              gap: { xs: 2, sm: 2.5 },
              alignItems: "start",
              "@container (min-width: 780px)": {
                gridTemplateColumns: "minmax(0, 0.85fr) minmax(0, 1.25fr)",
              },
            }}
          >
            <Paper variant="outlined" sx={panelSx}>
              <Stack spacing={2.25}>
                <SectionHeading
                  icon={PersonOutlined}
                  title="Personal Information"
                  description="Manage your name and contact details."
                />
                <Divider sx={{ borderColor: colors.border }} />
                <ProfileField
                  id="doctor-full-name"
                  label="Full Name"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  icon={PersonOutlined}
                />
                <ProfileField
                  id="doctor-phone"
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  disabled={saving}
                  icon={PhoneOutlined}
                />
                <ProfileField
                  id="doctor-email"
                  label="Email Address"
                  value={profile.users.email}
                  disabled
                  icon={EmailOutlined}
                  helperText="Your registered email address cannot be changed here."
                />
              </Stack>
            </Paper>

            <Paper variant="outlined" sx={panelSx}>
              <Stack spacing={2.25}>
                <SectionHeading
                  icon={MedicalServicesIcon}
                  title="Professional Information"
                  description="Manage the information patients see in the directory."
                />
                <Divider sx={{ borderColor: colors.border }} />
                <Box sx={responsiveFieldsSx}>
                  <ProfileField
                    id="doctor-specialization"
                    label="Specialization"
                    value={profile.specializations.name}
                    disabled
                  />
                  <ProfileField
                    id="doctor-license"
                    label="Medical License Number"
                    value={profile.medical_license || "Not specified"}
                    disabled
                  />
                </Box>
                <ProfileField
                  id="doctor-experience"
                  label="Years of Experience"
                  name="experience_years"
                  type="number"
                  value={form.experience_years}
                  onChange={handleChange}
                  disabled={saving}
                  slotProps={{ htmlInput: { min: 0, max: 80, step: 1 } }}
                />
                <ProfileField
                  id="doctor-qualifications"
                  label="Qualifications"
                  name="qualifications"
                  value={form.qualifications}
                  onChange={handleChange}
                  multiline
                  minRows={3}
                  disabled={saving}
                  slotProps={{ htmlInput: { maxLength: 2000 } }}
                />
                <ProfileField
                  id="doctor-bio"
                  label="Professional Biography"
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  multiline
                  minRows={5}
                  disabled={saving}
                  helperText={`${form.bio.length}/3000 characters`}
                  slotProps={{ htmlInput: { maxLength: 3000 } }}
                />
                <Alert
                  severity="info"
                  sx={{
                    bgcolor: "#eaf4f5",
                    color: colors.label,
                    borderRadius: "10px",
                    "& .MuiAlert-icon": { color: colors.accent },
                    fontSize: 13,
                  }}
                >
                  Contact your clinic administrator to request
                  changes to your specialization or medical license.
                </Alert>
              </Stack>
            </Paper>
          </Box>

          <Paper variant="outlined" sx={{ ...panelSx, p: { xs: 2, sm: 2 } }}>
            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Typography
                sx={{ fontSize: 13, color: colors.muted, flex: "1 1 170px" }}
              >
                Save your changes to update your profile.
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  gap: 1.25,
                  flexWrap: "wrap",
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
      </Box>

      <Paper variant="outlined" sx={panelSx}>
        <Stack spacing={2}>
          <SectionHeading
            icon={LocalHospitalIcon}
            title="Assigned Clinics"
            description="Clinics where you have been assigned to provide healthcare services."
          />
          <Divider sx={{ borderColor: colors.border }} />

          {profile.doctor_clinics.length === 0 ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                bgcolor: colors.fieldBg,
                border: `1px dashed ${colors.border}`,
                borderRadius: "12px",
                p: 3,
                gap: 1,
              }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: "12px",
                  bgcolor: colors.tint,
                  color: colors.accent,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <LocalHospitalIcon fontSize="small" />
              </Box>
              <Typography fontWeight={600}>No clinic assignments</Typography>
              <Typography variant="body2" sx={{ color: colors.muted }}>
                You have not been assigned to any clinics.
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                gap: 2,
              }}
            >
              {profile.doctor_clinics.map((assignment) => {
                const clinic = assignment.clinics;
                const active =
                  assignment.status === "ACTIVE" && clinic.status === "ACTIVE";

                return (
                  <Paper
                    key={assignment.id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      minWidth: 0,
                      borderColor: colors.border,
                      borderRadius: "12px",
                      bgcolor: colors.fieldBg,
                    }}
                  >
                    <Stack spacing={1.5}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: 1.25,
                        }}
                      >
                        <Box
                          sx={{
                            width: 36,
                            height: 36,
                            flexShrink: 0,
                            display: "grid",
                            placeItems: "center",
                            color: colors.accent,
                            bgcolor: colors.tint,
                            borderRadius: "10px",
                          }}
                        >
                          <LocalHospitalIcon fontSize="small" />
                        </Box>
                        <Typography
                          sx={{
                            flex: "1 1 110px",
                            minWidth: 0,
                            fontWeight: 700,
                            fontSize: 15,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {clinic.name}
                        </Typography>
                        <StatusBadge
                          label={active ? "Active" : "Inactive"}
                          tone={active ? "success" : "neutral"}
                        />
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          alignItems: "flex-start",
                        }}
                      >
                        <LocationOnIcon
                          fontSize="small"
                          sx={{ color: colors.accent, flexShrink: 0 }}
                        />
                        <Box sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
                          <Typography variant="body2">
                            {clinic.address}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ color: colors.muted }}
                          >
                            {clinic.city || "City not specified"}
                          </Typography>
                        </Box>
                      </Box>
                      <Box
                        sx={{ display: "flex", gap: 1, alignItems: "center" }}
                      >
                        <PhoneOutlined
                          fontSize="small"
                          sx={{ color: colors.accent, flexShrink: 0 }}
                        />
                        <Typography
                          variant="body2"
                          sx={{ overflowWrap: "anywhere", minWidth: 0 }}
                        >
                          Phone: {clinic.phone || "Not specified"}
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                );
              })}
            </Box>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}
