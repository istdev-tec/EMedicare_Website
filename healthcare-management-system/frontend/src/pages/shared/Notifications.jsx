import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Snackbar,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";

import api from "../../api/axios";

const endpoint = "/notifications";

function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
}

// Shared EMedicare presentation tokens.
const colors = {
  accent: "#237a8a",
  dark: "#1b6372",
  deep: "#154c5d",
  text: "#1b2a36",
  label: "#3d5260",
  muted: "#647885",
  border: "#dce5e9",
  tint: "#e3f1f3",
};

const panelSx = {
  minWidth: 0,
  borderRadius: "18px",
  borderColor: colors.border,
  bgcolor: "#fff",
  boxShadow: "0 5px 22px rgba(27, 42, 54, .045)",
};

const buttonSx = {
  minHeight: 42,
  borderRadius: "10px",
  textTransform: "none",
  fontWeight: 650,
  lineHeight: 1.4,
  "&.Mui-focusVisible": {
    outline: `3px solid ${colors.accent}`,
    outlineOffset: 3,
  },
};

const readButtonSx = {
  ...buttonSx,
  color: colors.dark,
  bgcolor: "#fff",
  borderColor: "#bfd9de",
  px: 1.5,
  minHeight: 40,
  flexShrink: 0,
  "&:hover": { bgcolor: colors.tint, borderColor: colors.accent },
};

function IconTile({ icon: Icon, color, background, size = 44 }) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        display: "grid",
        placeItems: "center",
        borderRadius: "13px",
        color,
        bgcolor: background,
      }}
    >
      <Icon sx={{ fontSize: size >= 44 ? 24 : 20 }} />
    </Box>
  );
}

function NotificationStat({ label, value, icon, color, background }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        ...panelSx,
        p: 1.25,
        display: "flex",
        flexDirection: "column",
        gap: 0.9,
        "@container notification-center (min-width: 620px)": {
          p: 2,
          flexDirection: "row",
          alignItems: "center",
          gap: 1.5,
        },
      }}
    >
      <IconTile icon={icon} color={color} background={background} size={40} />
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: { xs: 25, sm: 29 },
            fontWeight: 750,
            color: colors.text,
            lineHeight: 1.1,
            fontVariantNumeric: "tabular-nums",
            overflowWrap: "anywhere",
          }}
        >
          {value}
        </Typography>
        <Typography
          sx={{
            mt: 0.5,
            fontSize: 13,
            color: colors.muted,
            fontWeight: 600,
            lineHeight: 1.35,
          }}
        >
          {label}
        </Typography>
      </Box>
    </Paper>
  );
}

function NotificationRow({ notification, saving, onMarkRead }) {
  const unread = !notification.is_read;
  return (
    <Box
      component="li"
      sx={{
        listStyle: "none",
        position: "relative",
        minWidth: 0,
        border: `1px solid ${unread ? "#c7e0e4" : colors.border}`,
        bgcolor: unread ? "#f1f9fa" : "#fff",
        borderRadius: "14px",
        overflow: "hidden",
        p: 1.5,
        "@container notification-center (min-width: 620px)": { p: 2.25 },
        "&::before": unread
          ? {
              content: '""',
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: 3,
              bgcolor: colors.accent,
            }
          : {},
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          gap: 1.25,
          minWidth: 0,
        }}
      >
        <IconTile
          icon={unread ? NotificationsOutlinedIcon : EmailOutlinedIcon}
          color={unread ? colors.dark : colors.muted}
          background={unread ? "#dceff1" : "#edf2f5"}
        />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 0.75,
              minWidth: 0,
            }}
          >
            <Typography
              component="h3"
              sx={{
                fontSize: 16,
                fontWeight: unread ? 750 : 650,
                color: colors.text,
                lineHeight: 1.45,
                minWidth: 0,
                flex: "1 1 150px",
                overflowWrap: "anywhere",
              }}
            >
              {notification.title}
            </Typography>
            <Chip
              size="small"
              label={unread ? "New" : "Read"}
              icon={
                unread ? (
                  <Box
                    component="span"
                    sx={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      bgcolor: colors.accent,
                    }}
                  />
                ) : (
                  <CheckCircleOutlinedIcon />
                )
              }
              sx={{
                height: 25,
                flexShrink: 0,
                fontSize: 11.5,
                fontWeight: 700,
                bgcolor: unread ? "#d9eff1" : "#f0f3f5",
                color: unread ? colors.deep : colors.muted,
                "& .MuiChip-icon": { color: "inherit", fontSize: 15, ml: 1 },
                "& .MuiChip-label": { px: 1 },
              }}
            />
          </Box>
          <Typography
            sx={{
              mt: 0.65,
              fontSize: 14,
              lineHeight: 1.75,
              color: colors.label,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {notification.message}
          </Typography>
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          mt: 1.5,
          minWidth: 0,
          "@container notification-center (min-width: 620px)": {
            pl: "54px",
            mt: 1.25,
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.75,
            minWidth: 0,
            color: colors.muted,
          }}
        >
          <CalendarMonthIcon sx={{ fontSize: 16, flexShrink: 0 }} />
          <Typography
            component="time"
            dateTime={notification.created_at}
            sx={{
              fontSize: 12,
              lineHeight: 1.5,
              overflowWrap: "anywhere",
            }}
          >
            {formatDate(notification.created_at)}
          </Typography>
        </Box>
        {unread && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<CheckCircleOutlinedIcon />}
            onClick={() => onMarkRead(notification)}
            disabled={saving}
            sx={{ ...readButtonSx, ml: "auto" }}
          >
            Mark as Read
          </Button>
        )}
      </Box>
    </Box>
  );
}

