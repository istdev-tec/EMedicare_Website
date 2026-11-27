import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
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

function VerifyEmail() {
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || "");

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  async function handleVerify(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/verify-email", {
        email,
        otp,
      });

      setSuccess(response.data.message);
      setVerified(true);
    } catch (err) {
      setError(err.response?.data?.message || "Email verification failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/resend-otp", {
        email,
      });

      setSuccess(response.data.message);
      setOtp("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack
      component="form"
      spacing={2.5}
      onSubmit={handleVerify}
      sx={{ width: "100%" }}
    >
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
            Verify your email
          </Typography>
        </Box>
        <Typography sx={{ mt: 1, fontSize: 15, color: colors.muted }}>
          Enter the 6-digit verification code sent to your email.
        </Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      {success && <Alert severity="success">{success}</Alert>}

      {!verified && (
        <>
          <Box>
            <FieldLabel htmlFor="verify-email">Email address</FieldLabel>
            <TextField
              id="verify-email"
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

          <Box>
            <FieldLabel htmlFor="verify-otp">Verification code</FieldLabel>
            <TextField
              id="verify-otp"
              placeholder="Enter 6-digit code"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              required
              fullWidth
              autoComplete="one-time-code"
              slotProps={{
                input: startIcon(LockOutlined),
                htmlInput: {
                  maxLength: 6,
                  inputMode: "numeric",
                },
              }}
              sx={fieldSx}
            />
          </Box>

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            fullWidth
            disableElevation
            sx={{ ...buttonSx, mt: "28px !important" }}
          >
            {loading ? "Please wait..." : "Verify email"}
          </Button>

          <Button
            type="button"
            variant="outlined"
            onClick={handleResend}
            disabled={loading}
            fullWidth
            sx={secondaryButtonSx}
          >
            Resend OTP
          </Button>
        </>
      )}

      {verified && (
        <Button
          component={Link}
          to="/login"
          variant="contained"
          size="large"
          fullWidth
          disableElevation
          sx={buttonSx}
        >
          Continue to login
        </Button>
      )}

      <Typography
        variant="body2"
        textAlign="center"
        sx={{ fontSize: 13, color: colors.muted, ...linkSx }}
      >
        Back to <Link to="/register">registration</Link>
      </Typography>
    </Stack>
  );
}

export default VerifyEmail;
