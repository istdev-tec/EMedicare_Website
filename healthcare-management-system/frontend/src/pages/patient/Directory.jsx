import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";

import api from "../../api/axios";

import { useSearchParams } from "react-router-dom";

const colors = {
  text: "#1b2a36",
  label: "#3d5260",
  muted: "#637783",
  border: "#dce5e9",
  accent: "#237a8a",
  accentDark: "#1b6372",
  tint: "#e3f1f3",
  fieldBg: "#f9fbfc",
};

const panelSx = {
  p: { xs: 2, sm: 2.5, lg: 3 },
  minWidth: 0,
  borderColor: colors.border,
  borderRadius: "18px",
  bgcolor: "#fff",
  boxShadow: "0 5px 22px rgba(27, 42, 54, 0.045)",
};

const cardSx = {
  ...panelSx,
  p: { xs: 2, sm: 2.5 },
  display: "flex",
  flexDirection: "column",
  transition: "border-color .18s ease, box-shadow .18s ease",
  "&:hover": {
    borderColor: "#a9c9cf",
    boxShadow: "0 8px 24px rgba(35, 122, 138, 0.09)",
  },
};

const outlineButtonSx = {
  minHeight: 40,
  px: 2,
  borderRadius: "10px",
  color: colors.accent,
  borderColor: "#c3ccd3",
  bgcolor: "#fff",
  fontWeight: 600,
  textTransform: "none",
  "&:hover": { bgcolor: colors.tint, borderColor: colors.accent },
};

const sharedSx = {
  color: colors.text,
  "& .MuiTypography-colorPrimary, & .MuiTypography-root.MuiTypography-colorPrimary":
    { color: colors.accent },
  "& .MuiDivider-root": { borderColor: colors.border },
  "& .MuiTextField-root": { minWidth: 0 },
  "& .MuiOutlinedInput-root": {
    bgcolor: colors.fieldBg,
    borderRadius: "10px",
    color: colors.text,
    fontSize: 14,
    transition: "box-shadow .15s ease, background-color .15s ease",
    "& fieldset": { borderColor: "#c3ccd3" },
    "&:hover fieldset": { borderColor: "#8fa1ad" },
    "&.Mui-focused": {
      bgcolor: "#fff",
      boxShadow: "0 0 0 4px rgba(35, 122, 138, 0.14)",
    },
    "&.Mui-focused fieldset": { borderColor: colors.accent, borderWidth: 1 },
    "& .MuiInputAdornment-root": { color: colors.muted },
    "& .MuiOutlinedInput-input::placeholder": {
      color: colors.muted,
      opacity: 1,
    },
    "& .MuiSelect-select": { minWidth: 0 },
  },
  "& .MuiInputLabel-root": { color: colors.label, fontWeight: 500 },
  "& .MuiInputLabel-root.Mui-focused": { color: colors.accent },
  "& .MuiCheckbox-root.Mui-checked, & .MuiCircularProgress-root": {
    color: colors.accent,
  },
  "& .MuiFormControlLabel-label": { color: colors.label, fontSize: 14 },
  "& .MuiButton-root": {
    textTransform: "none",
    fontWeight: 600,
    borderRadius: "10px",
    transition:
      "background-color .18s ease, border-color .18s ease, box-shadow .18s ease",
  },
  "& .MuiButton-containedPrimary": {
    minHeight: 44,
    bgcolor: colors.accent,
    color: "#fff",
    boxShadow: "0 6px 14px rgba(35, 122, 138, 0.23)",
    "&:hover": {
      bgcolor: colors.accentDark,
      boxShadow: "0 9px 20px rgba(35, 122, 138, 0.32)",
    },
    "&.Mui-disabled": {
      bgcolor: "#e5eaed",
      color: "#89949b",
      boxShadow: "none",
    },
  },
  "& .MuiButton-outlinedPrimary": {
    color: colors.accent,
    borderColor: "#c3ccd3",
    "&:hover": { bgcolor: colors.tint, borderColor: colors.accent },
    "&.Mui-disabled": { color: "#89949b", borderColor: colors.border },
  },
  "& .MuiButton-textPrimary": {
    color: colors.accent,
    "&:hover": { bgcolor: colors.tint },
  },
  "& .MuiChip-root": { fontWeight: 600, maxWidth: "100%" },
  "& .MuiChip-colorSuccess": { bgcolor: "#e4f3ea", color: "#28764d" },
  "& .MuiChip-colorDefault.MuiChip-filled": {
    bgcolor: "#edf1f3",
    color: colors.muted,
  },
};

