import { useCallback, useEffect, useId, useState } from "react";

import {
  Alert,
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

import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import SearchIcon from "@mui/icons-material/Search";

import api from "../../api/axios";

const emptyForm = {
  name: "",
  description: "",
  consultation_type: "IN_PERSON",
  duration_minutes: "30",
  price: "",
};

const consultationLabels = {
  IN_PERSON: "In Person",
  ONLINE: "Online",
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

function ServiceIdentity({ service }) {
  return (
    <Box
      sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, minWidth: 0 }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          flexShrink: 0,
          borderRadius: "12px",
          display: "grid",
          placeItems: "center",
          bgcolor: colors.tint,
          color: colors.accent,
        }}
      >
        <MedicalServicesIcon sx={{ fontSize: 23 }} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{ fontSize: 15, fontWeight: 700, overflowWrap: "anywhere" }}
        >
          {service.name}
        </Typography>
        <Typography
          sx={{
            fontSize: 13,
            color: colors.muted,
            mt: 0.5,
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
          }}
        >
          {service.description || "No description"}
        </Typography>
      </Box>
    </Box>
  );
}

function ServiceStatus({ service }) {
  return (
    <StatusBadge
      label={service.status}
      tone={service.status === "ACTIVE" ? "green" : "neutral"}
    />
  );
}

