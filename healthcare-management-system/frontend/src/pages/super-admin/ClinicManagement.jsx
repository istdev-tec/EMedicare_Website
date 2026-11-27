import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import RefreshIcon from "@mui/icons-material/Refresh";

import api from "../../api/axios";

import Doctors from "../clinic-admin/Doctors";
import Services from "../clinic-admin/Services";
import Schedules from "../shared/Schedules";

import { SystemDoctors, SystemServices } from "./SystemDirectory";

function ClinicManagement({
  title,
  resource,
  ManagementComponent,
  OverviewComponent,
}) {
  const [clinics, setClinics] = useState([]);
  const [clinicId, setClinicId] = useState("");

  const [view, setView] = useState("MANAGE");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve all registered clinics
  const loadClinics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/super-admin/clinics");

      const records = response.data.clinics;

      setClinics(records);

      setClinicId((previous) =>
        records.some((clinic) => clinic.id === previous) ? previous : "",
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to retrieve clinics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClinics();
  }, [loadClinics]);

  const selectedClinic = clinics.find((clinic) => clinic.id === clinicId);

  const endpoint = `/super-admin/clinic-management/${clinicId}/${resource}`;

  return (
    <Stack spacing={{ xs: 2, sm: 2.5 }} sx={{ minWidth: 0 }}>
      <Paper
        variant="outlined"
        sx={{
          borderColor: "#dce5e9",
          borderRadius: "14px",
          overflow: "hidden",
          boxShadow: "0 4px 18px rgba(21, 76, 93, 0.05)",
        }}
      >
        <Stack
          spacing={1.75}
          sx={{
            px: { xs: 2, sm: 3 },
            py: { xs: 2, sm: 2.5 },
            background: "linear-gradient(115deg, #f0f8f9 0%, #ffffff 85%)",
            borderBottom: view === "MANAGE" ? "1px solid #e1e9ed" : "none",
          }}
        >
          <Stack
            direction="row"
            alignItems="flex-start"
            spacing={1.5}
            sx={{ minWidth: 0 }}
          >
            <Box
              sx={{
                width: { xs: 42, sm: 48 },
                height: { xs: 42, sm: 48 },
                borderRadius: "12px",
                display: "grid",
                placeItems: "center",
                bgcolor: "#e3f1f3",
                color: "#237a8a",
                flexShrink: 0,
              }}
            >
              <LocalHospitalIcon sx={{ fontSize: 25 }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="overline"
                sx={{
                  color: "#237a8a",
                  fontWeight: 700,
                  letterSpacing: "0.07em",
                  lineHeight: 1.4,
                  display: "block",
                }}
              >
                EMedicare / Super Admin Portal
              </Typography>
              <Typography
                component="h1"
                sx={{
                  fontSize: { xs: "1.25rem", sm: "1.5rem" },
                  fontWeight: 750,
                  lineHeight: 1.3,
                  color: "#1b2a36",
                  overflowWrap: "anywhere",
                }}
              >
                {title}
              </Typography>
              <Typography variant="body2" sx={{ color: "#617480", mt: 0.4 }}>
                Manage resources across the healthcare network.
              </Typography>
            </Box>
          </Stack>

          {OverviewComponent && (
            <Box
              role="group"
              aria-label="Management view"
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                width: "100%",
                maxWidth: 440,
                gap: 0.5,
                p: 0.5,
                border: "1px solid #dce5e9",
                borderRadius: "12px",
                bgcolor: "#eaf2f4",
                boxSizing: "border-box",
              }}
            >
              {[
                { value: "MANAGE", label: "Manage by Clinic" },
                { value: "OVERVIEW", label: "System-wide Overview" },
              ].map((item) => (
                <Button
                  key={item.value}
                  aria-pressed={view === item.value}
                  variant={view === item.value ? "contained" : "text"}
                  onClick={() => setView(item.value)}
                  sx={{
                    minWidth: 0,
                    minHeight: 44,
                    px: { xs: 0.75, sm: 2 },
                    py: 0.75,
                    borderRadius: "9px",
                    textTransform: "none",
                    lineHeight: 1.35,
                    fontSize: { xs: "0.8rem", sm: "0.875rem" },
                    fontWeight: 700,
                    color: view === item.value ? "#fff" : "#3d5260",
                    bgcolor: view === item.value ? "#237a8a" : "transparent",
                    boxShadow:
                      view === item.value
                        ? "0 4px 10px rgba(35, 122, 138, 0.22)"
                        : "none",
                    "&:hover": {
                      bgcolor: view === item.value ? "#1b6372" : "#dcecef",
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          )}
        </Stack>

        {view === "MANAGE" && (
          <Stack spacing={1.75} sx={{ p: { xs: 2, sm: 2.5 } }}>
            {error && <Alert severity="error">{error}</Alert>}

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
                alignItems: "stretch",
                gap: 1.5,
              }}
            >
              <Stack
                spacing={0.75}
                sx={{ minWidth: 0, justifyContent: "center" }}
              >
                <Typography
                  component="label"
                  htmlFor="clinic-management-select"
                  sx={{
                    color: "#3d5260",
                    fontWeight: 650,
                    fontSize: "0.85rem",
                  }}
                >
                  Select Clinic
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr) auto",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <TextField
                    id="clinic-management-select"
                    select
                    value={clinicId}
                    onChange={(e) => setClinicId(e.target.value)}
                    disabled={loading}
                    fullWidth
                    size="small"
                    sx={{
                      minWidth: 0,
                      "& .MuiOutlinedInput-root": {
                        minHeight: 46,
                        borderRadius: "10px",
                        bgcolor: "#f9fbfc",
                        "& fieldset": { borderColor: "#c3ccd3" },
                        "&:hover fieldset": { borderColor: "#237a8a" },
                        "&.Mui-focused": {
                          boxShadow: "0 0 0 3px rgba(35, 122, 138, 0.12)",
                        },
                        "&.Mui-focused fieldset": { borderColor: "#237a8a" },
                      },
                      "& .MuiSelect-select": {
                        color: "#1b2a36",
                        textOverflow: "ellipsis",
                      },
                    }}
                    slotProps={{
                      select: {
                        displayEmpty: true,
                        inputProps: { "aria-label": "Select Clinic" },
                        MenuProps: {
                          PaperProps: {
                            sx: {
                              maxHeight: 320,
                              maxWidth: "calc(100vw - 32px)",
                              borderRadius: "10px",
                              "& .MuiMenuItem-root": {
                                whiteSpace: "normal",
                                overflowWrap: "anywhere",
                              },
                            },
                          },
                        },
                      },
                    }}
                  >
                    <MenuItem value="">Select a clinic</MenuItem>

                    {clinics.map((clinic) => (
                      <MenuItem key={clinic.id} value={clinic.id}>
                        {clinic.name}

                        {clinic.city ? ` — ${clinic.city}` : ""}

                        {clinic.status === "INACTIVE" ? " (Inactive)" : ""}
                      </MenuItem>
                    ))}
                  </TextField>

                  <Button
                    variant="outlined"
                    onClick={loadClinics}
                    disabled={loading}
                    aria-label="Refresh Clinics"
                    title="Refresh Clinics"
                    sx={{
                      width: 46,
                      minWidth: 46,
                      height: 46,
                      p: 0,
                      borderRadius: "10px",
                      borderColor: "#b9d5db",
                      color: "#237a8a",
                      "&:hover": {
                        bgcolor: "#e3f1f3",
                        borderColor: "#237a8a",
                      },
                    }}
                  >
                    <RefreshIcon fontSize="small" />
                  </Button>
                </Box>
              </Stack>

              {selectedClinic && (
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: 1.25,
                    minWidth: 0,
                    p: 1.5,
                    bgcolor: "#f0f7f8",
                    border: "1px solid #d8e8eb",
                    borderRadius: "11px",
                  }}
                >
                  <Box sx={{ flex: "1 1 155px", minWidth: 0 }}>
                    <Typography
                      variant="caption"
                      sx={{ color: "#237a8a", fontWeight: 700 }}
                    >
                      Currently Managing
                    </Typography>

                    <Typography
                      fontWeight={700}
                      sx={{ color: "#1b2a36", overflowWrap: "anywhere" }}
                    >
                      {selectedClinic.name}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{ color: "#617480", overflowWrap: "anywhere" }}
                    >
                      {selectedClinic.address}
                    </Typography>
                  </Box>

                  <Chip
                    size="small"
                    label={selectedClinic.status}
                    color={
                      selectedClinic.status === "ACTIVE" ? "success" : "default"
                    }
                    sx={{
                      flexShrink: 0,
                      fontWeight: 700,
                      borderRadius: "8px",
                      bgcolor:
                        selectedClinic.status === "ACTIVE"
                          ? "#e1f3e9"
                          : "#e8edf0",
                      color:
                        selectedClinic.status === "ACTIVE"
                          ? "#26734d"
                          : "#526572",
                    }}
                  />
                </Box>
              )}
            </Box>

            {selectedClinic?.status === "INACTIVE" && (
              <Alert severity="warning" sx={{ borderRadius: "10px" }}>
                This clinic is inactive. Registration, new assignments, new
                services and new appointment slots are restricted.
              </Alert>
            )}
          </Stack>
        )}
      </Paper>

      {view === "OVERVIEW" && OverviewComponent && <OverviewComponent />}

      {view === "MANAGE" &&
        (loading ? (
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 4, sm: 6 },
              textAlign: "center",
              borderRadius: "14px",
              borderColor: "#dce5e9",
            }}
          >
            <CircularProgress size={30} sx={{ color: "#237a8a" }} />
            <Typography variant="body2" sx={{ mt: 1.5, color: "#617480" }}>
              Loading clinics...
            </Typography>
          </Paper>
        ) : !error && selectedClinic ? (
          <ManagementComponent
            key={`${resource}-${clinicId}`}
            endpoint={endpoint}
            isSuperAdmin={true}
          />
        ) : (
          !error && (
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 3, sm: 5 },
                borderRadius: "14px",
                borderColor: "#dce5e9",
                textAlign: "center",
              }}
            >
              <Stack spacing={1} alignItems="center">
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "16px",
                    bgcolor: "#e3f1f3",
                    color: "#237a8a",
                    mb: 0.5,
                  }}
                >
                  <LocalHospitalIcon sx={{ fontSize: 32 }} />
                </Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 700, color: "#1b2a36" }}
                >
                  Choose a clinic to get started
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "#617480", maxWidth: 400 }}
                >
                  Select a clinic to access its management functionality.
                </Typography>
              </Stack>
            </Paper>
          )
        ))}
    </Stack>
  );
}

// Super administrator doctor management
export function SuperAdminDoctors() {
  return (
    <ClinicManagement
      title="Doctor Management"
      resource="doctors"
      ManagementComponent={Doctors}
      OverviewComponent={SystemDoctors}
    />
  );
}

// Super administrator service management
export function SuperAdminServices() {
  return (
    <ClinicManagement
      title="Healthcare Service Management"
      resource="services"
      ManagementComponent={Services}
      OverviewComponent={SystemServices}
    />
  );
}

// Super administrator schedule management
export function SuperAdminSchedules() {
  return (
    <ClinicManagement
      title="Schedule Management"
      resource="schedules"
      ManagementComponent={Schedules}
    />
  );
}
