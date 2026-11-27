import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import api from "../../api/axios";
import LoginVisual, { MobileHeartbeat } from "./LoginVisual";

const colors = {
  text: "#1b2a36",
  label: "#3d5260",
  muted: "#7d8c97",
  border: "#c3ccd3",
  borderHover: "#8fa1ad",
  fieldBg: "#f9fbfc",
  accent: "#237a8a",
  accentDark: "#1b6372",
  tint: "#e3f1f3",
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: colors.fieldBg,
    borderRadius: "10px",
    transition: "box-shadow 0.15s ease, background-color 0.15s ease",
    "& fieldset": { borderColor: colors.border },
    "&:hover fieldset": { borderColor: colors.borderHover },
    "&.Mui-focused": {
      backgroundColor: "#fff",
      boxShadow: "0 0 0 4px rgba(35, 122, 138, 0.14)",
    },
    "&.Mui-focused fieldset": { borderColor: colors.accent, borderWidth: 1 },
    "&.Mui-focused .field-icon": { color: colors.accent },
  },
  "& .MuiOutlinedInput-input": {
    padding: "14px 14px",
    fontSize: 15,
    color: colors.text,
    "&::placeholder": { color: colors.muted, opacity: 1 },
  },
  "& .field-icon": { color: colors.muted, fontSize: 20 },
};

const linkSx = {
  "& a": { color: colors.accent, fontWeight: 600, textDecoration: "none" },
  "& a:hover": { textDecoration: "underline" },
};

const startIcon = (Icon) => ({
  startAdornment: (
    <InputAdornment position="start">
      <Icon className="field-icon" />
    </InputAdornment>
  ),
});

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

