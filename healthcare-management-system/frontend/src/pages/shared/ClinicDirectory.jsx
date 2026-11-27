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
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";

import { Link } from "react-router-dom";

import api from "../../api/axios";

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

const chipStyles = {
  success: { bgcolor: "#e7f5ed", color: "#216840", borderColor: "#c6e7d3" },
  warning: { bgcolor: "#fff4dc", color: "#855707", borderColor: "#efd9a6" },
  default: { bgcolor: "#eef2f5", color: "#526371", borderColor: "#dce4e9" },
};

function DirectoryBadge({ label, tone = "default", outlined = false }) {
  return (
    <Chip
      size="small"
      label={label}
      variant={outlined ? "outlined" : "filled"}
      sx={{
        ...chipStyles[tone],
        fontWeight: 600,
        fontSize: 12,
        maxWidth: "100%",
        height: "auto",
        minHeight: 26,
        "& .MuiChip-label": {
          px: 1.2,
          py: 0.4,
          whiteSpace: "normal",
          overflowWrap: "anywhere",
        },
      }}
    />
  );
}

function RecordIdentity({ item, servicesOnly }) {
  const name = servicesOnly ? item.name : item.doctors.users.full_name;
  const description = servicesOnly
    ? item.description || "No description available"
    : item.doctors.qualifications || "Qualifications not specified";
  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="flex-start"
      sx={{ minWidth: 0 }}
    >
      <Avatar
        variant={servicesOnly ? "rounded" : "circular"}
        sx={{
          bgcolor: colors.tint,
          color: colors.accent,
          width: 42,
          height: 42,
          fontSize: 17,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        {servicesOnly ? (
          <MedicalServicesIcon fontSize="small" />
        ) : (
          name?.charAt(0).toUpperCase()
        )}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: 15,
            fontWeight: 700,
            color: colors.text,
            overflowWrap: "anywhere",
          }}
        >
          {name}
        </Typography>
        <Typography
          variant="body2"
          sx={{ mt: 0.35, color: colors.muted, overflowWrap: "anywhere" }}
        >
          {description}
        </Typography>
      </Box>
    </Stack>
  );
}

