import { useEffect, useId, useState } from "react";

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
import { ROLE_LABELS } from "../../config/roles";

const emptyForm = {
  full_name: "",
  email: "",
  phone: "",
  password: "",
  clinic_id: "",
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

function UserIdentity({ user }) {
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
        {(user.full_name || "?").charAt(0).toUpperCase()}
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

function UserActions({
  user,
  adminsOnly,
  saving,
  onEdit,
  onStatus,
  compact = false,
}) {
  const active = user.account_status === "ACTIVE";
  const actionSx = {
    ...buttonBase,
    minHeight: compact ? 36 : 44,
    px: 1.5,
    fontSize: 13,
    flex: compact ? "0 0 auto" : "1 1 auto",
  };

  return (
    <Box
      sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}
    >
      {adminsOnly && (
        <Button
          variant="outlined"
          size="small"
          onClick={() => onEdit(user)}
          disabled={saving}
          sx={{ ...outlineButtonSx, ...actionSx }}
        >
          Edit
        </Button>
      )}
      {user.role !== "SUPER_ADMIN" && (
        <Button
          variant="outlined"
          size="small"
          disabled={saving}
          color={active ? "error" : "success"}
          onClick={() =>
            onStatus(
              user,
              active ? (adminsOnly ? "DEACTIVATED" : "SUSPENDED") : "ACTIVE",
            )
          }
          sx={actionSx}
        >
          {active ? (adminsOnly ? "Deactivate" : "Suspend") : "Activate"}
        </Button>
      )}
      {user.role === "SUPER_ADMIN" && (
        <StatusBadge label="Protected" tone="neutral" />
      )}
    </Box>
  );
}

function RoleAndClinic({ user, clinicName }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{ fontSize: 14, fontWeight: 600, overflowWrap: "anywhere" }}
      >
        {ROLE_LABELS[user.role]}
      </Typography>
      <Typography
        sx={{
          mt: 0.4,
          fontSize: 13,
          color: colors.muted,
          overflowWrap: "anywhere",
        }}
      >
        Clinic: {clinicName}
      </Typography>
    </Box>
  );
}

function AccountDetails({ user }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 0.75,
        minWidth: 0,
      }}
    >
      <AccountStatus user={user} />
      <EmailStatus user={user} />
    </Box>
  );
}