function formatFee(price) {
  return price == null
    ? "Not specified"
    : `LKR ${Number(price).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
}

function ServiceActions({
  service,
  saving,
  onEdit,
  onStatus,
  compact = false,
}) {
  const active = service.status === "ACTIVE";
  return (
    <Box
      sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}
    >
      <Button
        variant="outlined"
        size="small"
        onClick={() => onEdit(service)}
        disabled={saving}
        sx={{
          ...outlineButtonSx,
          minHeight: compact ? 36 : 44,
          px: 1.5,
          fontSize: 13,
          flex: compact ? "0 0 auto" : "1 1 80px",
        }}
      >
        Edit
      </Button>
      <Button
        variant="outlined"
        size="small"
        color={active ? "error" : "success"}
        onClick={() => onStatus(service)}
        disabled={saving}
        sx={{
          ...buttonBase,
          minHeight: compact ? 36 : 44,
          px: 1.5,
          fontSize: 13,
          flex: compact ? "0 0 auto" : "1 1 110px",
        }}
      >
        {active ? "Deactivate" : "Activate"}
      </Button>
    </Box>
  );
}

export default function Services({ endpoint = "/clinic-admin/services" }) {
  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const [open, setOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve services
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(endpoint);

      setServices(response.data.services);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to retrieve services.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleAdd() {
    setEditingService(null);
    setForm({ ...emptyForm });
    setFormError("");
    setOpen(true);
  }

  function handleEdit(service) {
    setEditingService(service);

    setForm({
      name: service.name,
      description: service.description || "",
      consultation_type: service.consultation_type,
      duration_minutes: String(service.duration_minutes),
      price: service.price == null ? "" : String(service.price),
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

  // Create or update service
  async function handleSubmit(e) {
    e.preventDefault();

    setFormError("");
    setSaving(true);

    try {
      const payload = {
        ...form,

        duration_minutes: Number(form.duration_minutes),

        price: form.price === "" ? null : Number(form.price),
      };

      let response;

      if (editingService) {
        response = await api.patch(`${endpoint}/${editingService.id}`, payload);
      } else {
        response = await api.post(endpoint, payload);
      }

      setSuccess(response.data.message);
      setOpen(false);

      await loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || "Unable to save service.");
    } finally {
      setSaving(false);
    }
  }

  // Activate or deactivate service
  async function handleStatus(service) {
    const status = service.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const action = status === "ACTIVE" ? "activate" : "deactivate";

    if (
      !window.confirm(`Are you sure you want to ${action} ${service.name}?`)
    ) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await api.patch(`${endpoint}/${service.id}`, { status });

      setSuccess(response.data.message);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update service status.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Search and filter
  const filteredServices = services.filter((service) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [service.name, service.description].some((value) =>
      (value || "").toLowerCase().includes(query),
    );

    const matchesType =
      typeFilter === "ALL" || service.consultation_type === typeFilter;

    return matchesSearch && matchesType;
  });

  const statistics = [
    {
      label: "Total Services",
      value: services.length,
      tone: "teal",
      icon: MedicalServicesIcon,
    },
    {
      label: "Active Services",
      value: services.filter((s) => s.status === "ACTIVE").length,
      tone: "green",
      icon: CheckCircleOutlinedIcon,
    },
    {
      label: "Inactive Services",
      value: services.filter((s) => s.status === "INACTIVE").length,
      tone: "red",
      icon: CancelOutlinedIcon,
    },
  ];

  return (
    <Box
      sx={{
        containerType: "inline-size",
        containerName: "serviceManagement",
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
              EMedicare / Clinic Services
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
              Healthcare Services
            </Typography>
            <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
              Manage consultation services offered by your clinic.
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
              "@container serviceManagement (min-width: 620px)": {
                width: "auto",
              },
            }}
          >
            Add Service
          </Button>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: { xs: 1.25, sm: 2 },
            "@container serviceManagement (min-width: 560px)": {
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
                  "@container serviceManagement (min-width: 560px)": {
                    gridColumn: "auto",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: { xs: 1.25, sm: 2 },
                    "@container serviceManagement (max-width: 559px)": {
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

        {error && <Alert severity="error">{error}</Alert>}

        <Paper variant="outlined" sx={{ ...cardSx, overflow: "hidden" }}>
          <Box
            sx={{
              p: { xs: 2, sm: 2.5 },
              borderBottom: `1px solid ${colors.border}`,
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1.25,
                mb: 2.25,
              }}
            >
              <SectionHeading
                title="Service Directory"
                description="Find services by name, description or consultation type."
              />
              {!loading && !error && (
                <StatusBadge
                  label={`${filteredServices.length} ${filteredServices.length === 1 ? "service" : "services"} found`}
                  tone="teal"
                />
              )}
            </Box>
            <Box
              sx={{
                display: "grid",
                gap: 1.75,
                gridTemplateColumns: "minmax(0, 1fr)",
                "@container serviceManagement (min-width: 530px)": {
                  gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 1fr)",
                },
              }}
            >
              <Field
                label="Search services"
                placeholder="Service name or description"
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
                label="Consultation Type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Types</MenuItem>
                <MenuItem value="IN_PERSON">In Person</MenuItem>
                <MenuItem value="ONLINE">Online</MenuItem>
              </Field>
            </Box>
          </Box>
          {loading ? (
            <Box sx={{ p: 5, textAlign: "center" }}>
              <CircularProgress sx={{ color: colors.accent }} />
            </Box>
          ) : filteredServices.length === 0 ? (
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
                <MedicalServicesIcon />
              </Box>
              <Typography fontWeight={700}>
                {error ? "Unable to display services." : "No services found."}
              </Typography>
              {!error && (
                <Typography sx={{ fontSize: 13, color: colors.muted }}>
                  {search || typeFilter !== "ALL"
                    ? "Try another search or consultation type."
                    : "Add a service to start building your clinic's service directory."}
                </Typography>
              )}
            </Box>
          ) : (
            <>
              <TableContainer
                sx={{
                  display: "none",
                  "@container serviceManagement (min-width: 850px)": {
                    display: "block",
                  },
                }}
              >
                <Table
                  sx={{
                    minWidth: 820,
                    "& .MuiTableCell-root": {
                      borderColor: "#e6ecef",
                      px: 2,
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
                      <TableCell sx={{ width: "32%" }}>Service</TableCell>
                      <TableCell sx={{ width: "20%" }}>Consultation</TableCell>
                      <TableCell sx={{ width: "18%" }}>Fee</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell sx={{ minWidth: 175 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredServices.map((service) => (
                      <TableRow key={service.id} hover>
                        <TableCell>
                          <ServiceIdentity service={service} />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={
                              consultationLabels[service.consultation_type]
                            }
                            tone="teal"
                          />
                          <Typography
                            sx={{ mt: 0.75, fontSize: 13, color: colors.muted }}
                          >
                            {service.duration_minutes} minutes
                          </Typography>
                        </TableCell>
                        <TableCell
                          sx={{ fontWeight: 700, overflowWrap: "anywhere" }}
                        >
                          {formatFee(service.price)}
                        </TableCell>
                        <TableCell>
                          <ServiceStatus service={service} />
                        </TableCell>
                        <TableCell>
                          <ServiceActions
                            compact
                            service={service}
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
                  "@container serviceManagement (min-width: 650px)": {
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  },
                  "@container serviceManagement (min-width: 850px)": {
                    display: "none",
                  },
                }}
              >
                {filteredServices.map((service) => (
                  <Paper
                    key={service.id}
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
                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 1.5,
                      }}
                    >
                      <Box sx={{ flex: "1 1 175px", minWidth: 0 }}>
                        <ServiceIdentity service={service} />
                      </Box>
                      <ServiceStatus service={service} />
                    </Box>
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
                          Consultation type
                        </Typography>
                        <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                          {consultationLabels[service.consultation_type]}
                        </Typography>
                        <Typography sx={{ fontSize: 13, color: colors.muted }}>
                          {service.duration_minutes} minutes
                        </Typography>
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{ fontSize: 12, color: colors.muted, mb: 0.5 }}
                        >
                          Consultation fee
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 14,
                            fontWeight: 700,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {formatFee(service.price)}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        mt: "auto",
                        pt: 1.5,
                        borderTop: `1px solid ${colors.border}`,
                      }}
                    >
                      <ServiceActions
                        service={service}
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
              EMedicare / Clinic Services
            </Typography>
            <Typography
              component="h2"
              sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.25 }}
            >
              {editingService ? "Edit Service" : "Add Service"}
            </Typography>
            <Typography sx={{ mt: 0.75, fontSize: 13, color: colors.muted }}>
              Set the service details, consultation type, duration and fee.
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ px: { xs: 2, sm: 3 }, pt: 2.5, pb: 2.5 }}>
            <Stack spacing={2.25}>
              {formError && <Alert severity="error">{formError}</Alert>}
              <SectionHeading title="General Information" />
              <Field
                label="Service Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
              <Field
                label="Description"
                name="description"
                value={form.description}
                onChange={handleChange}
                multiline
                rows={3}
              />
              <Divider sx={{ borderColor: colors.border }} />
              <SectionHeading title="Consultation Details" />
              <Field
                select
                label="Consultation Type"
                name="consultation_type"
                value={form.consultation_type}
                onChange={handleChange}
                required
              >
                <MenuItem value="IN_PERSON">In Person</MenuItem>
                <MenuItem value="ONLINE">Online</MenuItem>
              </Field>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "minmax(0, 1fr)",
                    sm: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                <Field
                  label="Duration (Minutes)"
                  name="duration_minutes"
                  type="number"
                  value={form.duration_minutes}
                  onChange={handleChange}
                  slotProps={{ htmlInput: { min: 1, max: 1440, step: 1 } }}
                  required
                />
                <Field
                  label="Consultation Fee (LKR)"
                  name="price"
                  type="number"
                  value={form.price}
                  onChange={handleChange}
                  helperText="Leave blank if the fee is not specified"
                  slotProps={{
                    htmlInput: { min: 0, max: 99999999.99, step: 0.01 },
                  }}
                />
              </Box>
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
                : editingService
                  ? "Save Changes"
                  : "Add Service"}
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