const dialogSx = {
  ...sharedSx,
  "& .MuiDialog-paper": {
    borderRadius: "18px",
    m: { xs: 2, sm: 4 },
    width: { xs: "calc(100% - 32px)", sm: "calc(100% - 64px)" },
    boxShadow: "0 20px 60px rgba(27, 42, 54, 0.2)",
  },
  "& .MuiDialogTitle-root": {
    color: colors.text,
    fontWeight: 700,
    fontSize: { xs: 19, sm: 22 },
    px: { xs: 2, sm: 3 },
    py: 2.5,
    bgcolor: colors.fieldBg,
    overflowWrap: "anywhere",
  },
  "& .MuiDialogContent-root": {
    px: { xs: 2, sm: 3 },
    py: 2.5,
    borderColor: colors.border,
  },
  "& .MuiDialogActions-root": {
    p: { xs: 2, sm: 2.5 },
    flexWrap: "wrap",
    gap: 1,
  },
  "& .MuiDialogActions-root > :not(style) ~ :not(style)": { ml: 0 },
};

const detailSx = {
  fontSize: 14,
  color: colors.label,
  overflowWrap: "anywhere",
};
const nameSx = {
  fontWeight: 700,
  fontSize: 18,
  lineHeight: 1.35,
  color: colors.text,
  overflowWrap: "anywhere",
};
const slotPanelSx = {
  p: 1.5,
  borderRadius: "12px",
  bgcolor: colors.fieldBg,
  border: `1px solid ${colors.border}`,
};