export default function UserManagement({ adminsOnly = false }) {
  const [users, setUsers] = useState([]);
  const [clinics, setClinics] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // Load users and clinics
  useEffect(() => {
    Promise.all([
      api.get("/super-admin/users"),
      api.get("/super-admin/clinics"),
    ])
      .then(([usersResponse, clinicsResponse]) => {
        setUsers(usersResponse.data.users);
        setClinics(clinicsResponse.data.clinics);
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Unable to retrieve users.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  function getClinicName(id) {
    return clinics.find((clinic) => clinic.id === id)?.name || "—";
  }

  function handleAdd() {
    setEditingUser(null);
    setForm({ ...emptyForm });
    setFormError("");
    setOpen(true);
  }

  function handleEdit(user) {
    setEditingUser(user);

    setForm({
      full_name: user.full_name,
      email: user.email,
      phone: user.phone || "",
      password: "",
      clinic_id: user.clinic_id || "",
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

  // Create or update administrator
  async function handleSubmit(e) {
    e.preventDefault();

    setFormError("");
    setSaving(true);

    try {
      let response;

      if (editingUser) {
        response = await api.patch(`/super-admin/users/${editingUser.id}`, {
          full_name: form.full_name,
          phone: form.phone,
          clinic_id: form.clinic_id,
        });

        setUsers((previous) =>
          previous.map((user) =>
            user.id === editingUser.id ? response.data.user : user,
          ),
        );
      } else {
        response = await api.post("/super-admin/users/clinic-admin", form);

        setUsers((previous) => [response.data.user, ...previous]);
      }

      setSuccess(response.data.message);
      setOpen(false);
      setForm({ ...emptyForm });
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to save administrator.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Suspend, deactivate or activate account
  async function handleStatus(user, status) {
    if (
      !window.confirm(
        `Change the account status of ${user.full_name} to ${status}?`,
      )
    ) {
      return;
    }

    setError("");
    setSaving(true);

    try {
      const response = await api.patch(`/super-admin/users/${user.id}`, {
        account_status: status,
      });

      setUsers((previous) =>
        previous.map((item) =>
          item.id === user.id ? response.data.user : item,
        ),
      );

      setSuccess("Account status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update account status.",
      );
    } finally {
      setSaving(false);
    }
  }

  const displayedUsers = adminsOnly
    ? users.filter((user) => user.role === "CLINIC_ADMIN")
    : users;

  // Search and role filtering
  const filteredUsers = displayedUsers.filter((user) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      user.full_name,
      user.email,
      user.phone,
      getClinicName(user.clinic_id),
    ].some((value) => (value || "").toLowerCase().includes(query));

    const matchesRole =
      adminsOnly || roleFilter === "ALL" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const statistics = [
    {
      label: "Total Accounts",
      value: displayedUsers.length,
      tone: "teal",
      icon: PersonOutlinedIcon,
    },
    {
      label: "Active Accounts",
      value: displayedUsers.filter((u) => u.account_status === "ACTIVE").length,
      tone: "green",
      icon: CheckCircleOutlinedIcon,
    },
    {
      label: "Inactive / Suspended",
      value: displayedUsers.filter((u) => u.account_status !== "ACTIVE").length,
      tone: "red",
      icon: CancelOutlinedIcon,
    },
  ];

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "userManagement",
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
              EMedicare / Super Admin Portal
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
              {adminsOnly ? "Clinic Administrators" : "System Users"}
            </Typography>
            <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
              {adminsOnly
                ? "Register and manage clinic administrator accounts."
                : "View and manage accounts across the healthcare network."}
            </Typography>
          </Box>
          {adminsOnly && (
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
                "@container userManagement (min-width: 620px)": {
                  width: "auto",
                },
              }}
            >
              Add Administrator
            </Button>
          )}
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: { xs: 1.25, sm: 2 },
            "@container userManagement (min-width: 560px)": {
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
                  "@container userManagement (min-width: 560px)": {
                    gridColumn: "auto",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: { xs: 1.25, sm: 2 },
                    "@container userManagement (max-width: 559px)": {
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
                        overflowWrap: "anywhere",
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
                      {loading ? "—" : item.value}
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
                title={
                  adminsOnly ? "Administrator Directory" : "User Directory"
                }
                description={
                  adminsOnly
                    ? "Find administrator accounts and their clinic assignments."
                    : "Find accounts by name, email, phone, clinic or role."
                }
              />
              {!loading && !error && (
                <StatusBadge
                  label={`${filteredUsers.length} ${filteredUsers.length === 1 ? "account" : "accounts"} found`}
                  tone="teal"
                />
              )}
            </Box>
            <Box
              sx={{
                display: "grid",
                gap: 1.75,
                gridTemplateColumns: "minmax(0, 1fr)",
                "@container userManagement (min-width: 530px)": {
                  gridTemplateColumns: adminsOnly
                    ? "minmax(0, 500px)"
                    : "minmax(0, 1.5fr) minmax(0, 1fr)",
                },
              }}
            >
              <Field
                label={adminsOnly ? "Search administrators" : "Search users"}
                placeholder="Name, email, phone or clinic"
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
              {!adminsOnly && (
                <Field
                  select
                  label="Role"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <MenuItem value="ALL">All Roles</MenuItem>
                  {Object.entries(ROLE_LABELS).map(([role, label]) => (
                    <MenuItem key={role} value={role}>
                      {label}
                    </MenuItem>
                  ))}
                </Field>
              )}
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
                  ? "Unable to display users."
                  : adminsOnly
                    ? "No administrators found."
                    : "No users found."}
              </Typography>
              {!error && (
                <Typography sx={{ fontSize: 13, color: colors.muted }}>
                  {search || (!adminsOnly && roleFilter !== "ALL")
                    ? "Try a different search or filter."
                    : "No accounts are available in this directory."}
                </Typography>
              )}
            </Box>
          ) : (
            <>
              <TableContainer
                sx={{
                  display: "none",
                  "@container userManagement (min-width: 900px)": {
                    display: "block",
                  },
                }}
              >
                <Table
                  sx={{
                    tableLayout: "fixed",
                    "& .MuiTableCell-root": {
                      borderColor: "#e6ecef",
                      px: 2.25,
                      py: 2.25,
                      fontSize: 14,
                      verticalAlign: "middle",
                      overflowWrap: "anywhere",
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
                      <TableCell sx={{ width: "32%" }}>
                        {adminsOnly ? "Administrator" : "User"}
                      </TableCell>
                      <TableCell sx={{ width: "23%" }}>
                        Role &amp; Clinic
                      </TableCell>
                      <TableCell sx={{ width: "23%" }}>
                        Account &amp; Email
                      </TableCell>
                      <TableCell sx={{ width: "22%" }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id} hover>
                        <TableCell>
                          <UserIdentity user={user} />
                        </TableCell>
                        <TableCell>
                          <RoleAndClinic
                            user={user}
                            clinicName={getClinicName(user.clinic_id)}
                          />
                        </TableCell>
                        <TableCell>
                          <AccountDetails user={user} />
                        </TableCell>
                        <TableCell>
                          <UserActions
                            compact
                            user={user}
                            adminsOnly={adminsOnly}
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
                  "@container userManagement (min-width: 650px)": {
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  },
                  "@container userManagement (min-width: 900px)": {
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
                    <UserIdentity user={user} />
                    <Divider sx={{ borderColor: colors.border }} />
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr)",
                        gap: 1.5,
                        "@container userManagement (min-width: 390px) and (max-width: 649px)":
                          { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{ fontSize: 12, color: colors.muted, mb: 0.5 }}
                        >
                          Role &amp; clinic
                        </Typography>
                        <RoleAndClinic
                          user={user}
                          clinicName={getClinicName(user.clinic_id)}
                        />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{ fontSize: 12, color: colors.muted, mb: 0.5 }}
                        >
                          Account status
                        </Typography>
                        <AccountDetails user={user} />
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        mt: "auto",
                        pt: 1.5,
                        borderTop: `1px solid ${colors.border}`,
                      }}
                    >
                      <UserActions
                        user={user}
                        adminsOnly={adminsOnly}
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
              background: "linear-gradient(120deg, #e3f1f3 0%, #f4f9fa 85%)",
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
              EMedicare / Super Admin Portal
            </Typography>
            <Typography
              component="h2"
              sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.25 }}
            >
              {editingUser
                ? "Edit Administrator"
                : "Register Clinic Administrator"}
            </Typography>
            <Typography sx={{ mt: 0.75, fontSize: 13, color: colors.muted }}>
              {editingUser
                ? "Update the administrator's contact details and clinic assignment."
                : "Create an administrator account and assign it to a clinic."}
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
                    helperText="Minimum 8 characters, including letters and numbers"
                    required
                  />
                </>
              )}
              <Divider sx={{ borderColor: colors.border }} />
              <SectionHeading title="Clinic Assignment" />
              <Field
                select
                label="Assigned Clinic"
                name="clinic_id"
                value={form.clinic_id}
                onChange={handleChange}
                required
              >
                {clinics
                  .filter(
                    (clinic) =>
                      clinic.status === "ACTIVE" ||
                      clinic.id === editingUser?.clinic_id,
                  )
                  .map((clinic) => (
                    <MenuItem key={clinic.id} value={clinic.id}>
                      {clinic.name}
                      {clinic.status === "INACTIVE" ? " (Inactive)" : ""}
                    </MenuItem>
                  ))}
              </Field>

              {!editingUser && (
                <Alert
                  severity="info"
                  sx={{
                    borderRadius: "10px",
                    bgcolor: colors.tint,
                    color: colors.accentDark,
                    "& .MuiAlert-icon": { color: colors.accent },
                  }}
                >
                  The administrator must verify their email before logging in.
                </Alert>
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
                  : "Register Administrator"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={Boolean(success)}
        autoHideDuration={5000}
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
