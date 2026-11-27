import { useCallback, useEffect, useId, useState } from "react";

import {
  Alert,
  Avatar,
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
  MenuItem,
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

import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import SearchIcon from "@mui/icons-material/Search";

import api from "../../api/axios";

const endpoint = "/clinic-admin/receptionists";

const emptyForm = {
  full_name: "",
  email: "",
  phone: "",
  password: "",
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
        height: 27,
        maxWidth: "100%",
        bgcolor: bg,
        color: fg,
        fontWeight: 600,
        fontSize: 12,
        borderRadius: "8px",
        "& .MuiChip-label": { px: 1 },
      }}
    />
  );
}

function StaffIdentity({ user }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
      <Avatar
        sx={{
          width: 46,
          height: 46,
          flexShrink: 0,
          bgcolor: colors.tint,
          color: colors.accentDark,
          fontSize: 17,
          fontWeight: 700,
          borderRadius: "12px",
        }}
      >
        {user.full_name.charAt(0).toUpperCase()}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{ fontSize: 15, fontWeight: 700, overflowWrap: "anywhere" }}
        >
          {user.full_name}
        </Typography>
        <Typography
          sx={{ fontSize: 13, color: colors.muted, overflowWrap: "anywhere" }}
        >
          {user.email}
        </Typography>
      </Box>
    </Box>
  );
}

function AccountStatus({ user }) {
  return (
    <StatusBadge
      label={user.account_status}
      tone={
        user.account_status === "ACTIVE"
          ? "green"
          : user.account_status === "SUSPENDED"
            ? "amber"
            : "neutral"
      }
    />
  );
}

function EmailStatus({ user }) {
  const Icon = user.email_verified
    ? CheckCircleOutlinedIcon
    : CancelOutlinedIcon;
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 0.6,
        color: user.email_verified ? badgeTones.green.fg : badgeTones.amber.fg,
      }}
    >
      <Icon sx={{ fontSize: 17, flexShrink: 0 }} />
      <Typography sx={{ fontSize: 13, fontWeight: 500 }}>
        {user.email_verified ? "Email verified" : "Email unverified"}
      </Typography>
    </Box>
  );
}

function StaffActions({ user, saving, onEdit, onStatus, compact = false }) {
  const active = user.account_status === "ACTIVE";
  return (
    <Box
      sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}
    >
      <Button
        variant="outlined"
        size="small"
        onClick={() => onEdit(user)}
        disabled={saving}
        sx={{
          ...outlineButtonSx,
          minHeight: compact ? 36 : 44,
          px: 1.5,
          fontSize: 13,
          flex: compact ? "0 0 auto" : "1 1 85px",
        }}
      >
        Edit
      </Button>
      {user.account_status !== "SUSPENDED" ? (
        <Button
          variant="outlined"
          size="small"
          color={active ? "error" : "success"}
          onClick={() => onStatus(user)}
          disabled={saving}
          sx={{
            ...buttonBase,
            minHeight: compact ? 36 : 44,
            px: 1.5,
            fontSize: 13,
            flex: compact ? "0 0 auto" : "1 1 115px",
          }}
        >
          {active ? "Deactivate" : "Activate"}
        </Button>
      ) : (
        <Typography
          sx={{ fontSize: 12, color: colors.muted, flexBasis: "100%" }}
        >
          Suspended by system admin
        </Typography>
      )}
    </Box>
  );
}

