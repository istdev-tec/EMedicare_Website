import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  SvgIcon,
  Toolbar,
  Typography,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import LocationOnIcon from "@mui/icons-material/LocationOn";

import { useAuth } from "../context/AuthContext";
import { ROLE_LABELS, ROLE_ROUTES } from "../config/roles";
import { NAVIGATION } from "../config/navigation";

const drawerWidth = 248;
const colors = {
  text: "#1b2a36",
  label: "#3d5260",
  muted: "#637783",
  border: "#dce5e9",
  accent: "#237a8a",
  accentDark: "#1b6372",
  tint: "#e3f1f3",
  fieldBg: "#f9fbfc",
  background: "#f3f6f8",
  danger: "#b83942",
};

function OverviewIcon(props) {
  return (
    <SvgIcon {...props}>
      <path
        d="M3 3h8v8H3zM13 3h8v5h-8zM3 13h8v8H3zM13 10h8v11h-8z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}

function ReportsIcon(props) {
  return (
    <SvgIcon {...props}>
      <path
        d="M4 3v17h17M8 16v-5m5 5V6m5 10V9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}

function RecordsIcon(props) {
  return (
    <SvgIcon {...props}>
      <path
        d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  );
}

const navigationIcons = {
  dashboard: OverviewIcon,
  doctors: PersonOutlined,
  services: MedicalServicesIcon,
  appointments: CalendarMonthIcon,
  schedules: CalendarMonthIcon,
  profile: PersonOutlined,
  notifications: NotificationsOutlinedIcon,
  support: SupportAgentIcon,
  "identity-verification": VerifiedUserIcon,
  "identity-verifications": VerifiedUserIcon,
  patients: PersonOutlined,
  receptionists: PersonOutlined,
  users: PersonOutlined,
  "clinic-admins": PersonOutlined,
  clinic: LocationOnIcon,
  clinics: LocationOnIcon,
  reports: ReportsIcon,
  "audit-logs": RecordsIcon,
};

const drawerPaperSx = {
  width: drawerWidth,
  maxWidth: "calc(100vw - 24px)",
  boxSizing: "border-box",
  bgcolor: "#fff",
  borderRight: `1px solid ${colors.border}`,
  overflow: "hidden",
};

export default function DashboardLayout({ pages = [] }) {
  const { user, logout } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const basePath = ROLE_ROUTES[user.role].replace("/dashboard", "");

  const navigation = NAVIGATION[user.role] || [];

  const availablePages = ["dashboard", ...pages.map((page) => page.path)];

  const currentPage = navigation.find(
    (item) => location.pathname === `${basePath}/${item.path}`,
  );

  const [unreadCount, setUnreadCount] = useState(0);

  const supportsNotifications = ["PATIENT", "RECEPTIONIST"].includes(user.role);

  useEffect(() => {
    if (!supportsNotifications) return;

    let active = true;

    async function loadUnreadCount() {
      try {
        const response = await api.get("/notifications/unread-count");

        if (active) {
          setUnreadCount(response.data.unreadCount);
        }
      } catch {
      }
    }

    loadUnreadCount();

    const interval = setInterval(loadUnreadCount, 15000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [supportsNotifications, location.pathname, user.id]);

  async function handleLogout() {
    setError("");
    setLoggingOut(true);

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      setError("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: 0,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 2.5,
          py: 3,
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            flexShrink: 0,
            borderRadius: "13px",
            bgcolor: colors.tint,
            color: colors.accent,
            display: "grid",
            placeItems: "center",
          }}
        >
          <LocalHospitalIcon sx={{ fontSize: 25 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 22,
              lineHeight: 1.15,
              fontWeight: 700,
              letterSpacing: "-0.025em",
              color: colors.accent,
            }}
          >
            EMedicare
          </Typography>
          <Typography sx={{ fontSize: 11, mt: 0.5, color: colors.muted }}>
            Healthcare management
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: colors.border, mx: 2.5 }} />

      <Box
        sx={{
          mx: 2,
          mt: 2.5,
          mb: 2,
          px: 1.5,
          py: 1.25,
          borderRadius: "10px",
          bgcolor: colors.fieldBg,
          border: `1px solid ${colors.border}`,
          flexShrink: 0,
        }}
      >
        <Typography
          sx={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.11em",
            color: colors.muted,
            textTransform: "uppercase",
          }}
        >
          Workspace
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, mt: 0.4 }}>
          <Box
            aria-hidden="true"
            sx={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              bgcolor: colors.accent,
              flexShrink: 0,
            }}
          />
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 700,
              color: colors.label,
              overflowWrap: "anywhere",
            }}
          >
            {ROLE_LABELS[user.role]}
          </Typography>
        </Box>
      </Box>

      <Box
        component="nav"
        aria-label="Dashboard navigation"
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          px: 1.5,
          pb: 2,
          scrollbarWidth: "thin",
        }}
      >
        <Typography
          sx={{
            px: 1.5,
            mb: 1,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: colors.muted,
          }}
        >
          NAVIGATION
        </Typography>
        <List disablePadding>
          {navigation.map((item) => {
            const target = `${basePath}/${item.path}`;
            const enabled = availablePages.includes(item.path);
            const selected = location.pathname === target;
            const Icon = navigationIcons[item.path] || MedicalServicesIcon;
            const showUnread =
              item.path === "notifications" &&
              supportsNotifications &&
              unreadCount > 0;

            return (
              <ListItemButton
                key={item.path}
                component={enabled ? Link : "div"}
                {...(enabled ? { to: target } : {})}
                selected={selected}
                disabled={!enabled}
                aria-current={selected ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                sx={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.3,
                  minHeight: 44,
                  px: 1.5,
                  py: 1,
                  mb: 0.5,
                  borderRadius: "10px",
                  color: colors.label,
                  transition: "background-color .18s ease, color .18s ease",
                  "&:hover": { bgcolor: colors.fieldBg, color: colors.accent },
                  "&.Mui-selected": {
                    bgcolor: colors.tint,
                    color: colors.accentDark,
                    "&:hover": { bgcolor: "#d9ecef" },
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      left: 0,
                      top: 10,
                      bottom: 10,
                      width: 3,
                      borderRadius: "0 4px 4px 0",
                      bgcolor: colors.accent,
                    },
                  },
                  "&.Mui-focusVisible": {
                    outline: `2px solid ${colors.accent}`,
                    outlineOffset: -2,
                  },
                  "@media (prefers-reduced-motion: reduce)": {
                    transition: "none",
                  },
                }}
              >
                <Icon
                  aria-hidden="true"
                  sx={{
                    fontSize: 20,
                    flexShrink: 0,
                    color: selected ? colors.accent : colors.muted,
                  }}
                />
                <ListItemText
                  primary={item.label}
                  sx={{
                    m: 0,
                    minWidth: 0,
                    "& .MuiListItemText-primary": {
                      fontSize: 13.5,
                      lineHeight: 1.4,
                      fontWeight: selected ? 700 : 500,
                      overflowWrap: "anywhere",
                    },
                  }}
                />
                {showUnread && (
                  <Box
                    component="span"
                    aria-label={`${unreadCount} unread notifications`}
                    sx={{
                      minWidth: 23,
                      height: 21,
                      px: 0.65,
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "7px",
                      bgcolor: colors.accent,
                      color: "#fff",
                      fontSize: 10.5,
                      fontWeight: 700,
                    }}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Box>
                )}
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      <Box
        sx={{
          px: 2.5,
          pt: 1.5,
          pb: 2,
          flexShrink: 0,
          borderTop: `1px solid ${colors.border}`,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
          <LocalHospitalIcon sx={{ color: colors.accent, fontSize: 16 }} />
          <Typography
            sx={{ color: colors.muted, fontSize: 11.5, fontWeight: 600 }}
          >
            Healthcare, made simpler.
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: colors.background,
        minWidth: 0,
      }}
    >
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": drawerPaperSx,
        }}
      >
        {drawerContent}
      </Drawer>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            ...drawerPaperSx,
            boxShadow: "12px 0 36px rgba(27, 42, 54, 0.14)",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      <Box sx={{ flex: "1 1 0%", minWidth: 0 }}>
        <AppBar
          position="sticky"
          color="inherit"
          elevation={0}
          sx={{
            bgcolor: "#fff",
            color: colors.text,
            borderBottom: `1px solid ${colors.border}`,
            boxShadow: "0 3px 14px rgba(27, 42, 54, 0.035)",
          }}
        >
          <Toolbar
            disableGutters
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 1, sm: 2 },
              px: { xs: 1.5, sm: 3 },
              py: 1,
              minHeight: { xs: 64, sm: 72 },
            }}
          >
            <IconButton
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              sx={{
                display: { xs: "inline-flex", md: "none" },
                width: 38,
                height: 38,
                flexShrink: 0,
                borderRadius: "10px",
                color: colors.accent,
                bgcolor: colors.tint,
                "&:hover": { bgcolor: "#d9ecef" },
              }}
            >
              <MenuIcon />
            </IconButton>

            <Box sx={{ flex: "1 1 0%", minWidth: 0 }}>
              <Typography
                noWrap
                sx={{
                  display: { xs: "none", sm: "block" },
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: colors.muted,
                  mb: 0.25,
                }}
              >
                {ROLE_LABELS[user.role]} workspace
              </Typography>
              <Typography
                component="div"
                sx={{
                  fontSize: { xs: 15, sm: 19 },
                  lineHeight: 1.25,
                  fontWeight: 700,
                  color: colors.text,
                  overflowWrap: "anywhere",
                }}
              >
                {currentPage?.label || "EMedicare"}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                minWidth: 0,
                flexShrink: 0,
              }}
            >
              <Avatar
                sx={{
                  width: { xs: 34, sm: 40 },
                  height: { xs: 34, sm: 40 },
                  bgcolor: colors.tint,
                  color: colors.accentDark,
                  fontSize: 16,
                  fontWeight: 700,
                  border: "1px solid #d3e8eb",
                }}
              >
                {user.full_name.charAt(0).toUpperCase()}
              </Avatar>
              <Box
                sx={{
                  display: { xs: "none", sm: "block" },
                  minWidth: 0,
                  maxWidth: { sm: 130, lg: 220 },
                }}
              >
                <Typography
                  noWrap
                  title={user.full_name}
                  sx={{ fontSize: 13.5, fontWeight: 700, color: colors.text }}
                >
                  {user.full_name}
                </Typography>
                <Typography noWrap sx={{ fontSize: 11.5, color: colors.muted }}>
                  {ROLE_LABELS[user.role]}
                </Typography>
              </Box>
            </Box>

            <Box
              aria-hidden="true"
              sx={{
                display: { xs: "none", sm: "block" },
                width: "1px",
                height: 32,
                bgcolor: colors.border,
                flexShrink: 0,
              }}
            />

            <Button
              color="error"
              variant="outlined"
              startIcon={<LogoutIcon sx={{ fontSize: 18 }} />}
              onClick={handleLogout}
              disabled={loggingOut}
              sx={{
                display: { xs: "none", sm: "inline-flex" },
                flexShrink: 0,
                minHeight: 38,
                px: 1.5,
                borderRadius: "10px",
                borderColor: "#efd4d7",
                color: colors.danger,
                fontSize: 13,
                fontWeight: 600,
                textTransform: "none",
                "&:hover": { bgcolor: "#fff1f2", borderColor: colors.danger },
              }}
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </Button>
            <IconButton
              aria-label="Logout"
              title="Logout"
              onClick={handleLogout}
              disabled={loggingOut}
              sx={{
                display: { xs: "inline-flex", sm: "none" },
                flexShrink: 0,
                width: 38,
                height: 38,
                borderRadius: "10px",
                border: "1px solid #efd4d7",
                color: colors.danger,
                "&:hover": { bgcolor: "#fff1f2" },
              }}
            >
              <LogoutIcon sx={{ fontSize: 19 }} />
            </IconButton>
          </Toolbar>
        </AppBar>

        <Box
          component="main"
          sx={{ width: "100%", minWidth: 0, p: { xs: 1.5, sm: 2.5, lg: 3 } }}
        >
          {error && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: "10px" }}>
              {error}
            </Alert>
          )}

          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
