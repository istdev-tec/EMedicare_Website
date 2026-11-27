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
  Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";

import { useAuth } from "../../context/AuthContext";
import { ROLE_ROUTES } from "../../config/roles";

import LoginVisual, { MobileHeartbeat } from "./LoginVisual";
import { colors, fieldSx, linkSx } from "./loginStyles";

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

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const user = await login(form);

      navigate(ROLE_ROUTES[user.role] || "/dashboard", {
        replace: true,
      });
    } catch (err) {
      if (err.response?.data?.code === "EMAIL_NOT_VERIFIED") {
        navigate("/verify-email", {
          state: {
            email: form.email,
          },
        });

        return;
      }

      setError(
        err.response?.data?.message || "Login failed. Please try again.",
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
        overflowY: "auto",
        overflowX: "hidden",
        bgcolor: "#fff",
      }}
    >
      <Box
        sx={{
          display: "grid",
          minHeight: "100%",
          gridTemplateColumns: "minmax(0, 1fr)",
          "@media (min-width: 800px)": {
            gridTemplateColumns: "minmax(0, 52fr) minmax(0, 48fr)",
          },
        }}
      >
        <Box
          sx={{
            minWidth: 0,
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "#f3f6f8",
            px: { xs: 2, sm: 3, lg: 4 },
            py: { xs: 3, sm: 5 },
          }}
        >
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              width: "100%",
              maxWidth: 514,
              minWidth: 0,
              boxSizing: "border-box",
              bgcolor: "#fff",
              border: "1px solid #d5e1e6",
              borderRadius: { xs: "18px", sm: "24px" },
              boxShadow: "0 12px 36px rgba(27, 42, 54, 0.08)",
              px: { xs: 2.5, sm: 4, lg: 4.5 },
              py: { xs: 3, sm: 4.5 },
            }}
          >
            <Stack spacing={2.5}>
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
                  Welcome back
                </Typography>
                <Typography sx={{ mt: 1, fontSize: 15, color: colors.muted }}>
                  Log in to manage your appointments.
                </Typography>
              </Box>

              {error && <Alert severity="error">{error}</Alert>}

              <Box>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <TextField
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@email.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                  fullWidth
                  sx={fieldSx}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailOutlined className="field-icon" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              <Box>
                <Stack
                  direction="row"
                  sx={{
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    flexWrap: "wrap",
                    columnGap: 1,
                  }}
                >
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Typography variant="body2" sx={{ fontSize: 13, ...linkSx }}>
                    <Link to="/forgot-password">Forgot password?</Link>
                  </Typography>
                </Stack>
                <TextField
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                  fullWidth
                  sx={fieldSx}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined className="field-icon" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            edge="end"
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
                            }
                            onClick={() => setShowPassword((prev) => !prev)}
                            onMouseDown={(e) => e.preventDefault()}
                          >
                            {showPassword ? (
                              <VisibilityOff fontSize="small" />
                            ) : (
                              <Visibility fontSize="small" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                fullWidth
                disableElevation
                sx={{
                  mt: "28px !important",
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
                {loading ? "Signing in..." : "Log in"}
              </Button>

              <Divider sx={{ fontSize: 13, color: colors.muted, pt: 0.5 }}>
                New here?
              </Divider>

              <Button
                component={Link}
                to="/register"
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
                Create an account
              </Button>
            </Stack>
          </Box>
        </Box>
        <LoginVisual />
      </Box>
    </Box>
  );
}

export default Login;
