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
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LockOutlined from "@mui/icons-material/LockOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";

import api from "../../api/axios";

const endpoint = "/super-admin/audit-logs";

const emptyFilters = {
  search: "",
  action: "",
  entity_type: "",
  clinic_id: "",
  start_date: "",
  end_date: "",
};

const emptyOptions = {
  actions: [],
  entityTypes: [],
  clinics: [],
};

function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "medium",
    timeZone: "Asia/Colombo",
  });
}

function formatLabel(value) {
  return String(value || "")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getActionColor(action) {
  if (/CANCELLED|REJECTED|DEACTIVATED|SUSPENDED/.test(action)) {
    return "error";
  }

  if (/CREATED|REGISTERED|APPROVED|CONFIRMED/.test(action)) {
    return "success";
  }

  if (/UPDATED|RESCHEDULED/.test(action)) {
    return "warning";
  }

  return "primary";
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

function ActionBadge({ action }) {
  const tone = {
    error: "red",
    success: "green",
    warning: "amber",
    primary: "teal",
  }[getActionColor(action)];
  return <StatusBadge label={formatLabel(action)} tone={tone} />;
}

function DetailField({ label, value }) {
  return (
    <Box
      sx={{
        minWidth: 0,
        p: 1.5,
        bgcolor: colors.fieldBg,
        border: `1px solid ${colors.border}`,
        borderRadius: "10px",
      }}
    >
      <Typography
        sx={{ fontSize: 12, fontWeight: 600, color: colors.muted, mb: 0.5 }}
      >
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          color: colors.text,
          fontWeight: 500,
          overflowWrap: "anywhere",
          whiteSpace: "pre-wrap",
        }}
      >
        {value ?? "—"}
      </Typography>
    </Box>
  );
}

