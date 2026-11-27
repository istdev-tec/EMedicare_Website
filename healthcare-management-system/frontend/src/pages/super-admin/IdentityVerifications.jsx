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

import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import api from "../../api/axios";

const endpoint = "/identity/admin";

const documentLabels = {
  NIC: "National Identity Card",
  PASSPORT: "Passport",
  DRIVING_LICENSE: "Driving License",
};

const statusColors = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "error",
};

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
}

function getPatient(verification) {
  return verification.users_identity_verifications_patient_idTousers;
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

function VerificationBadge({ verification }) {
  const tone =
    { warning: "amber", success: "green", error: "red" }[
      statusColors[verification.status]
    ] || "neutral";
  return <StatusBadge label={verification.status} tone={tone} />;
}

function PatientIdentity({ patient }) {
  return (
    <Box sx={{ display: "flex", gap: 1.25, alignItems: "center", minWidth: 0 }}>
      <Avatar
        sx={{
          width: 44,
          height: 44,
          borderRadius: "12px",
          bgcolor: colors.tint,
          color: colors.accentDark,
          flexShrink: 0,
          fontWeight: 700,
          fontSize: 17,
        }}
      >
        {patient.full_name?.trim().charAt(0).toUpperCase() || (
          <PersonOutlinedIcon />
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
          {patient.full_name}
        </Typography>
        <Typography
          sx={{
            fontSize: 13,
            color: colors.muted,
            overflowWrap: "anywhere",
            mt: 0.3,
          }}
        >
          {patient.email}
        </Typography>
      </Box>
    </Box>
  );
}

function RecordDates({ verification }) {
  return (
    <Stack spacing={0.8} sx={{ minWidth: 0 }}>
      <Box>
        <Typography sx={{ fontSize: 12, color: colors.muted }}>
          Submitted
        </Typography>
        <Typography
          sx={{ fontSize: 14, color: colors.text, overflowWrap: "anywhere" }}
        >
          {formatDate(verification.created_at)}
        </Typography>
      </Box>
      <Box>
        <Typography sx={{ fontSize: 12, color: colors.muted }}>
          Reviewed
        </Typography>
        <Typography
          sx={{ fontSize: 14, color: colors.text, overflowWrap: "anywhere" }}
        >
          {formatDate(verification.reviewed_at)}
        </Typography>
      </Box>
    </Stack>
  );
}

function ReviewAction({ verification, onReview, mobile = false }) {
  return verification.status === "PENDING" ? (
    <Button
      size="small"
      variant="contained"
      onClick={() => onReview(verification)}
      fullWidth={mobile}
      sx={{
        ...primaryButtonSx,
        minHeight: mobile ? 44 : 36,
        px: 1.75,
        fontSize: 13,
      }}
    >
      Review
    </Button>
  ) : (
    <Typography variant="body2" sx={{ color: colors.muted, fontSize: 13 }}>
      Review completed
    </Typography>
  );
}

export default function IdentityVerifications() {
  const [verifications, setVerifications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("PENDING");

  const [selected, setSelected] = useState(null);

  const [imageUrl, setImageUrl] = useState("");
  const [loadingImage, setLoadingImage] = useState(false);
  const [imageError, setImageError] = useState("");

  const [decision, setDecision] = useState("APPROVED");
  const [documentNumber, setDocumentNumber] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const [formError, setFormError] = useState("");

  // Retrieve verification requests
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(endpoint);

      setVerifications(response.data.verifications);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to retrieve verification requests.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedId = selected?.id;

  // Retrieve identity image
  useEffect(() => {
    if (!selectedId) return;

    let active = true;
    let objectUrl = null;

    const controller = new AbortController();

    async function loadImage() {
      setLoadingImage(true);
      setImageError("");
      setImageUrl("");

      try {
        const response = await api.get(`${endpoint}/${selectedId}/document`, {
          responseType: "blob",
          signal: controller.signal,
        });

        if (!active) return;

        objectUrl = URL.createObjectURL(response.data);

        setImageUrl(objectUrl);
      } catch {
        if (active) {
          setImageError("Unable to retrieve the identity document.");
        }
      } finally {
        if (active) {
          setLoadingImage(false);
        }
      }
    }

    loadImage();

    return () => {
      active = false;

      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [selectedId]);

  // Open verification review
  function handleReview(verification) {
    setDecision("APPROVED");
    setDocumentNumber("");
    setRejectionReason("");
    setFormError("");
    setImageError("");
    setImageUrl("");

    setSelected(verification);
  }

  // Close review dialog
  function closeReview() {
    if (saving) return;

    setSelected(null);
    setImageUrl("");
    setDocumentNumber("");
    setRejectionReason("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!selected) return;

    setSaving(true);
    setFormError("");
    setSuccess("");

    try {
      const payload =
        decision === "APPROVED"
          ? {
              status: "APPROVED",
              verified_document_number: documentNumber,
            }
          : {
              status: "REJECTED",
              rejection_reason: rejectionReason,
            };

      if (
        !window.confirm(
          `Are you sure you want to ${
            decision === "APPROVED" ? "approve" : "reject"
          } this identity verification?`,
        )
      ) {
        return;
      }

      const response = await api.patch(
        `${endpoint}/${selected.id}/review`,
        payload,
      );

      setSuccess(response.data.message);

      setSelected(null);
      setImageUrl("");
      setDocumentNumber("");
      setRejectionReason("");

      await loadData();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "Unable to review identity verification.",
      );
    } finally {
      setSaving(false);
    }
  }

  const filteredVerifications = verifications.filter((verification) => {
    const patient = getPatient(verification);

    const query = search.trim().toLowerCase();

    const matchesSearch = [
      patient.full_name,
      patient.email,
      documentLabels[verification.document_type],
    ].some((value) => (value || "").toLowerCase().includes(query));

    const matchesStatus =
      statusFilter === "ALL" || verification.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <Box
      sx={{
        minWidth: 0,
        containerType: "inline-size",
        containerName: "identity-page",
      }}
    >
      <Stack spacing={{ xs: 2, sm: 2.5 }} sx={{ color: colors.text }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.09em",
                color: colors.accent,
                mb: 0.7,
              }}
            >
              EMedicare / Super Admin Portal
            </Typography>
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: 23, sm: 30 },
                lineHeight: 1.25,
                fontWeight: 750,
                color: colors.text,
                overflowWrap: "anywhere",
              }}
            >
              Identity Verification Management
            </Typography>
            <Typography
              sx={{
                color: colors.muted,
                fontSize: 14,
                mt: 0.8,
                lineHeight: 1.6,
              }}
            >
              Review patient identity documents and manage verification
              decisions.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            onClick={loadData}
            disabled={loading || saving}
            aria-label="Refresh verification requests"
            sx={{
              ...outlineButtonSx,
              flexShrink: 0,
              minWidth: 42,
              px: { xs: 1, sm: 1.75 },
              gap: 0.8,
            }}
          >
            <RefreshIcon fontSize="small" />
            <Box
              component="span"
              sx={{ display: { xs: "none", sm: "inline" } }}
            >
              Refresh
            </Box>
          </Button>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: { xs: 1.25, sm: 2 },
            "@container identity-page (min-width: 760px)": {
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            },
          }}
        >
          {[
            {
              label: "Total Requests",
              value: verifications.length,
              tone: "teal",
              icon: PersonOutlinedIcon,
            },
            {
              label: "Pending Review",
              value: verifications.filter((v) => v.status === "PENDING").length,
              tone: "amber",
              icon: CalendarMonthIcon,
            },
            {
              label: "Approved",
              value: verifications.filter((v) => v.status === "APPROVED")
                .length,
              tone: "green",
              icon: CheckCircleOutlinedIcon,
            },
            {
              label: "Rejected",
              value: verifications.filter((v) => v.status === "REJECTED")
                .length,
              tone: "red",
              icon: CancelOutlinedIcon,
            },
          ].map(({ label, value, tone, icon: Icon }) => (
            <Paper
              key={label}
              variant="outlined"
              sx={{
                ...cardSx,
                p: { xs: 1.5, sm: 2.25 },
                display: "flex",
                flexDirection: "column",
                gap: 1.1,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.2,
                  minWidth: 0,
                }}
              >
                <Box
                  sx={{
                    width: { xs: 35, sm: 44 },
                    height: { xs: 35, sm: 44 },
                    borderRadius: "11px",
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: badgeTones[tone].bg,
                    color: badgeTones[tone].fg,
                  }}
                >
                  <Icon sx={{ fontSize: { xs: 20, sm: 24 } }} />
                </Box>
                <Typography
                  sx={{
                    fontSize: { xs: 25, sm: 32 },
                    fontWeight: 750,
                    lineHeight: 1.1,
                    color: badgeTones[tone].fg,
                    minWidth: 0,
                    overflowWrap: "anywhere",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {loading || error ? "—" : value}
                </Typography>
              </Box>
              <Typography
                sx={{
                  fontSize: { xs: 12, sm: 14 },
                  fontWeight: 600,
                  color: colors.label,
                  overflowWrap: "anywhere",
                }}
              >
                {label}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Paper variant="outlined" sx={{ ...cardSx, overflow: "hidden" }}>
          <Stack spacing={2} sx={{ p: { xs: 1.75, sm: 2.5 } }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <SectionHeading
                title="Verification Requests"
                description="Find patient submissions and review their verification status."
              />
              {!loading && !error && (
                <StatusBadge
                  label={`${filteredVerifications.length} ${filteredVerifications.length === 1 ? "request" : "requests"} found`}
                  tone="teal"
                />
              )}
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr)",
                gap: 1.5,
                "@container identity-page (min-width: 540px)": {
                  gridTemplateColumns: "minmax(0, 1fr) minmax(180px, 0.55fr)",
                },
              }}
            >
              <Field
                label="Search patients"
                placeholder="Name, email or document type"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon
                          sx={{ color: colors.muted, fontSize: 20 }}
                        />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Field
                select
                label="Verification Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Requests</MenuItem>
                <MenuItem value="PENDING">Pending</MenuItem>
                <MenuItem value="APPROVED">Approved</MenuItem>
                <MenuItem value="REJECTED">Rejected</MenuItem>
              </Field>
            </Box>
          </Stack>
          <Divider sx={{ borderColor: colors.border }} />

          {loading ? (
            <Box sx={{ p: 5, textAlign: "center" }}>
              <CircularProgress sx={{ color: colors.accent }} />
              <Typography sx={{ mt: 1.5, color: colors.muted, fontSize: 14 }}>
                Loading verification requests...
              </Typography>
            </Box>
          ) : filteredVerifications.length === 0 ? (
            <Stack
              spacing={1}
              alignItems="center"
              sx={{ py: 6, px: 2, textAlign: "center" }}
            >
              <Box
                sx={{
                  width: 58,
                  height: 58,
                  borderRadius: "16px",
                  bgcolor: colors.tint,
                  color: colors.accent,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <PersonOutlinedIcon sx={{ fontSize: 30 }} />
              </Box>
              <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                {error
                  ? "Unable to display requests."
                  : "No matching verification requests."}
              </Typography>
              {!error && (
                <Typography sx={{ color: colors.muted, fontSize: 14 }}>
                  Try a different search or verification status.
                </Typography>
              )}
            </Stack>
          ) : (
            <>
              <TableContainer
                sx={{
                  display: "none",
                  "@container identity-page (min-width: 820px)": {
                    display: "block",
                  },
                }}
              >
                <Table
                  sx={{
                    width: "100%",
                    tableLayout: "fixed",
                    "& .MuiTableCell-root": {
                      px: 1.75,
                      py: 2,
                      verticalAlign: "middle",
                      borderColor: colors.border,
                      overflowWrap: "anywhere",
                      color: colors.text,
                      fontSize: 14,
                    },
                    "& .MuiTableCell-head": {
                      bgcolor: "#f3f7f8",
                      color: colors.label,
                      fontWeight: 700,
                      fontSize: 13,
                      py: 1.5,
                    },
                    "& .MuiTableRow-hover:hover": { bgcolor: "#f9fbfc" },
                    "& .MuiTableBody-root .MuiTableRow-root:last-of-type .MuiTableCell-root":
                      { borderBottom: 0 },
                  }}
                >
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ width: "29%" }}>Patient</TableCell>
                      <TableCell sx={{ width: "20%" }}>Document Type</TableCell>
                      <TableCell sx={{ width: "23%" }}>Timeline</TableCell>
                      <TableCell sx={{ width: "14%" }}>Status</TableCell>
                      <TableCell sx={{ width: "14%" }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredVerifications.map((verification) => (
                      <TableRow key={verification.id} hover>
                        <TableCell>
                          <PatientIdentity patient={getPatient(verification)} />
                        </TableCell>
                        <TableCell>
                          {documentLabels[verification.document_type]}
                        </TableCell>
                        <TableCell>
                          <RecordDates verification={verification} />
                        </TableCell>
                        <TableCell>
                          <VerificationBadge verification={verification} />
                        </TableCell>
                        <TableCell>
                          <ReviewAction
                            verification={verification}
                            onReview={handleReview}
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
                  "@container identity-page (min-width: 570px)": {
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  },
                  "@container identity-page (min-width: 820px)": {
                    display: "none",
                  },
                }}
              >
                {filteredVerifications.map((verification) => (
                  <Paper
                    key={verification.id}
                    variant="outlined"
                    sx={{ ...cardSx, p: 1.75, boxShadow: "none" }}
                  >
                    <Stack spacing={1.5} sx={{ height: "100%" }}>
                      <PatientIdentity patient={getPatient(verification)} />
                      <Box sx={{ alignSelf: "flex-start" }}>
                        <VerificationBadge verification={verification} />
                      </Box>
                      <Divider sx={{ borderColor: colors.border }} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: 12, color: colors.muted }}>
                          Document Type
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 14,
                            fontWeight: 600,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {documentLabels[verification.document_type]}
                        </Typography>
                      </Box>
                      <RecordDates verification={verification} />
                      <Box sx={{ flexGrow: 1 }} />
                      <ReviewAction
                        verification={verification}
                        onReview={handleReview}
                        mobile
                      />
                    </Stack>
                  </Paper>
                ))}
              </Box>
            </>
          )}
        </Paper>
      </Stack>

      <Dialog
        open={Boolean(selected)}
        onClose={closeReview}
        fullWidth
        maxWidth="lg"
        slotProps={{
          paper: {
            sx: {
              borderRadius: { xs: "14px", sm: "18px" },
              m: { xs: 1, sm: 3 },
              width: { xs: "calc(100% - 16px)", sm: "calc(100% - 48px)" },
              maxWidth: 1080,
              maxHeight: { xs: "calc(100% - 16px)", sm: "calc(100% - 48px)" },
              overflow: "hidden",
            },
          },
        }}
      >
        {selected && (
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              display: "flex",
              flexDirection: "column",
              minHeight: 0,
              overflow: "hidden",
            }}
          >
            <DialogTitle
              sx={{
                px: { xs: 2, sm: 3 },
                py: 2,
                background: "linear-gradient(115deg, #e3f1f3 0%, #f8fbfc 100%)",
                color: colors.text,
              }}
            >
              <Typography
                component="span"
                sx={{
                  display: "block",
                  color: colors.accent,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: ".08em",
                  mb: 0.5,
                }}
              >
                EMedicare / Identity Verification
              </Typography>
              <Typography
                component="span"
                sx={{
                  display: "block",
                  fontSize: { xs: 19, sm: 23 },
                  fontWeight: 750,
                  lineHeight: 1.3,
                }}
              >
                Review Identity Document
              </Typography>
            </DialogTitle>

            <DialogContent
              dividers
              sx={{
                p: { xs: 1.75, sm: 2.5 },
                bgcolor: "#f5f8f9",
                minHeight: 0,
                overflowY: "auto",
              }}
            >
              <Stack spacing={2}>
                {formError && <Alert severity="error">{formError}</Alert>}
                <Paper
                  variant="outlined"
                  sx={{ ...cardSx, p: { xs: 1.5, sm: 2 } }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 1.5,
                    }}
                  >
                    <PatientIdentity patient={getPatient(selected)} />
                    <VerificationBadge verification={selected} />
                  </Box>
                  <Typography
                    sx={{
                      mt: 1.5,
                      fontSize: 13,
                      color: colors.muted,
                      overflowWrap: "anywhere",
                    }}
                  >
                    Document:{" "}
                    <Box
                      component="span"
                      sx={{ color: colors.text, fontWeight: 600 }}
                    >
                      {documentLabels[selected.document_type]}
                    </Box>
                  </Typography>
                </Paper>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "minmax(0, 1fr)",
                      md: "minmax(0, 1.2fr) minmax(0, 1fr)",
                    },
                    gap: 2,
                    alignItems: "start",
                  }}
                >
                  <Paper
                    variant="outlined"
                    sx={{ ...cardSx, p: { xs: 1.5, sm: 2 } }}
                  >
                    <Stack spacing={1.5}>
                      <SectionHeading
                        title="Identity Document"
                        description="Inspect the protected document before making a decision."
                      />
                      <Box
                        sx={{
                          bgcolor: "#f0f4f6",
                          border: `1px solid ${colors.border}`,
                          borderRadius: "12px",
                          minHeight: 160,
                          display: "grid",
                          placeItems: "center",
                          p: 1,
                          minWidth: 0,
                        }}
                      >
                        {loadingImage ? (
                          <Box sx={{ p: 4, textAlign: "center" }}>
                            <CircularProgress sx={{ color: colors.accent }} />
                          </Box>
                        ) : imageError ? (
                          <Alert severity="error" sx={{ width: "100%" }}>
                            {imageError}
                          </Alert>
                        ) : (
                          imageUrl && (
                            <Box
                              component="img"
                              src={imageUrl}
                              alt="Identity document under review"
                              sx={{
                                display: "block",
                                width: "100%",
                                maxHeight: 500,
                                objectFit: "contain",
                                borderRadius: "8px",
                              }}
                            />
                          )
                        )}
                      </Box>
                    </Stack>
                  </Paper>

                  <Paper
                    variant="outlined"
                    sx={{ ...cardSx, p: { xs: 1.5, sm: 2 } }}
                  >
                    <Stack spacing={2}>
                      <SectionHeading
                        title="Verification Decision"
                        description="Record your decision and the required information."
                      />
                      <Field
                        select
                        label="Verification Decision"
                        value={decision}
                        onChange={(e) => setDecision(e.target.value)}
                        disabled={saving}
                        fullWidth
                      >
                        <MenuItem value="APPROVED">
                          Approve Verification
                        </MenuItem>

                        <MenuItem value="REJECTED">
                          Reject Verification
                        </MenuItem>
                      </Field>

                      {decision === "APPROVED" ? (
                        <>
                          <Field
                            label="Verified Document Number"
                            value={documentNumber}
                            onChange={(e) => setDocumentNumber(e.target.value)}
                            required
                            disabled={saving}
                            autoComplete="off"
                            helperText="Enter the document number exactly as shown on the identity document."
                            fullWidth
                            slotProps={{
                              htmlInput: {
                                maxLength: 40,
                              },
                            }}
                          />

                          <Alert severity="info">
                            Confirm that the document is legible and its
                            identity information matches the patient's account
                            before approving.
                          </Alert>
                        </>
                      ) : (
                        <Field
                          label="Rejection Reason"
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          required
                          multiline
                          minRows={4}
                          disabled={saving}
                          fullWidth
                          helperText={`${rejectionReason.length}/1000 characters`}
                          slotProps={{
                            htmlInput: {
                              maxLength: 1000,
                            },
                          }}
                        />
                      )}
                    </Stack>
                  </Paper>
                </Box>

                <Alert severity="info" sx={{ borderRadius: "12px" }}>
                  The patient will receive a notification. The document image
                  will be removed after the review.
                </Alert>
              </Stack>
            </DialogContent>

            <DialogActions
              sx={{
                p: { xs: 1.5, sm: 2 },
                gap: 1,
                flexWrap: "wrap",
                bgcolor: "#fff",
                "& > :not(style) ~ :not(style)": { ml: 0 },
              }}
            >
              <Button
                variant="outlined"
                sx={{ ...outlineButtonSx, minHeight: 44 }}
                onClick={closeReview}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color={decision === "APPROVED" ? "success" : "error"}
                sx={{
                  ...buttonBase,
                  minHeight: 44,
                  flex: { xs: "1 1 140px", sm: "0 1 auto" },
                  boxShadow:
                    decision === "APPROVED"
                      ? "0 6px 15px rgba(46,125,50,.20)"
                      : "0 6px 15px rgba(211,47,47,.20)",
                  "&.Mui-disabled": { boxShadow: "none" },
                }}
                disabled={
                  saving ||
                  loadingImage ||
                  (decision === "APPROVED" &&
                    (!imageUrl || !documentNumber.trim())) ||
                  (decision === "REJECTED" && rejectionReason.trim().length < 5)
                }
              >
                {saving
                  ? "Saving..."
                  : decision === "APPROVED"
                    ? "Approve Identity"
                    : "Reject Identity"}
              </Button>
            </DialogActions>
          </Box>
        )}
      </Dialog>
    </Box>
  );
}
