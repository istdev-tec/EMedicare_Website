import { useCallback, useEffect, useId, useState } from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import api from "../../api/axios";

const statusColors = {
  ACTIVE: "success",
  INACTIVE: "default",
  SUSPENDED: "error",
  DEACTIVATED: "default",
  PENDING: "warning",
  CONFIRMED: "success",
  COMPLETED: "primary",
  CANCELLED: "error",
  NO_SHOW: "default",
};

function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
}

function getLocalDate(value) {
  return new Date(new Date(value).getTime() + 330 * 60000)
    .toISOString()
    .slice(0, 10);
}

function formatPrice(value) {
  if (value == null) return "Not specified";

  return `LKR ${Number(value).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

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
        minHeight: 27,
        height: "auto",
        maxWidth: "100%",
        bgcolor: bg,
        color: fg,
        fontWeight: 600,
        fontSize: 12,
        borderRadius: "8px",
        "& .MuiChip-label": {
          px: 1.1,
          py: 0.5,
          whiteSpace: "normal",
          overflowWrap: "anywhere",
        },
      }}
    />
  );
}

const configurations = {
  doctors: {
    title: "System Doctors",

    description:
      "Monitor healthcare professionals and their clinic assignments.",

    columns: [
      "Doctor",
      "Professional Details",
      "Assigned Clinics",
      "Account & Email",
    ],

    statuses: ["ACTIVE", "SUSPENDED", "DEACTIVATED"],

    getStatus: (item) => item.users.account_status,

    getClinics: (item) =>
      item.doctor_clinics.map((assignment) => assignment.clinics),

    getSearchValues: (item) => [
      item.users.full_name,
      item.users.email,
      item.specializations.name,
      item.qualifications,
      ...item.doctor_clinics.map((assignment) => assignment.clinics.name),
    ],
  },

  services: {
    title: "System Healthcare Services",

    description:
      "Monitor healthcare services offered across all registered clinics.",

    columns: ["Service", "Clinic", "Consultation Details", "Fee", "Status"],

    statuses: ["ACTIVE", "INACTIVE"],

    getStatus: (item) => item.status,

    getClinics: (item) => [item.clinics],

    getSearchValues: (item) => [
      item.name,
      item.description,
      item.clinics.name,
      item.clinics.city,
    ],
  },

  appointments: {
    title: "System Appointments",

    description: "Monitor appointment activity across the healthcare network.",

    columns: [
      "Patient",
      "Doctor & Clinic",
      "Service",
      "Appointment Time",
      "Status",
    ],

    statuses: ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"],

    getStatus: (item) => item.status,

    getClinics: (item) => [item.doctor_schedules.doctor_clinics.clinics],

    getSearchValues: (item) => [
      item.users.full_name,

      item.doctor_schedules.doctor_clinics.doctors.users.full_name,

      item.doctor_schedules.doctor_clinics.clinics.name,

      item.doctor_schedules.services.name,
    ],
  },
};

function StatusChip({ status }) {
  const tone =
    {
      success: "green",
      error: "red",
      warning: "amber",
      primary: "teal",
      default: "neutral",
    }[statusColors[status]] || "neutral";

  return <StatusBadge label={status.replace("_", " ")} tone={tone} />;
}

function PrimaryText({ children }) {
  return (
    <Typography
      sx={{
        fontSize: 14,
        fontWeight: 700,
        color: colors.text,
        overflowWrap: "anywhere",
      }}
    >
      {children}
    </Typography>
  );
}

function SecondaryText({ children }) {
  return (
    <Typography
      sx={{ fontSize: 13, color: colors.muted, overflowWrap: "anywhere" }}
    >
      {children}
    </Typography>
  );
}

function Identity({ name, secondary, icon: Icon }) {
  return (
    <Stack
      direction="row"
      spacing={1.25}
      alignItems="flex-start"
      sx={{ minWidth: 0 }}
    >
      <Avatar
        variant="rounded"
        sx={{
          width: 42,
          height: 42,
          flexShrink: 0,
          borderRadius: "12px",
          bgcolor: colors.tint,
          color: colors.accentDark,
          fontWeight: 700,
          fontSize: 17,
        }}
      >
        {Icon ? <Icon sx={{ fontSize: 22 }} /> : name.charAt(0).toUpperCase()}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <PrimaryText>{name}</PrimaryText>
        {secondary && <SecondaryText>{secondary}</SecondaryText>}
      </Box>
    </Stack>
  );
}

function getDoctorFields(item) {
  return [
    <Identity name={item.users.full_name} secondary={item.users.email} />,
    <Stack spacing={0.5}>
      <PrimaryText>{item.specializations.name}</PrimaryText>
      <SecondaryText>{item.qualifications || "Not specified"}</SecondaryText>
      <SecondaryText>
        {item.experience_years == null
          ? "Experience not specified"
          : `${item.experience_years} years of experience`}
      </SecondaryText>
    </Stack>,
    <Stack spacing={1}>
      {item.doctor_clinics.length === 0 && (
        <SecondaryText>No assignments</SecondaryText>
      )}
      {item.doctor_clinics.map((assignment) => (
        <Box key={assignment.id} sx={{ minWidth: 0 }}>
          <PrimaryText>{assignment.clinics.name}</PrimaryText>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 0.5 }}>
            <StatusChip status={assignment.status} />
            {assignment.clinics.status === "INACTIVE" && (
              <StatusBadge label="Clinic Inactive" />
            )}
          </Box>
        </Box>
      ))}
    </Stack>,
    <Stack spacing={0.75} alignItems="flex-start">
      <StatusChip status={item.users.account_status} />
      <StatusBadge
        label={
          item.users.email_verified ? "Email Verified" : "Email Unverified"
        }
        tone={item.users.email_verified ? "green" : "amber"}
      />
    </Stack>,
  ];
}

function getServiceFields(item) {
  return [
    <Identity
      name={item.name}
      secondary={item.description || "No description"}
      icon={MedicalServicesIcon}
    />,
    <Box>
      <PrimaryText>{item.clinics.name}</PrimaryText>
      <SecondaryText>{item.clinics.city}</SecondaryText>
    </Box>,
    <Box>
      <PrimaryText>
        {item.consultation_type === "ONLINE" ? "Online" : "In Person"}
      </PrimaryText>
      <SecondaryText>{item.duration_minutes} minutes</SecondaryText>
    </Box>,
    <PrimaryText>{formatPrice(item.price)}</PrimaryText>,
    <Stack spacing={0.75} alignItems="flex-start">
      <StatusChip status={item.status} />
      {item.clinics.status === "INACTIVE" && (
        <StatusBadge label="Clinic Inactive" />
      )}
    </Stack>,
  ];
}

function getAppointmentFields(item) {
  const schedule = item.doctor_schedules;
  const assignment = schedule.doctor_clinics;

  return [
    <Identity name={item.users.full_name} />,
    <Box>
      <PrimaryText>{assignment.doctors.users.full_name}</PrimaryText>
      <SecondaryText>{assignment.clinics.name}</SecondaryText>
    </Box>,
    <Box>
      <PrimaryText>{schedule.services.name}</PrimaryText>
      <SecondaryText>
        {schedule.services.consultation_type === "ONLINE"
          ? "Online Consultation"
          : "In-Person Consultation"}
      </SecondaryText>
    </Box>,
    <Box>
      <PrimaryText>{formatDate(schedule.start_time)}</PrimaryText>
      <SecondaryText>Booked: {formatDate(item.booked_at)}</SecondaryText>
    </Box>,
    <StatusChip status={item.status} />,
  ];
}

function RecordRow({ item, columns, getFields }) {
  return (
    <TableRow hover sx={{ "&:last-child td": { borderBottom: 0 } }}>
      {getFields(item).map((field, index) => (
        <TableCell key={columns[index]}>{field}</TableCell>
      ))}
    </TableRow>
  );
}

function RecordCard({ item, columns, getFields }) {
  const fields = getFields(item);
  return (
    <Paper
      variant="outlined"
      sx={{
        ...cardSx,
        p: 2,
        boxShadow: "none",
        height: "100%",
        boxSizing: "border-box",
      }}
    >
      <Box
        sx={{ pb: 1.5, mb: 1.5, borderBottom: `1px solid ${colors.border}` }}
      >
        {fields[0]}
      </Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 135px), 1fr))",
          gap: 1.5,
        }}
      >
        {fields.slice(1).map((field, index) => (
          <Box key={columns[index + 1]} sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 600,
                color: colors.muted,
                mb: 0.5,
              }}
            >
              {columns[index + 1]}
            </Typography>
            {field}
          </Box>
        ))}
      </Box>
    </Paper>
  );
}

function EmptyRecords({ error }) {
  return (
    <Stack
      alignItems="center"
      spacing={1}
      sx={{ py: 5, px: 2, textAlign: "center" }}
    >
      <Avatar
        variant="rounded"
        sx={{
          bgcolor: colors.tint,
          color: colors.accentDark,
          width: 52,
          height: 52,
          borderRadius: "14px",
        }}
      >
        <SearchIcon />
      </Avatar>
      <Typography sx={{ fontWeight: 700, color: colors.text }}>
        {error ? "Unable to display records." : "No matching records found."}
      </Typography>
      {!error && (
        <Typography variant="body2" color={colors.muted}>
          Try changing or clearing your filters.
        </Typography>
      )}
    </Stack>
  );
}

function SystemDirectory({ type }) {
  const config = configurations[type];

  const [items, setItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [clinicFilter, setClinicFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Retrieve directory records
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/super-admin/overview/${type}`);

      setItems(response.data[type]);
      setPage(0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to retrieve system records.",
      );
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Extract unique clinics for filtering
  const clinics = [
    ...new Map(
      items.flatMap(config.getClinics).map((clinic) => [clinic.id, clinic]),
    ).values(),
  ].sort((a, b) => a.name.localeCompare(b.name));

  // Search and filter records
  const filteredItems = items.filter((item) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = config
      .getSearchValues(item)
      .some((value) => (value || "").toLowerCase().includes(query));

    const matchesClinic =
      clinicFilter === "ALL" ||
      config.getClinics(item).some((clinic) => clinic.id === clinicFilter);

    const matchesStatus =
      statusFilter === "ALL" || config.getStatus(item) === statusFilter;

    const matchesType =
      type !== "services" ||
      typeFilter === "ALL" ||
      item.consultation_type === typeFilter;

    const matchesDate =
      type !== "appointments" ||
      !dateFilter ||
      getLocalDate(item.doctor_schedules.start_time) === dateFilter;

    return (
      matchesSearch &&
      matchesClinic &&
      matchesStatus &&
      matchesType &&
      matchesDate
    );
  });

  // Retrieve records for the current page
  const displayedItems = filteredItems.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  function updateFilter(setter, value) {
    setter(value);
    setPage(0);
  }

  function clearFilters() {
    setSearch("");
    setClinicFilter("ALL");
    setStatusFilter("ALL");
    setTypeFilter("ALL");
    setDateFilter("");
    setPage(0);
  }

  const getFields =
    type === "doctors"
      ? getDoctorFields
      : type === "services"
        ? getServiceFields
        : getAppointmentFields;

  const RecordIcon =
    type === "doctors"
      ? PersonOutlinedIcon
      : type === "services"
        ? MedicalServicesIcon
        : CalendarMonthIcon;

  return (
    <Box
      sx={{
        minWidth: 0,
        containerType: "inline-size",
        containerName: "system-directory",
      }}
    >
      <Stack spacing={{ xs: 2, sm: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 1.5,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: colors.accent,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1.1,
                textTransform: "uppercase",
                mb: 0.75,
              }}
            >
              EMedicare / Super Admin Portal
            </Typography>
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: 23, sm: 30 },
                fontWeight: 750,
                lineHeight: 1.2,
                color: colors.text,
                overflowWrap: "anywhere",
              }}
            >
              {config.title}
            </Typography>
            <Typography
              sx={{
                color: colors.muted,
                fontSize: { xs: 13, sm: 14 },
                mt: 0.75,
              }}
            >
              {config.description}
            </Typography>
          </Box>

          <Button
            variant="outlined"
            onClick={loadData}
            disabled={loading}
            aria-label="Refresh records"
            title="Refresh records"
            sx={{
              ...outlineButtonSx,
              flexShrink: 0,
              minWidth: 42,
              px: { xs: 1.25, sm: 1.75 },
              gap: 0.75,
              minHeight: 42,
            }}
          >
            <RefreshIcon fontSize="small" />
            <Box
              component="span"
              sx={{
                display: "none",
                "@container system-directory (min-width: 600px)": {
                  display: "inline",
                },
              }}
            >
              Refresh
            </Box>
          </Button>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: { xs: 1.25, sm: 2 },
            "@container system-directory (min-width: 630px)": {
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            },
            "@container system-directory (max-width: 629px)": {
              "& > :last-child": { gridColumn: "1 / -1" },
            },
          }}
        >
          {[
            { label: "Total Records", value: items.length, icon: RecordIcon },
            {
              label: "Matching Records",
              value: filteredItems.length,
              icon: SearchIcon,
            },
            {
              label: "Represented Clinics",
              value: clinics.length,
              icon: LocalHospitalIcon,
            },
          ].map(({ label, value, icon: Icon }) => (
            <Paper
              key={label}
              variant="outlined"
              sx={{
                ...cardSx,
                p: { xs: 1.5, sm: 2.25 },
                backgroundImage:
                  "linear-gradient(135deg, #fff 65%, #f3fafb 100%)",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: { xs: 1, sm: 1.5 },
                }}
              >
                <Avatar
                  variant="rounded"
                  sx={{
                    width: { xs: 36, sm: 48 },
                    height: { xs: 36, sm: 48 },
                    bgcolor: colors.tint,
                    color: colors.accentDark,
                    borderRadius: "12px",
                    flexShrink: 0,
                  }}
                >
                  <Icon sx={{ fontSize: { xs: 20, sm: 26 } }} />
                </Avatar>
                <Box sx={{ flex: "1 1 85px", minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: { xs: 24, sm: 32 },
                      fontWeight: 750,
                      color: colors.text,
                      lineHeight: 1.15,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {loading || error ? "—" : value}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: { xs: 12, sm: 13 },
                      fontWeight: 500,
                      color: colors.muted,
                      mt: 0.5,
                    }}
                  >
                    {label}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          ))}
        </Box>

        <Alert
          severity="info"
          icon={<LockOutlinedIcon fontSize="small" />}
          sx={{
            bgcolor: "#eaf5f6",
            color: colors.accentDark,
            border: "1px solid #d3e9ec",
            borderRadius: "12px",
            alignItems: "center",
            "& .MuiAlert-icon": { color: colors.accent },
          }}
        >
          This page provides read-only system oversight. Operational changes are
          handled through the appropriate management modules.
        </Alert>

        {error && <Alert severity="error">{error}</Alert>}

        <Paper variant="outlined" sx={{ ...cardSx, overflow: "hidden" }}>
          <Stack spacing={2} sx={{ p: { xs: 1.75, sm: 2.5 } }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <SectionHeading
                title={
                  type === "doctors"
                    ? "Doctor Directory"
                    : type === "services"
                      ? "Service Directory"
                      : "Appointment Records"
                }
                description="Search and filter records across the healthcare network."
              />
              <StatusBadge
                label={
                  loading || error
                    ? "— records"
                    : `${filteredItems.length} matching records`
                }
                tone="teal"
              />
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 1.5,
                alignItems: "start",
                "& > :first-of-type": { gridColumn: "1 / -1" },
                ...(type !== "doctors"
                  ? { "& > :last-child": { gridColumn: "1 / -1" } }
                  : {}),
                "@container system-directory (min-width: 800px)": {
                  gridTemplateColumns:
                    type === "doctors"
                      ? "minmax(0, 1.5fr) repeat(2, minmax(0, 1fr))"
                      : "minmax(0, 1.5fr) repeat(3, minmax(0, 1fr))",
                  "& > :first-of-type": { gridColumn: "auto" },
                  "& > :last-child": { gridColumn: "auto" },
                },
                "@container system-directory (max-width: 300px)": {
                  gridTemplateColumns: "minmax(0, 1fr)",
                },
              }}
            >
              <Field
                label="Search records"
                placeholder="Search by name or details"
                value={search}
                onChange={(e) => updateFilter(setSearch, e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon
                          sx={{ fontSize: 20, color: colors.muted }}
                        />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Field
                select
                label="Clinic"
                value={clinicFilter}
                onChange={(e) => updateFilter(setClinicFilter, e.target.value)}
              >
                <MenuItem value="ALL">All Clinics</MenuItem>
                {clinics.map((clinic) => (
                  <MenuItem key={clinic.id} value={clinic.id}>
                    {clinic.name}
                  </MenuItem>
                ))}
              </Field>

              <Field
                select
                label="Status"
                value={statusFilter}
                onChange={(e) => updateFilter(setStatusFilter, e.target.value)}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                {config.statuses.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status.replace("_", " ")}
                  </MenuItem>
                ))}
              </Field>

              {type === "services" && (
                <Field
                  select
                  label="Consultation Type"
                  value={typeFilter}
                  onChange={(e) => updateFilter(setTypeFilter, e.target.value)}
                >
                  <MenuItem value="ALL">All Types</MenuItem>
                  <MenuItem value="ONLINE">Online</MenuItem>
                  <MenuItem value="IN_PERSON">In Person</MenuItem>
                </Field>
              )}

              {type === "appointments" && (
                <Field
                  label="Appointment Date"
                  type="date"
                  value={dateFilter}
                  onChange={(e) => updateFilter(setDateFilter, e.target.value)}
                />
              )}
            </Box>
            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                variant="outlined"
                onClick={clearFilters}
                sx={{ ...outlineButtonSx, minHeight: 36, fontSize: 13 }}
              >
                Clear Filters
              </Button>
            </Box>
          </Stack>

          <Box sx={{ borderTop: `1px solid ${colors.border}` }}>
            {loading ? (
              <Stack alignItems="center" spacing={1.5} sx={{ py: 5, px: 2 }}>
                <CircularProgress size={30} sx={{ color: colors.accent }} />
                <Typography variant="body2" color={colors.muted}>
                  Loading records…
                </Typography>
              </Stack>
            ) : (
              <>
                {displayedItems.length === 0 ? (
                  <EmptyRecords error={error} />
                ) : (
                  <>
                    <TableContainer
                      sx={{
                        display: "none",
                        "@container system-directory (min-width: 960px)": {
                          display: "block",
                        },
                      }}
                    >
                      <Table
                        aria-label={config.title}
                        sx={{
                          tableLayout: "fixed",
                          "& .MuiTableCell-root": {
                            px: 2,
                            py: 2,
                            verticalAlign: "top",
                            borderColor: colors.border,
                            fontSize: 14,
                            color: colors.text,
                            overflowWrap: "anywhere",
                          },
                          "& .MuiTableCell-head": {
                            bgcolor: "#f1f7f8",
                            color: colors.label,
                            fontWeight: 700,
                            fontSize: 13,
                            py: 1.5,
                          },
                          "& .MuiTableRow-hover:hover": { bgcolor: "#f8fbfc" },
                        }}
                      >
                        <colgroup>
                          {(type === "doctors"
                            ? [28, 26, 28, 18]
                            : type === "services"
                              ? [30, 20, 18, 17, 15]
                              : [22, 23, 20, 23, 12]
                          ).map((width, index) => (
                            <col key={index} style={{ width: `${width}%` }} />
                          ))}
                        </colgroup>
                        <TableHead>
                          <TableRow>
                            {config.columns.map((column) => (
                              <TableCell key={column} scope="col">
                                {column}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {displayedItems.map((item) => (
                            <RecordRow
                              key={item.id}
                              item={item}
                              columns={config.columns}
                              getFields={getFields}
                            />
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(min(100%, 335px), 1fr))",
                        p: { xs: 1.5, sm: 2 },
                        gap: 1.5,
                        bgcolor: "#f8fafb",
                        alignItems: "stretch",
                        "@container system-directory (min-width: 960px)": {
                          display: "none",
                        },
                      }}
                    >
                      {displayedItems.map((item) => (
                        <RecordCard
                          key={item.id}
                          item={item}
                          columns={config.columns}
                          getFields={getFields}
                        />
                      ))}
                    </Box>
                  </>
                )}

                <TablePagination
                  component="div"
                  count={filteredItems.length}
                  page={page}
                  rowsPerPage={rowsPerPage}
                  rowsPerPageOptions={[10, 25, 50]}
                  onPageChange={(_, newPage) => setPage(newPage)}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setPage(0);
                  }}
                  sx={{
                    borderTop: `1px solid ${colors.border}`,
                    color: colors.label,
                    "& .MuiTablePagination-toolbar": {
                      flexWrap: "wrap",
                      justifyContent: "flex-end",
                      gap: 0.75,
                      minHeight: 60,
                      py: 0.75,
                      px: { xs: 1, sm: 2 },
                    },
                    "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                      { m: 0, fontSize: 13 },
                    "& .MuiTablePagination-input": { mr: 0.5, ml: 0 },
                    "& .MuiTablePagination-actions": { ml: 0 },
                    "@container system-directory (max-width: 520px)": {
                      "& .MuiTablePagination-spacer": { display: "none" },
                      "& .MuiTablePagination-toolbar": {
                        justifyContent: "center",
                      },
                    },
                  }}
                />
              </>
            )}
          </Box>
        </Paper>
      </Stack>
    </Box>
  );
}

// Individual directory pages
export function SystemDoctors() {
  return <SystemDirectory type="doctors" />;
}

export function SystemServices() {
  return <SystemDirectory type="services" />;
}

export function SystemAppointments() {
  return <SystemDirectory type="appointments" />;
}
