import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";

import api from "../../api/axios";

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
  "& .MuiFormHelperText-root": {
    mx: 0,
    mt: 1,
    color: colors.muted,
    fontSize: 12.5,
  },
};

const linkSx = {
  "& a": { color: colors.accent, fontWeight: 600, textDecoration: "none" },
  "& a:hover": { textDecoration: "underline" },
};

const buttonSx = {
  height: 50,
  borderRadius: "10px",
  textTransform: "none",
  fontSize: 15.5,
  fontWeight: 600,
  bgcolor: colors.accent,
  color: "#fff",
  boxShadow: "0 8px 18px rgba(35, 122, 138, 0.28)",
  transition: "background-color 0.2s ease, box-shadow 0.2s ease",
  "&:hover": {
    bgcolor: colors.accentDark,
    boxShadow: "0 10px 22px rgba(35, 122, 138, 0.34)",
  },
  "&.Mui-disabled": { boxShadow: "none" },
};

const secondaryButtonSx = {
  height: 48,
  borderRadius: "10px",
  textTransform: "none",
  fontSize: 15,
  fontWeight: 600,
  color: colors.accent,
  borderColor: colors.border,
  "&:hover": { borderColor: colors.accent, bgcolor: colors.tint },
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

export default function ForgotPassword() {
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function requestOTP(e) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await api.post("/auth/forgot-password", {
        email,
      });

      setSuccess(response.data.message);
      setOtp("");
      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to request password reset.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Enter a valid 6-digit OTP.");
      return;
    }

    if (
      password.length < 8 ||
      !/[A-Za-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setError(
        "Password must contain at least 8 characters, including letters and numbers.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/reset-password", {
        email,
        otp,
        password,
      });

      setSuccess(response.data.message);
      setPassword("");
      setConfirmPassword("");
      setOtp("");
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || "Password reset failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack spacing={2.5} sx={{ width: "100%" }}>
      <Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <Box
            aria-hidden="true"
            sx={{
              width: 4,
              height: 24,
              borderRadius: "2px",
              bgcolor: colors.accent,
              flexShrink: 0,
            }}
          />
          <Typography
            component="h1"
            sx={{
              fontSize: 24,
              fontWeight: 600,
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
              color: colors.text,
            }}
          >
            {step === 1
              ? "Step 1 — Forgot password"
              : step === 2
                ? "Step 2 — Reset password"
                : "Step 3 — Password updated"}
          </Typography>
        </Box>

        {step !== 3 && (
          <Typography sx={{ mt: 1, fontSize: 15, color: colors.muted }}>
            {step === 1
              ? "Enter your registered email address to receive a password reset code."
              : "Enter the verification code and choose a new password."}
          </Typography>
        )}
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      {success && <Alert severity="success">{success}</Alert>}

      {step === 1 && (
        <Stack component="form" spacing={2.5} onSubmit={requestOTP}>
          <Box>
            <FieldLabel htmlFor="reset-email">Email</FieldLabel>
            <TextField
              id="reset-email"
              placeholder="you@email.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              slotProps={{ input: startIcon(EmailOutlined) }}
              sx={fieldSx}
            />
          </Box>

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            disableElevation
            fullWidth
            sx={{ ...buttonSx, mt: "28px !important" }}
          >
            {loading ? "Sending..." : "Send reset code"}
          </Button>
        </Stack>
      )}

      {step === 2 && (
        <Stack component="form" spacing={2.5} onSubmit={resetPassword}>
          <Box>
            <FieldLabel htmlFor="verified-email">Email address</FieldLabel>
            <TextField
              id="verified-email"
              value={email}
              disabled
              fullWidth
              slotProps={{ input: startIcon(EmailOutlined) }}
              sx={fieldSx}
            />
          </Box>

          <Box>
            <FieldLabel htmlFor="reset-otp">Verification code</FieldLabel>
            <TextField
              id="reset-otp"
              placeholder="Enter 6-digit code"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              autoComplete="one-time-code"
              slotProps={{
                input: startIcon(LockOutlined),
                htmlInput: {
                  maxLength: 6,
                  inputMode: "numeric",
                },
              }}
              required
              fullWidth
              sx={fieldSx}
            />
          </Box>

          <Box>
            <FieldLabel htmlFor="new-password">New password</FieldLabel>
            <TextField
              id="new-password"
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              helperText="Minimum 8 characters, including letters and numbers"
              autoComplete="new-password"
              required
              fullWidth
              slotProps={{ input: startIcon(LockOutlined) }}
              sx={fieldSx}
            />
          </Box>

          <Box>
            <FieldLabel htmlFor="confirm-new-password">
              Confirm new password
            </FieldLabel>
            <TextField
              id="confirm-new-password"
              placeholder="••••••••"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
              fullWidth
              slotProps={{ input: startIcon(LockOutlined) }}
              sx={fieldSx}
            />
          </Box>

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            disableElevation
            fullWidth
            sx={{ ...buttonSx, mt: "28px !important" }}
          >
            {loading ? "Please wait..." : "Reset password"}
          </Button>

          <Button
            type="button"
            variant="outlined"
            onClick={requestOTP}
            disabled={loading}
            sx={secondaryButtonSx}
          >
            Resend OTP
          </Button>

          <Button
            type="button"
            disabled={loading}
            onClick={() => {
              setError("");
              setSuccess("");
              setOtp("");
              setPassword("");
              setConfirmPassword("");
              setStep(1);
            }}
            sx={secondaryButtonSx}
          >
            Change email address
          </Button>
        </Stack>
      )}

      {step === 3 && (
        <Button
          component={Link}
          to="/login"
          variant="contained"
          size="large"
          disableElevation
          fullWidth
          sx={buttonSx}
        >
          Continue to login
        </Button>
      )}

      {step !== 3 && (
        <Typography
          variant="body2"
          textAlign="center"
          sx={{
            fontSize: 13,
            color: colors.muted,
            ...linkSx,
          }}
        >
          Back to <Link to="/login">Log in</Link>
        </Typography>
      )}
    </Stack>
  );
}