export default function Receptionists() {
  const [receptionists, setReceptionists] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve receptionists
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(endpoint);

      setReceptionists(response.data.receptionists);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to retrieve receptionists.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Open registration dialog
  function handleAdd() {
    setEditingUser(null);
    setForm({ ...emptyForm });
    setFormError("");
    setOpen(true);
  }

  // Open edit dialog
  function handleEdit(user) {
    setEditingUser(user);

    setForm({
      full_name: user.full_name,
      email: user.email,
      phone: user.phone || "",
      password: "",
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

  // Register or update receptionist
  async function handleSubmit(e) {
    e.preventDefault();

    setFormError("");
    setSaving(true);

    try {
      let response;

      if (editingUser) {
        response = await api.patch(`${endpoint}/${editingUser.id}/profile`, {
          full_name: form.full_name,
          phone: form.phone,
        });
      } else {
        response = await api.post(endpoint, form);
      }

      setSuccess(response.data.message);
      setOpen(false);
      setForm({ ...emptyForm });

      await loadData();
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to save receptionist.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Change account status
  async function handleStatus(user) {
    const newStatus =
      user.account_status === "ACTIVE" ? "DEACTIVATED" : "ACTIVE";

    const action = newStatus === "ACTIVE" ? "activate" : "deactivate";

    if (
      !window.confirm(`Are you sure you want to ${action} ${user.full_name}?`)
    ) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await api.patch(`${endpoint}/${user.id}/status`, {
        account_status: newStatus,
      });

      setSuccess(response.data.message);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update account status.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Search and filter
  const filteredUsers = receptionists.filter((user) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [user.full_name, user.email, user.phone].some(
      (value) => (value || "").toLowerCase().includes(query),
    );

    const matchesStatus =
      statusFilter === "ALL" || user.account_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statistics = [
    {
      label: "Total Receptionists",
      value: receptionists.length,
      tone: "teal",
      icon: PersonOutlinedIcon,
    },
    {
      label: "Active Accounts",
      value: receptionists.filter((u) => u.account_status === "ACTIVE").length,
      tone: "green",
      icon: CheckCircleOutlinedIcon,
    },
    {
      label: "Inactive / Suspended",
      value: receptionists.filter((u) => u.account_status !== "ACTIVE").length,
      tone: "red",
      icon: CancelOutlinedIcon,
    },
  ];

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "receptionistManagement",
        minWidth: 0,
        width: "100%",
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
              EMedicare / Clinic Admin Portal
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
              Receptionist Management
            </Typography>
            <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
              Register and manage reception staff at your clinic.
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
              "@container receptionistManagement (min-width: 620px)": {
                width: "auto",
              },
            }}
          >
            Add Receptionist
          </Button>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: { xs: 1.25, sm: 2 },
            "@container receptionistManagement (min-width: 560px)": {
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
                  "@container receptionistManagement (min-width: 560px)": {
                    gridColumn: "auto",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: { xs: 1.25, sm: 2 },
                    "@container receptionistManagement (max-width: 559px)": {
                      flexDirection: index === 0 ? "row" : "column",
                      alignItems: "flex-start",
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
                      {loading || error ? "—" : item.value}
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
                mb: 2.25,
              }}
            >
              <SectionHeading
                title="Receptionist Directory"
                description="Find staff by name, email, phone number or account status."
              />
              {!loading && !error && (
                <StatusBadge
                  label={`${filteredUsers.length} ${filteredUsers.length === 1 ? "receptionist" : "receptionists"} found`}
                  tone="teal"
                />
              )}
            </Box>
            <Box
              sx={{
                display: "grid",
                gap: 1.75,
                gridTemplateColumns: "minmax(0, 1fr)",
                "@container receptionistManagement (min-width: 530px)": {
                  gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 1fr)",
                },
              }}
            >
              <Field
                label="Search receptionists"
                placeholder="Name, email or phone number"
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
              <Field
                select
                label="Account Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                <MenuItem value="ACTIVE">Active</MenuItem>
                <MenuItem value="DEACTIVATED">Deactivated</MenuItem>
                <MenuItem value="SUSPENDED">Suspended</MenuItem>
              </Field>
            </Box>
          </Box>

          {loading ? (
            <Box sx={{ p: 5, textAlign: "center" }}>
              <CircularProgress sx={{ color: colors.accent }} />
            </Box>
          ) : filteredUsers.length === 0 ? (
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
                <PersonOutlinedIcon />
              </Box>
              <Typography fontWeight={700}>
                {error
                  ? "Unable to display receptionists."
                  : "No receptionists found."}
              </Typography>
              {!error && (
                <Typography sx={{ fontSize: 13, color: colors.muted }}>
                  {search || statusFilter !== "ALL"
                    ? "Try another search or select a different account status."
                    : "Register a receptionist to start building your clinic's reception team."}
                </Typography>
              )}
            </Box>
          ) : (
            <>
              <TableContainer
                sx={{
                  display: "none",
                  "@container receptionistManagement (min-width: 820px)": {
                    display: "block",
                  },
                }}
              >
                <Table
                  sx={{
                    minWidth: 800,
                    "& .MuiTableCell-root": {
                      borderColor: "#e6ecef",
                      px: 2.25,
                      py: 2.25,
                      fontSize: 14,
                      verticalAlign: "middle",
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
                      <TableCell sx={{ width: "34%" }}>Receptionist</TableCell>
                      <TableCell sx={{ width: "22%" }}>Phone Number</TableCell>
                      <TableCell sx={{ width: "23%" }}>
                        Account &amp; Email
                      </TableCell>
                      <TableCell sx={{ minWidth: 175 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id} hover>
                        <TableCell>
                          <StaffIdentity user={user} />
                        </TableCell>
                        <TableCell sx={{ overflowWrap: "anywhere" }}>
                          {user.phone || "—"}
                        </TableCell>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-start",
                              gap: 0.75,
                            }}
                          >
                            <AccountStatus user={user} />
                            <EmailStatus user={user} />
                          </Box>
                        </TableCell>
                        <TableCell>
                          <StaffActions
                            compact
                            user={user}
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
                  "@container receptionistManagement (min-width: 650px)": {
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  },
                  "@container receptionistManagement (min-width: 820px)": {
                    display: "none",
                  },
                }}
              >
                {filteredUsers.map((user) => (
                  <Paper
                    key={user.id}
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
                    <StaffIdentity user={user} />
                    <Divider sx={{ borderColor: colors.border }} />
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                        gap: 1.5,
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{ fontSize: 12, color: colors.muted, mb: 0.5 }}
                        >
                          Phone number
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 14,
                            fontWeight: 600,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {user.phone || "—"}
                        </Typography>
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{ fontSize: 12, color: colors.muted, mb: 0.5 }}
                        >
                          Account status
                        </Typography>
                        <AccountStatus user={user} />
                      </Box>
                      <Box sx={{ gridColumn: "1 / -1" }}>
                        <EmailStatus user={user} />
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        mt: "auto",
                        pt: 1.5,
                        borderTop: `1px solid ${colors.border}`,
                      }}
                    >
                      <StaffActions
                        user={user}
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
              bgcolor: "#f4f9fa",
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
              EMedicare / Reception Staff
            </Typography>
            <Typography
              component="h2"
              sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.25 }}
            >
              {editingUser ? "Edit Receptionist" : "Register Receptionist"}
            </Typography>
            <Typography sx={{ mt: 0.75, fontSize: 13, color: colors.muted }}>
              {editingUser
                ? "Update the staff member's personal and contact details."
                : "Create a staff account for your clinic."}
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2.5 }}>
            <Stack spacing={2.25}>
              {formError && <Alert severity="error">{formError}</Alert>}
              <SectionHeading title="Personal & Contact Information" />
              <Field
                label="Full Name"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                required
              />
              <Field
                label="Email Address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                disabled={Boolean(editingUser)}
                required
              />
              <Field
                label="Phone Number"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
              />
              {!editingUser && (
                <>
                  <Divider sx={{ borderColor: colors.border }} />
                  <SectionHeading title="Account Setup" />
                  <Field
                    label="Initial Password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    helperText="Minimum 8 characters with letters and numbers"
                    required
                  />
                  <Alert
                    severity="info"
                    sx={{
                      borderRadius: "10px",
                      bgcolor: colors.tint,
                      color: colors.accentDark,
                      "& .MuiAlert-icon": { color: colors.accent },
                    }}
                  >
                    The receptionist will be assigned to your clinic
                    automatically.
                  </Alert>
                </>
              )}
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
                : editingUser
                  ? "Save Changes"
                  : "Register Receptionist"}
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