function SectionHeading({ title, description }) {
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          aria-hidden="true"
          sx={{
            width: 4,
            height: 19,
            borderRadius: "4px",
            bgcolor: colors.accent,
            flexShrink: 0,
          }}
        />
        <Typography
          component="h2"
          sx={{ fontSize: 18, fontWeight: 700, lineHeight: 1.35 }}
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

const consultationLabels = {
  IN_PERSON: "In Person",
  ONLINE: "Online",
};

function formatPrice(price) {
  if (price == null) return "Fee not specified";

  return `LKR ${Number(price).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getLocalDate(value) {
  const date = new Date(value);

  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

export default function Directory({ servicesOnly = false }) {
  const [searchParams] = useSearchParams();

  const preferredType = searchParams.get("type");

  const [assignments, setAssignments] = useState([]);
  const [services, setServices] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [specializations, setSpecializations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [clinicFilter, setClinicFilter] = useState("ALL");
  const [specializationFilter, setSpecializationFilter] = useState("ALL");

  const [typeFilter, setTypeFilter] = useState(
    preferredType === "ONLINE" || preferredType === "IN_PERSON"
      ? preferredType
      : "ALL",
  );
  const [dateFilter, setDateFilter] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  const [selectedItem, setSelectedItem] = useState(null);

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState("");
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [success, setSuccess] = useState("");

  // Load directory information
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/patient/directory");

      setAssignments(response.data.assignments);
      setServices(response.data.services);
      setClinics(response.data.clinics);
      setSpecializations(response.data.specializations);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to retrieve healthcare directory.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Check whether a slot matches the selected filters
  function matchesSlot(slot) {
    const matchesType =
      typeFilter === "ALL" || slot.services.consultation_type === typeFilter;

    const matchesDate =
      !dateFilter || getLocalDate(slot.start_time) === dateFilter;

    const isFuture = new Date(slot.start_time) > new Date();

    return matchesType && matchesDate && isFuture;
  }

  // Get available slots for a doctor assignment
  function getDoctorSlots(assignment) {
    return assignment.doctor_schedules.filter(matchesSlot).map((slot) => ({
      ...slot,

      doctorName: assignment.doctors.users.full_name,

      clinicName: assignment.clinics.name,
    }));
  }

  // Get all available slots associated with a service
  function getServiceSlots(service) {
    return assignments
      .flatMap(getDoctorSlots)
      .filter((slot) => slot.service_id === service.id)
      .sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
  }

  // Search and filter doctors
  const filteredDoctors = assignments.filter((assignment) => {
    const doctor = assignment.doctors;
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      doctor.users.full_name,
      doctor.specializations.name,
      assignment.clinics.name,
      assignment.clinics.city,
    ].some((value) => (value || "").toLowerCase().includes(query));

    const matchesClinic =
      clinicFilter === "ALL" || assignment.clinic_id === clinicFilter;

    const matchesSpecialization =
      specializationFilter === "ALL" ||
      doctor.specialization_id === specializationFilter;

    const requiresAvailableSlot =
      availableOnly || Boolean(dateFilter) || typeFilter !== "ALL";

    const matchesAvailability =
      !requiresAvailableSlot || getDoctorSlots(assignment).length > 0;

    return (
      matchesSearch &&
      matchesClinic &&
      matchesSpecialization &&
      matchesAvailability
    );
  });

  // Search and filter healthcare services
  const filteredServices = services.filter((service) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      service.name,
      service.description,
      service.clinics.name,
      service.clinics.city,
    ].some((value) => (value || "").toLowerCase().includes(query));

    const matchesClinic =
      clinicFilter === "ALL" || service.clinic_id === clinicFilter;

    const matchesType =
      typeFilter === "ALL" || service.consultation_type === typeFilter;

    const matchesAvailability =
      (!availableOnly && !dateFilter) || getServiceSlots(service).length > 0;

    return matchesSearch && matchesClinic && matchesType && matchesAvailability;
  });

  function clearFilters() {
    setSearch("");
    setClinicFilter("ALL");
    setSpecializationFilter("ALL");
    setTypeFilter("ALL");
    setDateFilter("");
    setAvailableOnly(false);
  }

  // Select an appointment slot
  function handleSelectSlot(slot) {
    setSelectedItem(null);
    setSelectedSlot(slot);
    setReason("");
    setBookingError("");
    setSuccess("");
  }

  // Submit an appointment booking
  async function handleBook(e) {
    e.preventDefault();

    setBooking(true);
    setBookingError("");

    try {
      const response = await api.post("/patient/appointments", {
        schedule_id: selectedSlot.id,
        reason,
      });

      setSuccess(response.data.message);
      setSelectedSlot(null);
      setReason("");

      await loadData();
    } catch (err) {
      setBookingError(
        err.response?.data?.message || "Unable to book appointment.",
      );
    } finally {
      setBooking(false);
    }
  }

  const selectedSlots = selectedItem
    ? servicesOnly
      ? getServiceSlots(selectedItem)
      : getDoctorSlots(selectedItem)
    : [];

  return (
    <Stack
      spacing={{ xs: 2, sm: 2.5, lg: 3 }}
      sx={{
        ...sharedSx,
        width: "100%",
        minWidth: 0,
        maxWidth: 1500,
        mx: "auto",
      }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) auto",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: colors.accent,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.13em",
              textTransform: "uppercase",
              mb: 0.5,
            }}
          >
            EMedicare / Patient Portal
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 24, sm: 30 },
              fontWeight: 700,
              lineHeight: 1.2,
              letterSpacing: "-0.025em",
              overflowWrap: "anywhere",
            }}
          >
            {servicesOnly ? "Healthcare Services" : "Find a Doctor"}
          </Typography>
          <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
            {servicesOnly
              ? "Explore healthcare services across our clinic network."
              : "Find healthcare professionals and available appointments."}
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={loadData}
          disabled={loading}
          sx={{
            ...outlineButtonSx,
            height: 40,
            alignSelf: "center",
            whiteSpace: "nowrap",
            px: { xs: 1, sm: 2 },
          }}
        >
          Refresh
        </Button>
      </Box>

      <Paper variant="outlined" sx={panelSx}>
        <Stack spacing={2.25}>
          <SectionHeading
            title="Search & filters"
            description={
              servicesOnly
                ? "Find the right healthcare service for you."
                : "Find the right doctor, clinic and consultation type."
            }
          />
          <TextField
            label={servicesOnly ? "Search services" : "Search doctors"}
            placeholder={
              servicesOnly
                ? "Service or clinic name"
                : "Doctor name, specialization or clinic"
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 21 }} />
                  </InputAdornment>
                ),
              },
            }}
            fullWidth
          />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 210px), 1fr))",
              gap: 2,
            }}
          >
            <TextField
              select
              label="Clinic"
              value={clinicFilter}
              onChange={(e) => setClinicFilter(e.target.value)}
              fullWidth
            >
              <MenuItem value="ALL">All Clinics</MenuItem>

              {clinics.map((clinic) => (
                <MenuItem key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </MenuItem>
              ))}
            </TextField>

            {!servicesOnly && (
              <TextField
                select
                label="Specialization"
                value={specializationFilter}
                onChange={(e) => setSpecializationFilter(e.target.value)}
                fullWidth
              >
                <MenuItem value="ALL">All Specializations</MenuItem>

                {specializations.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </TextField>
            )}

            <TextField
              select
              label="Consultation Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              fullWidth
            >
              <MenuItem value="ALL">All Types</MenuItem>
              <MenuItem value="IN_PERSON">In Person</MenuItem>
              <MenuItem value="ONLINE">Online</MenuItem>
            </TextField>

            <TextField
              label="Available Date"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
                htmlInput: {
                  min: getLocalDate(new Date()),
                },
              }}
              fullWidth
            />
          </Box>

          <Divider />
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <FormControlLabel
              label="Show only available appointments"
              control={
                <Checkbox
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                />
              }
            />

            <Button
              variant="outlined"
              onClick={clearFilters}
              sx={{ ...outlineButtonSx, minHeight: 36 }}
            >
              Clear Filters
            </Button>
          </Box>
        </Stack>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      {success && (
        <Alert severity="success" onClose={() => setSuccess("")}>
          {success} You can view its status under My Appointments.
        </Alert>
      )}

      {loading ? (
        <Box sx={{ p: 5, textAlign: "center" }}>
          <CircularProgress size={32} />
          <Typography sx={{ mt: 1.5, fontSize: 14, color: colors.muted }}>
            Loading healthcare directory...
          </Typography>
        </Box>
      ) : (
        <>
          {!error && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1.5,
              }}
            >
              <SectionHeading
                title={
                  servicesOnly ? "Healthcare services" : "Doctor directory"
                }
              />
              <Chip
                size="small"
                label={
                  servicesOnly
                    ? `${filteredServices.length} service(s) found`
                    : `${filteredDoctors.length} doctor-clinic listing(s) found`
                }
                sx={{
                  bgcolor: colors.tint,
                  color: colors.accent,
                  fontSize: 12,
                  borderRadius: "8px",
                }}
              />
            </Box>
          )}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
              gap: 2,
            }}
          >
            {!servicesOnly &&
              filteredDoctors.map((assignment) => {
                const doctor = assignment.doctors;
                const slots = getDoctorSlots(assignment);

                return (
                  <Paper key={assignment.id} variant="outlined" sx={cardSx}>
                    <Stack spacing={2} sx={{ flex: 1, minWidth: 0 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          minWidth: 0,
                        }}
                      >
                        <Avatar
                          sx={{
                            width: 56,
                            height: 56,
                            bgcolor: colors.tint,
                            color: colors.accent,
                            borderRadius: "14px",
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          {doctor.users.full_name.charAt(0).toUpperCase()}
                        </Avatar>

                        <Box sx={{ minWidth: 0 }}>
                          <Typography sx={nameSx}>
                            {doctor.users.full_name}
                          </Typography>

                          <Typography
                            sx={{
                              color: colors.accent,
                              fontSize: 14,
                              fontWeight: 600,
                              overflowWrap: "anywhere",
                              mt: 0.4,
                            }}
                          >
                            {doctor.specializations.name}
                          </Typography>
                        </Box>
                      </Box>

                      <Divider />

                      <Typography variant="body2" sx={detailSx}>
                        <Box
                          component="span"
                          sx={{ fontWeight: 600, color: colors.text }}
                        >
                          Qualifications:
                        </Box>{" "}
                        {doctor.qualifications || "Not specified"}
                      </Typography>

                      <Typography variant="body2" sx={detailSx}>
                        <Box
                          component="span"
                          sx={{ fontWeight: 600, color: colors.text }}
                        >
                          Experience:
                        </Box>{" "}
                        {doctor.experience_years == null
                          ? "Not specified"
                          : `${doctor.experience_years} years`}
                      </Typography>

                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 1,
                        }}
                      >
                        <LocationOnIcon
                          sx={{
                            color: colors.accent,
                            fontSize: 19,
                            flexShrink: 0,
                          }}
                        />

                        <Typography variant="body2" sx={detailSx}>
                          {assignment.clinics.name}
                          {assignment.clinics.city
                            ? `, ${assignment.clinics.city}`
                            : ""}
                        </Typography>
                      </Box>

                      <Box sx={slotPanelSx}>
                        <Chip
                          size="small"
                          label={
                            slots.length > 0
                              ? `${slots.length} Available Slots`
                              : "No Matching Slots"
                          }
                          color={slots.length > 0 ? "success" : "default"}
                        />
                        {slots.length > 0 && (
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 1,
                              mt: 1,
                            }}
                          >
                            <CalendarMonthIcon
                              sx={{
                                color: colors.accent,
                                fontSize: 17,
                                mt: 0.15,
                                flexShrink: 0,
                              }}
                            />
                            <Typography
                              sx={{
                                fontSize: 13,
                                color: colors.label,
                                overflowWrap: "anywhere",
                              }}
                            >
                              Next available: {formatDate(slots[0].start_time)}
                            </Typography>
                          </Box>
                        )}
                      </Box>

                      <Box sx={{ flexGrow: 1 }} />

                      <Button
                        variant="contained"
                        startIcon={<CalendarMonthIcon />}
                        onClick={() => setSelectedItem(assignment)}
                        fullWidth
                      >
                        View Profile & Slots
                      </Button>
                    </Stack>
                  </Paper>
                );
              })}

            {servicesOnly &&
              filteredServices.map((service) => {
                const slots = getServiceSlots(service);

                return (
                  <Paper key={service.id} variant="outlined" sx={cardSx}>
                    <Stack spacing={2} sx={{ flex: 1, minWidth: 0 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          minWidth: 0,
                        }}
                      >
                        <Box
                          sx={{
                            width: 56,
                            height: 56,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: "14px",
                            bgcolor: colors.tint,
                            color: colors.accent,
                            flexShrink: 0,
                          }}
                        >
                          <MedicalServicesIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Typography sx={{ ...nameSx, minWidth: 0 }}>
                          {service.name}
                        </Typography>
                      </Box>

                      <Divider />

                      <Typography variant="body2" sx={detailSx}>
                        {service.description || "No description available."}
                      </Typography>

                      <Typography variant="body2" sx={detailSx}>
                        <Box
                          component="span"
                          sx={{ fontWeight: 600, color: colors.text }}
                        >
                          Clinic:
                        </Box>{" "}
                        {service.clinics.name}
                      </Typography>

                      <Typography variant="body2" sx={detailSx}>
                        <Box
                          component="span"
                          sx={{ fontWeight: 600, color: colors.text }}
                        >
                          Duration:
                        </Box>{" "}
                        {service.duration_minutes} minutes
                      </Typography>

                      <Typography
                        variant="h6"
                        sx={{ color: colors.accent, fontWeight: 700 }}
                      >
                        {formatPrice(service.price)}
                      </Typography>

                      <Box
                        sx={{
                          ...slotPanelSx,
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <Chip
                          size="small"
                          label={consultationLabels[service.consultation_type]}
                          variant="outlined"
                        />

                        <Chip
                          size="small"
                          label={`${slots.length} Available Slots`}
                          color={slots.length > 0 ? "success" : "default"}
                        />
                      </Box>

                      <Box sx={{ flexGrow: 1 }} />

                      <Button
                        variant="contained"
                        startIcon={<CalendarMonthIcon />}
                        onClick={() => setSelectedItem(service)}
                        fullWidth
                      >
                        View Available Slots
                      </Button>
                    </Stack>
                  </Paper>
                );
              })}
          </Box>

          {!error &&
            (servicesOnly
              ? filteredServices.length === 0
              : filteredDoctors.length === 0) && (
              <Paper
                variant="outlined"
                sx={{ ...panelSx, textAlign: "center", py: 4 }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "12px",
                    bgcolor: colors.tint,
                    color: colors.accent,
                    mx: "auto",
                    mb: 1.5,
                  }}
                >
                  <SearchIcon />
                </Box>
                <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
                  No results found
                </Typography>
                <Typography sx={{ fontSize: 14, color: colors.muted, mb: 2 }}>
                  No results match your search criteria.
                </Typography>
                <Button
                  variant="outlined"
                  onClick={clearFilters}
                  sx={outlineButtonSx}
                >
                  Clear Filters
                </Button>
              </Paper>
            )}
        </>
      )}

      <Dialog
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        fullWidth
        maxWidth="md"
        sx={dialogSx}
      >
        {selectedItem && (
          <>
            <DialogTitle>
              {servicesOnly
                ? selectedItem.name
                : selectedItem.doctors.users.full_name}
            </DialogTitle>

            <DialogContent dividers>
              <Stack spacing={3}>
                {!servicesOnly && (
                  <>
                    <Typography sx={{ color: colors.accent, fontWeight: 600 }}>
                      {selectedItem.doctors.specializations.name}
                    </Typography>

                    <Typography sx={{ ...detailSx, whiteSpace: "pre-wrap" }}>
                      {selectedItem.doctors.bio || "No biography available."}
                    </Typography>
                  </>
                )}

                <Typography variant="body2">
                  Clinic: {selectedItem.clinics.name}
                </Typography>

                <Typography variant="body2">
                  Address: {selectedItem.clinics.address}
                </Typography>

                <Divider />

                <SectionHeading title="Available Appointment Slots" />

                {selectedSlots.length === 0 && (
                  <Alert severity="info">
                    No available slots match your selected filters.
                  </Alert>
                )}

                {selectedSlots.map((slot) => (
                  <Paper
                    key={slot.id}
                    variant="outlined"
                    sx={{ ...slotPanelSx, p: 2 }}
                  >
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "minmax(0, 1fr)",
                          sm: "minmax(0, 1fr) auto",
                        },
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      <Box sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
                        <Typography
                          sx={{ fontWeight: 700, color: colors.accent }}
                        >
                          {formatDate(slot.start_time)}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                          {servicesOnly ? slot.doctorName : slot.services.name}
                        </Typography>

                        <Typography variant="body2">
                          {consultationLabels[slot.services.consultation_type]}
                          {" • "}
                          {(new Date(slot.end_time) -
                            new Date(slot.start_time)) /
                            60000}{" "}
                          minutes
                        </Typography>
                      </Box>

                      <Stack
                        spacing={1}
                        alignItems={{ xs: "stretch", sm: "flex-end" }}
                      >
                        <Typography
                          sx={{ fontWeight: 700, color: colors.accent }}
                        >
                          {formatPrice(slot.services.price)}
                        </Typography>

                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleSelectSlot(slot)}
                        >
                          Book Appointment
                        </Button>
                      </Stack>
                    </Box>
                  </Paper>
                ))}
              </Stack>
            </DialogContent>

            <DialogActions>
              <Button
                variant="outlined"
                onClick={() => setSelectedItem(null)}
                sx={outlineButtonSx}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Dialog
        open={Boolean(selectedSlot)}
        onClose={() => {
          if (!booking) setSelectedSlot(null);
        }}
        fullWidth
        maxWidth="sm"
        sx={dialogSx}
      >
        {selectedSlot && (
          <Box component="form" onSubmit={handleBook}>
            <DialogTitle>Confirm Appointment Booking</DialogTitle>

            <DialogContent dividers>
              <Stack spacing={2.5}>
                {bookingError && <Alert severity="error">{bookingError}</Alert>}

                <Box
                  sx={{
                    ...slotPanelSx,
                    p: 2,
                    display: "grid",
                    gap: 1,
                    overflowWrap: "anywhere",
                  }}
                >
                  <Typography sx={nameSx}>{selectedSlot.doctorName}</Typography>

                  <Typography>Clinic: {selectedSlot.clinicName}</Typography>

                  <Typography>Service: {selectedSlot.services.name}</Typography>

                  <Typography>
                    Date and Time: {formatDate(selectedSlot.start_time)}
                  </Typography>

                  <Typography>
                    Consultation Type:{" "}
                    {
                      consultationLabels[
                        selectedSlot.services.consultation_type
                      ]
                    }
                  </Typography>

                  <Typography
                    variant="h6"
                    sx={{ color: colors.accent, fontWeight: 700 }}
                  >
                    {formatPrice(selectedSlot.services.price)}
                  </Typography>
                </Box>

                <Divider />

                <TextField
                  label="Reason for Appointment"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  multiline
                  rows={3}
                  fullWidth
                  helperText="Optional"
                  slotProps={{
                    htmlInput: {
                      maxLength: 1000,
                    },
                  }}
                />

                <Alert severity="info">
                  Your appointment will remain pending until it is confirmed by
                  the clinic.
                </Alert>
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2 }}>
              <Button
                variant="outlined"
                sx={outlineButtonSx}
                onClick={() => setSelectedSlot(null)}
                disabled={booking}
              >
                Cancel
              </Button>

              <Button type="submit" variant="contained" disabled={booking}>
                {booking ? "Booking..." : "Confirm Booking"}
              </Button>
            </DialogActions>
          </Box>
        )}
      </Dialog>
    </Stack>
  );
}