function Actor({ log }) {
  const name =
    log.users?.full_name ||
    (log.actor_user_id ? "Unavailable User" : "System / Unknown");
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
      <Avatar
        sx={{
          width: 38,
          height: 38,
          borderRadius: "11px",
          bgcolor: colors.tint,
          color: colors.accent,
          flexShrink: 0,
        }}
      >
        <PersonOutlineIcon fontSize="small" />
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{ fontWeight: 700, fontSize: 14, overflowWrap: "anywhere" }}
        >
          {name}
        </Typography>
        <Typography
          sx={{ color: colors.muted, fontSize: 12, overflowWrap: "anywhere" }}
        >
          {formatLabel(log.users?.role)}
        </Typography>
      </Box>
    </Box>
  );
}

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);

  const [options, setOptions] = useState(emptyOptions);

  const [filters, setFilters] = useState({
    ...emptyFilters,
  });

  const [appliedFilters, setAppliedFilters] = useState({
    ...emptyFilters,
  });

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [optionsError, setOptionsError] = useState("");

  const [selectedLog, setSelectedLog] = useState(null);

  // Retrieve filter options
  useEffect(() => {
    const controller = new AbortController();

    setOptionsError("");

    api
      .get(`${endpoint}/options`, {
        signal: controller.signal,
      })
      .then((response) => {
        if (!controller.signal.aborted) {
          setOptions(response.data);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setOptionsError("Unable to retrieve audit filter options.");
        }
      });

    return () => controller.abort();
  }, [refreshKey]);

  // Retrieve a single page of audit logs
  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const params = {
          page: page + 1,
          limit: rowsPerPage,
        };

        for (const [key, value] of Object.entries(appliedFilters)) {
          if (value) {
            params[key] = value;
          }
        }

        const response = await api.get(endpoint, {
          params,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setLogs(response.data.logs);
        setTotal(response.data.pagination.total);
      } catch (err) {
        if (controller.signal.aborted) return;

        setLogs([]);
        setTotal(0);

        setError(
          err.response?.data?.message || "Unable to retrieve audit logs.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => controller.abort();
  }, [page, rowsPerPage, appliedFilters, refreshKey]);

  function handleChange(e) {
    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSearch(e) {
    e.preventDefault();

    setPage(0);
    setAppliedFilters({ ...filters });
  }

  function clearFilters() {
    setFilters({ ...emptyFilters });
    setAppliedFilters({ ...emptyFilters });
    setPage(0);
  }

  function refresh() {
    setPage(0);
    setRefreshKey((previous) => previous + 1);
  }

  const filtersChanged = Object.keys(emptyFilters).some(
    (key) => filters[key] !== appliedFilters[key],
  );

  const statistics = [
    {
      label: "Matching Audit Records",
      value: loading || error ? "—" : total,
      icon: CalendarMonthIcon,
    },
    {
      label: "Recorded Action Types",
      value: optionsError ? "—" : options.actions.length,
      icon: LockOutlined,
    },
    {
      label: "Recorded Entity Types",
      value: optionsError ? "—" : options.entityTypes.length,
      icon: MedicalServicesIcon,
    },
  ];

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "auditLogs",
        minWidth: 0,
        width: "100%",
        color: colors.text,
      }}
    >
      <Stack spacing={{ xs: 2, sm: 2.5 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
          }}
        >
          <Box sx={{ flex: "1 1 220px", minWidth: 0 }}>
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
              Audit Logs
            </Typography>
            <Typography sx={{ fontSize: 14, color: colors.muted, mt: 0.75 }}>
              Monitor administrative activities and security-related system
              events.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={refresh}
            disabled={loading}
            sx={{ ...outlineButtonSx, minHeight: 40, flexShrink: 0 }}
          >
            Refresh
          </Button>
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: { xs: 1.25, sm: 2 },
            "@container auditLogs (min-width: 620px)": {
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            },
          }}
        >
          {statistics.map((item, index) => {
            const Icon = item.icon;
            return (
              <Paper
                key={item.label}
                variant="outlined"
                sx={{
                  ...cardSx,
                  p: { xs: 1.75, sm: 2.5 },
                  gridColumn: index === 0 ? "1 / -1" : "auto",
                  "@container auditLogs (min-width: 620px)": {
                    gridColumn: "auto",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    gap: 1.5,
                    alignItems: "center",
                    "@container auditLogs (max-width: 619px)": {
                      flexDirection: index === 0 ? "row" : "column",
                      alignItems: "flex-start",
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: 42, sm: 52 },
                      height: { xs: 42, sm: 52 },
                      borderRadius: "13px",
                      bgcolor: colors.tint,
                      color: colors.accent,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon sx={{ fontSize: 25 }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: { xs: 26, sm: 31 },
                        lineHeight: 1.15,
                        fontWeight: 700,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {item.value}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 13,
                        color: colors.label,
                        fontWeight: 600,
                        mt: 0.5,
                        lineHeight: 1.4,
                      }}
                    >
                      {item.label}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            );
          })}
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            gap: 1.25,
            px: 2,
            py: 1.5,
            border: `1px solid ${colors.border}`,
            borderRadius: "12px",
            bgcolor: "#edf6f7",
            color: colors.accentDark,
          }}
        >
          <LockOutlined sx={{ fontSize: 20, flexShrink: 0, mt: 0.2 }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, fontSize: 13 }}>
              Read-only audit trail
            </Typography>
            <Typography sx={{ fontSize: 13, mt: 0.25 }}>
              Audit records cannot be modified or deleted through this
              interface.
            </Typography>
          </Box>
        </Box>

        {optionsError && <Alert severity="warning">{optionsError}</Alert>}
        {error && <Alert severity="error">{error}</Alert>}

        <Paper variant="outlined" sx={{ ...cardSx, overflow: "hidden" }}>
          <Box
            component="form"
            onSubmit={handleSearch}
            sx={{
              p: { xs: 2, sm: 2.5 },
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
                title="Filter Audit Logs"
                description="Search by actor, action, entity, clinic or date range."
              />
              <Button
                type="button"
                onClick={clearFilters}
                sx={{
                  ...buttonBase,
                  color: colors.accent,
                  minHeight: 36,
                  px: 1,
                }}
              >
                Clear Filters
              </Button>
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                gap: 1.75,
                "@container auditLogs (min-width: 480px)": {
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                },
                "@container auditLogs (min-width: 820px)": {
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                },
              }}
            >
              <Field
                label="Search"
                name="search"
                value={filters.search}
                onChange={handleChange}
                placeholder="Actor, action or entity ID"
                slotProps={{
                  htmlInput: { maxLength: 150 },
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
                label="Action"
                name="action"
                value={filters.action}
                onChange={handleChange}
              >
                <MenuItem value="">All Actions</MenuItem>
                {options.actions.map((action) => (
                  <MenuItem key={action} value={action}>
                    {formatLabel(action)}
                  </MenuItem>
                ))}
              </Field>
              <Field
                select
                label="Entity Type"
                name="entity_type"
                value={filters.entity_type}
                onChange={handleChange}
              >
                <MenuItem value="">All Entity Types</MenuItem>
                {options.entityTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {formatLabel(type)}
                  </MenuItem>
                ))}
              </Field>
              <Field
                select
                label="Clinic"
                name="clinic_id"
                value={filters.clinic_id}
                onChange={handleChange}
              >
                <MenuItem value="">All Clinics</MenuItem>
                {options.clinics.map((clinic) => (
                  <MenuItem key={clinic.id} value={clinic.id}>
                    {clinic.name}
                  </MenuItem>
                ))}
              </Field>
              <Field
                label="Start Date"
                type="date"
                name="start_date"
                value={filters.start_date}
                onChange={handleChange}
              />
              <Field
                label="End Date"
                type="date"
                name="end_date"
                value={filters.end_date}
                onChange={handleChange}
                slotProps={{
                  htmlInput: { min: filters.start_date || undefined },
                }}
              />
            </Box>
            <Box
              sx={{
                mt: 2,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
              }}
            >
              <Typography
                role="status"
                sx={{
                  fontSize: 13,
                  color: filtersChanged && !loading ? "#865400" : colors.muted,
                  flex: "1 1 220px",
                }}
              >
                {filtersChanged && !loading
                  ? "Click Apply Filters to search using your updated criteria."
                  : "Filters are applied when you submit your search."}
              </Typography>
              <Button
                type="submit"
                variant="contained"
                disableElevation
                disabled={loading}
                startIcon={<SearchIcon />}
                sx={{
                  ...primaryButtonSx,
                  minHeight: 44,
                  width: "100%",
                  "@container auditLogs (min-width: 480px)": { width: "auto" },
                }}
              >
                Apply Filters
              </Button>
            </Box>
          </Box>

          <Box
            sx={{
              px: { xs: 2, sm: 2.5 },
              py: 2,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.25,
              borderBottom: `1px solid ${colors.border}`,
            }}
          >
            <SectionHeading
              title="Audit Record List"
              description="Review recorded events and their details."
            />
            {!loading && !error && (
              <StatusBadge
                label={`${total} matching ${total === 1 ? "record" : "records"}`}
                tone="teal"
              />
            )}
          </Box>

          {loading ? (
            <Box sx={{ p: 5, textAlign: "center" }}>
              <CircularProgress
                sx={{ color: colors.accent }}
                aria-label="Loading audit logs"
              />
            </Box>
          ) : (
            <>
              {logs.length === 0 ? (
                <Box
                  sx={{
                    m: { xs: 1.5, sm: 2 },
                    p: { xs: 3, sm: 4 },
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
                      bgcolor: colors.tint,
                      color: colors.accent,
                    }}
                  >
                    <CalendarMonthIcon />
                  </Box>
                  <Typography fontWeight={700}>
                    {error
                      ? "Unable to display audit records."
                      : "No matching audit records found."}
                  </Typography>
                  {!error && (
                    <Typography sx={{ fontSize: 13, color: colors.muted }}>
                      Try adjusting your search or date range.
                    </Typography>
                  )}
                </Box>
              ) : (
                <>
                  <TableContainer
                    sx={{
                      display: "none",
                      "@container auditLogs (min-width: 950px)": {
                        display: "block",
                      },
                    }}
                  >
                    <Table
                      aria-label="Audit records"
                      sx={{
                        tableLayout: "fixed",
                        width: "100%",
                        "& .MuiTableCell-root": {
                          borderColor: "#e6ecef",
                          px: 1.75,
                          py: 2,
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
                        "& .MuiTableRow-root.MuiTableRow-hover:hover": {
                          bgcolor: "#f7fbfc",
                        },
                      }}
                    >
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ width: "18%" }}>
                            Date and Time
                          </TableCell>
                          <TableCell sx={{ width: "22%" }}>Actor</TableCell>
                          <TableCell sx={{ width: "23%" }}>
                            Action &amp; Entity
                          </TableCell>
                          <TableCell sx={{ width: "21%" }}>Clinic</TableCell>
                          <TableCell sx={{ width: "16%" }}>Details</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {logs.map((log) => (
                          <TableRow key={log.id} hover>
                            <TableCell>
                              <Typography
                                sx={{
                                  fontSize: 13,
                                  fontWeight: 600,
                                  fontVariantNumeric: "tabular-nums",
                                }}
                              >
                                {formatDate(log.created_at)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Actor log={log} />
                            </TableCell>
                            <TableCell>
                              <ActionBadge action={log.action} />
                              <Typography
                                sx={{
                                  mt: 0.75,
                                  color: colors.muted,
                                  fontSize: 13,
                                }}
                              >
                                {formatLabel(log.entity_type)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              {log.clinics?.name || "Not clinic-specific"}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => setSelectedLog(log)}
                                sx={{
                                  ...outlineButtonSx,
                                  minHeight: 36,
                                  px: 1.25,
                                  fontSize: 13,
                                }}
                              >
                                View Details
                              </Button>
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
                      "@container auditLogs (min-width: 650px)": {
                        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                      },
                      "@container auditLogs (min-width: 950px)": {
                        display: "none",
                      },
                    }}
                  >
                    {logs.map((log) => (
                      <Paper
                        key={log.id}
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
                        <Actor log={log} />
                        <Box
                          sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 1,
                            alignItems: "center",
                          }}
                        >
                          <ActionBadge action={log.action} />
                        </Box>
                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            alignItems: "center",
                            bgcolor: colors.tint,
                            color: colors.accentDark,
                            p: 1.25,
                            borderRadius: "9px",
                          }}
                        >
                          <CalendarMonthIcon
                            sx={{ fontSize: 18, flexShrink: 0 }}
                          />
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 600,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {formatDate(log.created_at)}
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                            gap: 1,
                          }}
                        >
                          <DetailField
                            label="Entity Type"
                            value={formatLabel(log.entity_type)}
                          />
                          <DetailField
                            label="Clinic"
                            value={log.clinics?.name || "Not clinic-specific"}
                          />
                        </Box>
                        <Button
                          variant="outlined"
                          fullWidth
                          onClick={() => setSelectedLog(log)}
                          sx={{ ...outlineButtonSx, minHeight: 44, mt: "auto" }}
                        >
                          View Details
                        </Button>
                      </Paper>
                    ))}
                  </Box>
                </>
              )}
              {!error && (
                <TablePagination
                  component="div"
                  count={total}
                  page={page}
                  rowsPerPage={rowsPerPage}
                  rowsPerPageOptions={[10, 25, 50, 100]}
                  onPageChange={(_, newPage) => setPage(newPage)}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setPage(0);
                  }}
                  labelRowsPerPage="Rows per page:"
                  sx={{
                    borderTop: `1px solid ${colors.border}`,
                    color: colors.label,
                    "& .MuiTablePagination-toolbar": {
                      minHeight: 62,
                      px: 2,
                      py: 1,
                      flexWrap: "wrap",
                      gap: 1,
                    },
                    "& .MuiTablePagination-spacer": { flex: "1 1 0" },
                    "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                      { m: 0, fontSize: 13 },
                    "& .MuiTablePagination-input": { mr: 1, ml: 0 },
                    "& .MuiTablePagination-actions": { ml: 0 },
                    "& .MuiIconButton-root": { color: colors.accent },
                    "& .MuiIconButton-root.Mui-disabled": {
                      color: "action.disabled",
                    },
                    "@container auditLogs (max-width: 479px)": {
                      "& .MuiTablePagination-spacer": { display: "none" },
                      "& .MuiTablePagination-toolbar": {
                        justifyContent: "center",
                        px: 1,
                      },
                      "& .MuiTablePagination-selectLabel": {
                        flexBasis: "auto",
                      },
                    },
                  }}
                />
              )}
            </>
          )}
        </Paper>
      </Stack>

      <Dialog
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="audit-detail-title"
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
            EMedicare / Audit Trail
          </Typography>
          <Typography
            id="audit-detail-title"
            component="h2"
            sx={{ fontSize: 22, fontWeight: 700, color: colors.text }}
          >
            Audit Record Details
          </Typography>
          <Typography sx={{ color: colors.muted, fontSize: 13, mt: 0.5 }}>
            Read-only event information.
          </Typography>
        </DialogTitle>
        {selectedLog && (
          <DialogContent dividers sx={{ px: { xs: 2, sm: 3 }, py: 2.5 }}>
            <Stack spacing={2.25}>
              <Box>
                <ActionBadge action={selectedLog.action} />
              </Box>
              <SectionHeading title="Event Information" />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 1.25,
                }}
              >
                <DetailField label="Audit Record ID" value={selectedLog.id} />
                <DetailField
                  label="Date and Time"
                  value={formatDate(selectedLog.created_at)}
                />
              </Box>
              <SectionHeading title="Actor & Clinic" />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 1.25,
                }}
              >
                <DetailField
                  label="Performed By"
                  value={selectedLog.users?.full_name || "System / Unknown"}
                />
                <DetailField
                  label="Actor User ID"
                  value={selectedLog.actor_user_id}
                />
                <DetailField
                  label="Actor Role"
                  value={
                    selectedLog.users?.role
                      ? formatLabel(selectedLog.users.role)
                      : "—"
                  }
                />
                <DetailField
                  label="Clinic"
                  value={selectedLog.clinics?.name || "Not clinic-specific"}
                />
              </Box>
              <SectionHeading title="Affected Entity" />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 1.25,
                }}
              >
                <DetailField
                  label="Entity Type"
                  value={formatLabel(selectedLog.entity_type)}
                />
                <DetailField label="Entity ID" value={selectedLog.entity_id} />
              </Box>
              <Divider sx={{ borderColor: colors.border }} />
              <SectionHeading title="Additional Information" />
              {Object.keys(selectedLog.details || {}).length === 0 ? (
                <Typography sx={{ fontSize: 14, color: colors.muted }}>
                  No additional information recorded.
                </Typography>
              ) : (
                <Stack spacing={1.25}>
                  {Object.entries(selectedLog.details).map(([key, value]) => (
                    <DetailField
                      key={key}
                      label={formatLabel(key)}
                      value={
                        typeof value === "object"
                          ? JSON.stringify(value)
                          : String(value)
                      }
                    />
                  ))}
                </Stack>
              )}
            </Stack>
          </DialogContent>
        )}
        <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
          <Button
            variant="outlined"
            onClick={() => setSelectedLog(null)}
            sx={{ ...outlineButtonSx, minWidth: 100, minHeight: 44 }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