function InboxTabLabel({ label, count }) {
  return (
    <Box
      component="span"
      sx={{ display: "inline-flex", alignItems: "center", gap: 0.8 }}
    >
      {label}
      <Box
        component="span"
        sx={{
          px: 0.8,
          py: 0.2,
          borderRadius: "7px",
          bgcolor: "rgba(35, 122, 138, .10)",
          fontSize: 12,
          fontWeight: 750,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {count}
      </Box>
    </Box>
  );
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [tab, setTab] = useState(0);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve user notifications
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(endpoint);

      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unreadCount);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to retrieve notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Mark an individual notification as read
  async function handleMarkRead(notification) {
    if (notification.is_read) return;

    setSaving(true);
    setError("");

    try {
      await api.patch(`${endpoint}/${notification.id}/read`);

      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update notification.");
    } finally {
      setSaving(false);
    }
  }

  // Mark all notifications as read
  async function handleMarkAllRead() {
    setSaving(true);
    setError("");

    try {
      const response = await api.patch(`${endpoint}/read-all`);

      setSuccess(response.data.message);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update notifications.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Filter notifications
  const displayedNotifications =
    tab === 0
      ? notifications
      : notifications.filter((notification) => !notification.is_read);

  return (
    <Stack
      spacing={{ xs: 2, sm: 2.5 }}
      sx={{
        width: "100%",
        minWidth: 0,
        containerType: "inline-size",
        containerName: "notification-center",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: { xs: 1.5, sm: 2 },
          minWidth: 0,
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
            EMedicare / Notification Centre
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 25, sm: 30 },
              fontWeight: 700,
              lineHeight: 1.2,
              letterSpacing: "-.025em",
              color: colors.text,
              overflowWrap: "anywhere",
            }}
          >
            Notifications
          </Typography>
          <Typography
            sx={{
              mt: 0.75,
              fontSize: 14,
              lineHeight: 1.6,
              color: colors.muted,
            }}
          >
            Stay updated with your latest healthcare activities.
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            flexWrap: "wrap",
            gap: 1,
            width: "100%",
            minWidth: 0,
            "@container notification-center (min-width: 650px)": {
              width: "auto",
            },
          }}
        >
          <Button
            variant="outlined"
            onClick={loadData}
            disabled={loading || saving}
            aria-label="Refresh notifications"
            title="Refresh notifications"
            sx={{ ...readButtonSx, minHeight: 42, minWidth: 44, px: 1.1 }}
          >
            <RefreshIcon sx={{ fontSize: 21 }} />
          </Button>
          <Button
            variant="contained"
            disableElevation
            startIcon={<CheckCircleOutlinedIcon />}
            onClick={handleMarkAllRead}
            disabled={loading || saving || unreadCount === 0}
            sx={{
              ...buttonSx,
              bgcolor: colors.accent,
              color: "#fff",
              px: 1.75,
              maxWidth: "100%",
              whiteSpace: "normal",
              boxShadow: "0 8px 18px rgba(35, 122, 138, .28)",
              "&:hover": {
                bgcolor: colors.dark,
                boxShadow: "0 10px 22px rgba(35, 122, 138, .34)",
              },
              "&.Mui-disabled": {
                bgcolor: "#e8edef",
                color: "#7d8c97",
                boxShadow: "none",
              },
            }}
          >
            Mark All as Read
          </Button>
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: { xs: 1, sm: 1.5 },
        }}
      >
        {[
          {
            label: "Total",
            value: notifications.length,
            icon: NotificationsOutlinedIcon,
            color: colors.dark,
            background: colors.tint,
          },
          {
            label: "Unread",
            value: unreadCount,
            icon: EmailOutlinedIcon,
            color: "#946317",
            background: "#fff1d9",
          },
          {
            label: "Read",
            value: notifications.filter((item) => item.is_read).length,
            icon: CheckCircleOutlinedIcon,
            color: "#28764d",
            background: "#e4f3ea",
          },
        ].map((item) => (
          <NotificationStat
            key={item.label}
            {...item}
            value={loading || error ? "—" : item.value}
          />
        ))}
      </Box>

      {error && (
        <Alert severity="error" sx={{ borderRadius: "12px" }}>
          {error}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ ...panelSx, overflow: "hidden" }}>
        <Box sx={{ px: { xs: 1.5, sm: 2.5 }, pt: { xs: 2, sm: 2.5 }, pb: 1.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              aria-hidden="true"
              sx={{
                width: 4,
                height: 22,
                borderRadius: "4px",
                bgcolor: colors.accent,
              }}
            />
            <Typography
              component="h2"
              sx={{
                fontSize: 20,
                fontWeight: 750,
                color: colors.text,
                letterSpacing: "-.02em",
              }}
            >
              Your inbox
            </Typography>
          </Box>
          <Typography
            sx={{ mt: 0.5, fontSize: 13, color: colors.muted, lineHeight: 1.6 }}
          >
            Browse updates and keep track of messages you have read.
          </Typography>
          <Tabs
            value={tab}
            onChange={(e, value) => setTab(value)}
            aria-label="Notification filters"
            sx={{
              mt: 1.75,
              p: 0.5,
              bgcolor: "#edf3f5",
              borderRadius: "12px",
              minHeight: 0,
              width: "100%",
              maxWidth: 380,
              "& .MuiTabs-indicator": { display: "none" },
              "& .MuiTabs-flexContainer, & .MuiTabs-list": { gap: 0.5 },
              "& .MuiTab-root": {
                flex: 1,
                minWidth: 0,
                minHeight: 42,
                px: 0.75,
                borderRadius: "9px",
                fontWeight: 650,
                fontSize: 14,
                textTransform: "none",
                color: colors.muted,
              },
              "& .Mui-selected": {
                bgcolor: "#fff",
                color: `${colors.dark} !important`,
                boxShadow: "0 2px 6px rgba(27,42,54,.09)",
              },
              "& .MuiTab-root.Mui-focusVisible": {
                outline: `2px solid ${colors.accent}`,
                outlineOffset: -2,
              },
            }}
          >
            <Tab
              id="notifications-tab-all"
              aria-controls="notifications-panel"
              label={<InboxTabLabel label="All" count={notifications.length} />}
            />
            <Tab
              id="notifications-tab-unread"
              aria-controls="notifications-panel"
              label={<InboxTabLabel label="Unread" count={unreadCount} />}
            />
          </Tabs>
        </Box>
        <Box
          id="notifications-panel"
          role="tabpanel"
          aria-labelledby={
            tab === 0 ? "notifications-tab-all" : "notifications-tab-unread"
          }
          aria-busy={loading}
          sx={{
            borderTop: `1px solid ${colors.border}`,
            p: { xs: 1.25, sm: 2 },
            bgcolor: "#f9fbfc",
            minWidth: 0,
          }}
        >
          {loading ? (
            <Box role="status" sx={{ py: 6, textAlign: "center" }}>
              <CircularProgress size={30} sx={{ color: colors.accent }} />
              <Typography sx={{ mt: 1.5, fontSize: 13, color: colors.muted }}>
                Loading notifications…
              </Typography>
            </Box>
          ) : (
            <>
              {displayedNotifications.length > 0 && (
                <Box
                  component="ul"
                  sx={{ m: 0, p: 0, display: "grid", gap: 1.25 }}
                >
                  {displayedNotifications.map((notification) => (
                    <NotificationRow
                      key={notification.id}
                      notification={notification}
                      saving={saving}
                      onMarkRead={handleMarkRead}
                    />
                  ))}
                </Box>
              )}
              {!error && displayedNotifications.length === 0 && (
                <Stack
                  spacing={1.25}
                  alignItems="center"
                  sx={{ py: { xs: 5, sm: 7 }, px: 2, textAlign: "center" }}
                >
                  <IconTile
                    icon={
                      tab === 0
                        ? NotificationsOutlinedIcon
                        : CheckCircleOutlinedIcon
                    }
                    color={colors.dark}
                    background={colors.tint}
                    size={64}
                  />
                  <Typography
                    component="h3"
                    sx={{ fontSize: 18, fontWeight: 700, color: colors.text }}
                  >
                    {tab === 0
                      ? "No notifications yet"
                      : "You're all caught up!"}
                  </Typography>
                  <Typography
                    sx={{ fontSize: 14, color: colors.muted, maxWidth: 340 }}
                  >
                    {tab === 0
                      ? "You do not have any notifications."
                      : "You have no unread notifications."}
                  </Typography>
                </Stack>
              )}
            </>
          )}
        </Box>
      </Paper>
      <Snackbar
        open={Boolean(success)}
        autoHideDuration={4000}
        onClose={() => setSuccess("")}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