function getRecordDetails(item, servicesOnly) {
  const status = (
    <DirectoryBadge
      label={item.status}
      tone={item.status === "ACTIVE" ? "success" : "default"}
    />
  );

  if (servicesOnly) {
    return [
      {
        label: "Consultation",
        content: (
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {item.consultation_type === "ONLINE" ? "Online" : "In Person"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {item.duration_minutes} minutes
            </Typography>
          </Box>
        ),
      },
      {
        label: "Fee",
        content: (
          <Typography variant="body2" fontWeight={600}>
            {formatPrice(item.price)}
          </Typography>
        ),
      },
      { label: "Status", content: status },
    ];
  }

  const eligible = isDoctorActive(item);
  return [
    {
      label: "Professional details",
      content: (
        <Box>
          <Typography
            variant="body2"
            fontWeight={600}
            sx={{ overflowWrap: "anywhere" }}
          >
            {item.doctors.specializations.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {item.doctors.experience_years == null
              ? "Not specified"
              : `${item.doctors.experience_years} years`}
          </Typography>
        </Box>
      ),
    },
    { label: "Assignment status", content: status },
    {
      label: "Booking eligibility",
      content: (
        <DirectoryBadge
          label={eligible ? "Eligible" : "Unavailable"}
          tone={eligible ? "success" : "warning"}
          outlined
        />
      ),
    },
  ];
}

// Format consultation fees
function formatPrice(value) {
  if (value == null) {
    return "Not specified";
  }

  return `LKR ${Number(value).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Determine whether the doctor is eligible for new bookings
function isDoctorActive(assignment) {
  return (
    assignment.status === "ACTIVE" &&
    assignment.doctors.users.account_status === "ACTIVE" &&
    assignment.doctors.users.email_verified
  );
}

function ClinicDirectory({ servicesOnly = false }) {
  const [items, setItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const endpoint = servicesOnly
    ? "/clinic-overview/services"
    : "/clinic-overview/doctors";

  // Retrieve directory information
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(endpoint);

      setItems(servicesOnly ? response.data.services : response.data.doctors);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to retrieve directory information.",
      );
    } finally {
      setLoading(false);
    }
  }, [endpoint, servicesOnly]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Search and filter records
  const filteredItems = items.filter((item) => {
    const query = search.trim().toLowerCase();

    const searchValues = servicesOnly
      ? [item.name, item.description]
      : [
          item.doctors.users.full_name,
          item.doctors.specializations.name,
          item.doctors.qualifications,
        ];

    const matchesSearch = searchValues.some((value) =>
      (value || "").toLowerCase().includes(query),
    );

    const matchesStatus =
      statusFilter === "ALL" || item.status === statusFilter;

    const matchesType =
      !servicesOnly ||
      typeFilter === "ALL" ||
      item.consultation_type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "clinicDirectory",
        minWidth: 0,
        width: "100%",
      }}
    >
      <Stack
        spacing={{ xs: 2, sm: 3 }}
        sx={{
          minWidth: 0,
          "& .directory-header": {
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          },
          "& .directory-stats": {
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 1.25,
          },
          "& .directory-stat:first-of-type": { gridColumn: "1 / -1" },
          "& .directory-filters": {
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: 1.5,
          },
          "& .directory-cards": {
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: 1.5,
          },
          "& .directory-table": { display: "none" },
          "@container clinicDirectory (min-width: 400px)": {
            "& .directory-filters": {
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            },
            "& .directory-search": { gridColumn: "1 / -1" },
          },
          "@container clinicDirectory (min-width: 560px)": {
            "& .directory-stats": {
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 2,
            },
            "& .directory-stat:first-of-type": { gridColumn: "auto" },
          },
          "@container clinicDirectory (min-width: 650px)": {
            "& .directory-cards": {
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            },
            "& .directory-filters": {
              gridTemplateColumns: servicesOnly
                ? "minmax(0, 1.5fr) repeat(2, minmax(0, 1fr))"
                : "minmax(0, 1.6fr) minmax(0, 1fr)",
            },
            "& .directory-search": { gridColumn: "auto" },
          },
          "@container clinicDirectory (min-width: 900px)": {
            "& .directory-cards": { display: "none" },
            "& .directory-table": { display: "block" },
          },
        }}
      >
        <Box className="directory-header">
          <Box sx={{ flex: "1 1 280px", minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1.3,
                textTransform: "uppercase",
                color: colors.accent,
                mb: 0.75,
              }}
            >
              EMedicare / Receptionist Portal
            </Typography>
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: 25, sm: 30 },
                fontWeight: 750,
                color: colors.text,
                lineHeight: 1.2,
              }}
            >
              {servicesOnly ? "Clinic Services" : "Clinic Doctors"}
            </Typography>
            <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
              {servicesOnly
                ? "View healthcare services offered by your clinic."
                : "View healthcare professionals assigned to your clinic."}
            </Typography>
          </Box>
          <Button
            component={Link}
            to="/receptionist/appointments"
            variant="contained"
            startIcon={<CalendarMonthIcon />}
            sx={{
              ...primaryButtonSx,
              flexShrink: 0,
              maxWidth: "100%",
              minHeight: 44,
            }}
          >
            Manage Appointments
          </Button>
        </Box>

        <Box className="directory-stats">
          {[
            {
              label: servicesOnly ? "Total Services" : "Total Doctors",
              value: items.length,
              color: colors.accent,
              tint: colors.tint,
              Icon: servicesOnly ? MedicalServicesIcon : PersonOutlinedIcon,
            },
            {
              label: servicesOnly ? "Active Services" : "Active Assignments",
              value: items.filter((item) => item.status === "ACTIVE").length,
              color: "#24764b",
              tint: "#e7f5ed",
              Icon: CheckCircleOutlinedIcon,
            },
            {
              label: servicesOnly
                ? "Inactive Services"
                : "Inactive Assignments",
              value: items.filter((item) => item.status === "INACTIVE").length,
              color: "#b44747",
              tint: "#fcebec",
              Icon: CancelOutlinedIcon,
            },
          ].map(({ label, value, color, tint, Icon }) => (
            <Paper
              key={label}
              className="directory-stat"
              variant="outlined"
              sx={{
                ...cardSx,
                p: { xs: 1.5, sm: 2.25 },
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1.25,
                background: `linear-gradient(135deg, #fff 65%, ${tint} 150%)`,
              }}
            >
              <Box
                sx={{
                  width: { xs: 36, sm: 46 },
                  height: { xs: 36, sm: 46 },
                  borderRadius: "12px",
                  bgcolor: tint,
                  color,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <Icon sx={{ fontSize: { xs: 21, sm: 25 } }} />
              </Box>
              <Box sx={{ flex: "1 1 80px", minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: { xs: 23, sm: 29 },
                    fontWeight: 750,
                    lineHeight: 1.15,
                    color,
                    overflowWrap: "anywhere",
                  }}
                >
                  {loading || error ? "—" : value}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 12.5,
                    fontWeight: 500,
                    color: colors.label,
                    mt: 0.5,
                    overflowWrap: "anywhere",
                  }}
                >
                  {label}
                </Typography>
              </Box>
            </Paper>
          ))}
        </Box>

        <Alert
          severity="info"
          sx={{
            borderRadius: "12px",
            bgcolor: "#edf7f8",
            color: "#245b66",
            border: "1px solid #d5e9ed",
            "& .MuiAlert-icon": { color: colors.accent },
          }}
        >
          Doctor assignments and healthcare services are managed by 
          your clinic administrator.
        </Alert>
        {error && (
          <Alert severity="error" sx={{ borderRadius: "12px" }}>
            {error}
          </Alert>
        )}

        <Paper variant="outlined" sx={{ ...cardSx, overflow: "hidden" }}>
          <Stack
            spacing={2}
            sx={{
              p: { xs: 1.75, sm: 2.5 },
              borderBottom: `1px solid ${colors.border}`,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  component="h2"
                  sx={{ fontSize: 18, fontWeight: 700, color: colors.text }}
                >
                  {servicesOnly ? "Service Directory" : "Doctor Directory"}
                </Typography>
                <Typography
                  sx={{ mt: 0.35, fontSize: 13, color: colors.muted }}
                >
                  {loading
                    ? "Loading records…"
                    : error
                      ? "Directory could not be refreshed"
                      : `${filteredItems.length} ${servicesOnly ? "service" : "doctor"}${filteredItems.length === 1 ? "" : "s"} found`}
                </Typography>
              </Box>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={loadData}
                disabled={loading}
                sx={{ ...outlineButtonSx, px: 1.5, minHeight: 36 }}
              >
                Refresh
              </Button>
            </Box>
            <Box className="directory-filters">
              <Box className="directory-search" sx={{ minWidth: 0 }}>
                <Field
                  label={servicesOnly ? "Search services" : "Search doctors"}
                  placeholder={
                    servicesOnly
                      ? "Service name or description"
                      : "Name or specialization"
                  }
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon
                            fontSize="small"
                            sx={{ color: colors.muted }}
                          />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              <Field
                select
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Statuses</MenuItem>
                <MenuItem value="ACTIVE">Active</MenuItem>
                <MenuItem value="INACTIVE">Inactive</MenuItem>
              </Field>

              {servicesOnly && (
                <Field
                  select
                  label="Consultation Type"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <MenuItem value="ALL">All Types</MenuItem>
                  <MenuItem value="IN_PERSON">In Person</MenuItem>
                  <MenuItem value="ONLINE">Online</MenuItem>
                </Field>
              )}
            </Box>
          </Stack>

          {loading ? (
            <Stack
              alignItems="center"
              spacing={1.5}
              sx={{ p: 5 }}
              role="status"
            >
              <CircularProgress size={28} sx={{ color: colors.accent }} />
              <Typography variant="body2" color="text.secondary">
                Loading directory…
              </Typography>
            </Stack>
          ) : filteredItems.length === 0 ? (
            <Stack
              alignItems="center"
              spacing={1}
              sx={{ px: 2, py: 5, textAlign: "center" }}
            >
              <Avatar
                sx={{
                  width: 52,
                  height: 52,
                  bgcolor: colors.tint,
                  color: colors.accent,
                }}
              >
                <SearchIcon />
              </Avatar>
              <Typography fontWeight={700} color={colors.text}>
                {error
                  ? "Unable to display records."
                  : "No matching records found."}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {error
                  ? "Refresh the directory to try again."
                  : "Try a different search or filter."}
              </Typography>
            </Stack>
          ) : (
            <>
              <TableContainer className="directory-table">
                <Table
                  aria-label={
                    servicesOnly ? "Clinic services" : "Clinic doctors"
                  }
                  sx={{
                    tableLayout: "fixed",
                    "& .MuiTableCell-root": {
                      borderColor: "#e6edf0",
                      px: 2,
                      py: 2.1,
                      verticalAlign: "top",
                      overflowWrap: "anywhere",
                      color: colors.text,
                    },
                    "& .MuiTableCell-head": {
                      bgcolor: "#f3f7f8",
                      fontSize: 12,
                      fontWeight: 700,
                      color: colors.label,
                      py: 1.5,
                    },
                    "& .MuiTableRow-root:last-child .MuiTableCell-body": {
                      borderBottom: 0,
                    },
                  }}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ width: "36%" }}>
                        {servicesOnly ? "Service" : "Doctor"}
                      </TableCell>
                      <TableCell sx={{ width: "26%" }}>
                        {servicesOnly ? "Consultation" : "Professional Details"}
                      </TableCell>
                      <TableCell sx={{ width: "19%" }}>
                        {servicesOnly ? "Fee" : "Assignment Status"}
                      </TableCell>
                      <TableCell sx={{ width: "19%" }}>
                        {servicesOnly ? "Status" : "Booking Eligibility"}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell>
                          <RecordIdentity
                            item={item}
                            servicesOnly={servicesOnly}
                          />
                        </TableCell>
                        {getRecordDetails(item, servicesOnly).map(
                          ({ label, content }) => (
                            <TableCell key={label}>{content}</TableCell>
                          ),
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box
                className="directory-cards"
                sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: "#f8fafb" }}
              >
                {filteredItems.map((item) => (
                  <Paper
                    key={item.id}
                    variant="outlined"
                    sx={{
                      ...cardSx,
                      p: 2,
                      boxShadow: "none",
                      borderRadius: "13px",
                    }}
                  >
                    <Stack spacing={1.5}>
                      <RecordIdentity item={item} servicesOnly={servicesOnly} />
                      <Box
                        sx={{
                          borderTop: `1px solid ${colors.border}`,
                          pt: 1.5,
                          display: "grid",
                          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                          gap: 1.5,
                        }}
                      >
                        {getRecordDetails(item, servicesOnly).map(
                          ({ label, content }, index) => (
                            <Box
                              key={label}
                              sx={{
                                minWidth: 0,
                                gridColumn: index === 0 ? "1 / -1" : "auto",
                              }}
                            >
                              <Typography
                                sx={{
                                  fontSize: 12,
                                  color: colors.muted,
                                  fontWeight: 600,
                                  mb: 0.6,
                                }}
                              >
                                {label}
                              </Typography>
                              {content}
                            </Box>
                          ),
                        )}
                      </Box>
                    </Stack>
                  </Paper>
                ))}
              </Box>
            </>
          )}
        </Paper>
      </Stack>
    </Box>
  );
}

export function ReceptionistDoctors() {
  return <ClinicDirectory />;
}

export function ReceptionistServices() {
  return <ClinicDirectory servicesOnly />;
}