function EyeToggle({ visible, onToggle }) {
  return (
    <InputAdornment position="end">
      <IconButton
        size="small"
        edge="end"
        aria-label={visible ? "Hide password" : "Show password"}
        onClick={onToggle}
        onMouseDown={(e) => e.preventDefault()}
      >
        {visible ? (
          <VisibilityOff fontSize="small" />
        ) : (
          <Visibility fontSize="small" />
        )}
      </IconButton>
    </InputAdornment>
  );
}

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    appointment_preferences: "BOTH",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Password validation
    if (
      form.password.length < 8 ||
      !/[A-Za-z]/.test(form.password) ||
      !/[0-9]/.test(form.password)
    ) {
      setError(
        "Password must contain at least 8 characters, including letters and numbers.",
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        appointment_preferences: form.appointment_preferences,
        password: form.password,
      });

      navigate("/verify-email", {
        state: {
          email: form.email,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box
      sx={{
        position: "fixed",
        inset: 0,
        bgcolor: "#f3f6f8",
        overflowY: "auto",
        overflowX: "hidden",
        "@media (min-width: 800px)": { overflow: "hidden" },
      }}
    >
      <Box
        sx={{
          display: "grid",
          minHeight: "100%",
          gridTemplateColumns: "minmax(0, 1fr)",
          "@media (min-width: 800px)": {
            height: "100%",
            gridTemplateColumns: "minmax(0, 52fr) minmax(0, 48fr)",
            gridTemplateRows: "minmax(0, 1fr)",
          },
        }}
      >
        <Box
          sx={{
            minWidth: 0,
            minHeight: 0,
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            bgcolor: "#f3f6f8",
            px: { xs: 2, sm: 3, lg: 4 },
            py: { xs: 3, sm: 4 },
            "@media (min-width: 800px)": { overflowY: "auto" },
          }}
        >
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              width: "100%",
              maxWidth: 560,
              minWidth: 0,
              flexShrink: 0,
              my: "auto",
              boxSizing: "border-box",
              bgcolor: "#fff",
              border: "1px solid #d5e1e6",
              borderRadius: { xs: "18px", sm: "24px" },
              boxShadow: "0 12px 36px rgba(27, 42, 54, 0.08)",
              px: { xs: 2.5, sm: 4, lg: 4.5 },
              py: { xs: 3, sm: 4 },
              containerType: "inline-size",
              containerName: "register-form",
            }}
          >
            <Stack spacing={2}>
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    mb: 1.25,
                    "@media (min-width: 800px)": { mb: 2.5 },
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      flexShrink: 0,
                      borderRadius: "14px",
                      bgcolor: colors.tint,
                      color: colors.accent,
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <LocalHospitalIcon />
                  </Box>
                  <Typography
                    component="span"
                    sx={{
                      m: 0,
                      lineHeight: 1,
                      fontSize: 24,
                      fontWeight: 700,
                      color: colors.accent,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    EMedicare
                  </Typography>
                </Box>
                <MobileHeartbeat />
                <Typography
                  component="h1"
                  sx={{
                    fontSize: 30,
                    fontWeight: 600,
                    letterSpacing: "-0.02em",
                    color: colors.text,
                    lineHeight: 1.15,
                  }}
                >
                  Create your account
                </Typography>
                <Typography sx={{ mt: 1, fontSize: 15, color: colors.muted }}>
                  Register as a patient to book healthcare appointments.
                </Typography>
              </Box>

              {error && <Alert severity="error">{error}</Alert>}

              <Box>
                <FieldLabel htmlFor="full_name">Full name</FieldLabel>
                <TextField
                  id="full_name"
                  name="full_name"
                  placeholder="Jane Doe"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                  fullWidth
                  sx={fieldSx}
                  slotProps={{ input: startIcon(PersonOutlined) }}
                />
              </Box>

              <Box>
                <FieldLabel htmlFor="email">Email address</FieldLabel>
                <TextField
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@email.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  fullWidth
                  sx={fieldSx}
                  slotProps={{ input: startIcon(EmailOutlined) }}
                />
              </Box>

              <Box>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr)",
                    gap: 2,
                    "@container register-form (min-width: 370px)": {
                      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    },
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <TextField
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={form.password}
                      onChange={handleChange}
                      required
                      fullWidth
                      sx={fieldSx}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <EyeToggle
                              visible={showPassword}
                              onToggle={() => setShowPassword((prev) => !prev)}
                            />
                          ),
                        },
                      }}
                    />
                  </Box>

                  <Box sx={{ minWidth: 0 }}>
                    <FieldLabel htmlFor="confirmPassword">
                      Confirm password
                    </FieldLabel>
                    <TextField
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      required
                      fullWidth
                      sx={fieldSx}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <EyeToggle
                              visible={showConfirmPassword}
                              onToggle={() =>
                                setShowConfirmPassword((prev) => !prev)
                              }
                            />
                          ),
                        },
                      }}
                    />
                  </Box>
                </Box>

                <Typography sx={{ mt: 1, fontSize: 12.5, color: colors.muted }}>
                  Minimum 8 characters, including letters and numbers
                </Typography>
              </Box>

              <Box>
                <FieldLabel htmlFor="phone">Contact number</FieldLabel>
                <TextField
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+1 555 0100"
                  value={form.phone}
                  onChange={handleChange}
                  fullWidth
                  sx={fieldSx}
                  slotProps={{ input: startIcon(PhoneOutlined) }}
                />
              </Box>

              <Box sx={{ pt: 1 }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.25}
                  sx={{ mb: 1.5 }}
                >
                  <Box
                    sx={{
                      width: 4,
                      height: 20,
                      borderRadius: "2px",
                      bgcolor: colors.accent,
                    }}
                  />
                  <Typography
                    sx={{ fontSize: 17, fontWeight: 600, color: colors.text }}
                  >
                    Appointment preferences
                  </Typography>
                </Stack>

                <FieldLabel htmlFor="appointment_preferences">
                  Preferred consultation
                </FieldLabel>
                <ToggleButtonGroup
                  id="appointment_preferences"
                  exclusive
                  fullWidth
                  value={form.appointment_preferences}
                  onChange={(e, value) => {
                    if (value) {
                      handleChange({
                        target: { name: "appointment_preferences", value },
                      });
                    }
                  }}
                  aria-label="Preferred consultation"
                  sx={{
                    gap: 1,
                    "& .MuiToggleButtonGroup-grouped": {
                      minWidth: 0,
                      px: { xs: 0.75, sm: 1.25 },
                      m: "0 !important",
                      py: 1.25,
                      textTransform: "none",
                      fontSize: 14.5,
                      fontWeight: 600,
                      color: colors.label,
                      bgcolor: colors.fieldBg,
                      border: `1px solid ${colors.border} !important`,
                      borderRadius: "10px !important",
                      "&:hover": { bgcolor: colors.tint },
                    },
                    "& .MuiToggleButtonGroup-grouped.Mui-selected": {
                      color: colors.accent,
                      bgcolor: colors.tint,
                      border: `1px solid ${colors.accent} !important`,
                      "&:hover": { bgcolor: colors.tint },
                    },
                  }}
                >
                  <ToggleButton value="BOTH">Both</ToggleButton>
                  <ToggleButton value="ONLINE">Online</ToggleButton>
                  <ToggleButton value="IN_PERSON">In person</ToggleButton>
                </ToggleButtonGroup>

                <Typography sx={{ mt: 1, fontSize: 12.5, color: colors.muted }}>
                  You can change this preference later in your profile.
                </Typography>
              </Box>

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                fullWidth
                disableElevation
                sx={{
                  mt: "24px !important",
                  height: 50,
                  borderRadius: "10px",
                  textTransform: "none",
                  fontSize: 15.5,
                  fontWeight: 600,
                  bgcolor: colors.accent,
                  boxShadow: "0 8px 18px rgba(35, 122, 138, 0.28)",
                  "&:hover": {
                    bgcolor: colors.accentDark,
                    boxShadow: "0 10px 22px rgba(35, 122, 138, 0.34)",
                  },
                  "&.Mui-disabled": { boxShadow: "none" },
                }}
              >
                {loading ? "Creating Account..." : "Create account"}
              </Button>

              <Typography
                variant="body2"
                sx={{ textAlign: "center", color: colors.muted, ...linkSx }}
              >
                Already registered but not verified?{" "}
                <Link to="/verify-email" state={{ email: form.email }}>
                  Verify email
                </Link>
              </Typography>

              <Divider sx={{ fontSize: 13, color: colors.muted }}>
                Already have an account?
              </Divider>

              <Button
                component={Link}
                to="/login"
                variant="outlined"
                fullWidth
                sx={{
                  height: 48,
                  borderRadius: "10px",
                  textTransform: "none",
                  fontSize: 15,
                  fontWeight: 600,
                  color: colors.accent,
                  borderColor: colors.border,
                  "&:hover": {
                    borderColor: colors.accent,
                    bgcolor: colors.tint,
                  },
                }}
              >
                Log in
              </Button>
            </Stack>
          </Box>
        </Box>

        <Box
          sx={{
            display: "none",
            minWidth: 0,
            minHeight: 0,
            "@media (min-width: 800px)": {
              display: "flex",
              flexDirection: "column",
              overflowY: "auto",
              bgcolor: "#164e60",
              "& > aside": { flex: "1 0 auto", minHeight: "100%" },
            },
          }}
        >
          <LoginVisual />
        </Box>
      </Box>
    </Box>
  );
}

export default Register;
