import { useCallback, useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import RefreshIcon from "@mui/icons-material/Refresh";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LockOutlined from "@mui/icons-material/LockOutlined";

import api from "../../api/axios";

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

const fieldSx = {
  minWidth: 0,
  "& .MuiOutlinedInput-root": {
    bgcolor: colors.fieldBg,
    color: colors.text,
    borderRadius: "10px",
    fontSize: 15,
    transition: "box-shadow .15s ease, background-color .15s ease",
    "& fieldset": { borderColor: "#c3ccd3" },
    "&:hover fieldset": { borderColor: "#8fa1ad" },
    "&.Mui-focused": {
      bgcolor: "#fff",
      boxShadow: "0 0 0 4px rgba(35, 122, 138, 0.14)",
    },
    "&.Mui-focused fieldset": { borderColor: colors.accent, borderWidth: 1 },
    "&.Mui-focused .MuiInputAdornment-root": { color: colors.accent },
    "&.Mui-disabled": { bgcolor: "#f0f3f5" },
    "&.Mui-disabled fieldset": { borderColor: colors.border },
  },
  "& .MuiOutlinedInput-input": { py: "14px" },
  "& .MuiInputAdornment-root": { color: colors.muted },
  "& .MuiFormHelperText-root": { mx: 0, color: colors.muted },
  "& .MuiInputBase-input.Mui-disabled": { WebkitTextFillColor: colors.label },
};

const outlineButtonSx = {
  minHeight: 44,
  px: 2.5,
  borderRadius: "10px",
  color: colors.accent,
  borderColor: "#c3ccd3",
  fontWeight: 600,
  textTransform: "none",
  transition:
    "background-color .18s ease, border-color .18s ease, box-shadow .18s ease",
  "&:hover": { bgcolor: colors.tint, borderColor: colors.accent },
};

const primaryButtonSx = {
  ...outlineButtonSx,
  bgcolor: colors.accent,
  color: "#fff",
  boxShadow: "0 8px 18px rgba(35, 122, 138, 0.28)",
  "&:hover": {
    bgcolor: colors.accentDark,
    boxShadow: "0 10px 22px rgba(35, 122, 138, 0.34)",
  },
  "&.Mui-disabled": { boxShadow: "none" },
};

function FieldLabel({ htmlFor, children }) {
  return (
    <Typography
      component="label"
      htmlFor={htmlFor}
      sx={{
        display: "block",
        mb: 0.75,
        fontSize: 13,
        fontWeight: 600,
        color: colors.label,
      }}
    >
      {children}
    </Typography>
  );
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center">
      <Box
        aria-hidden="true"
        sx={{
          width: 44,
          height: 44,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          borderRadius: "12px",
          bgcolor: colors.tint,
          color: colors.accent,
        }}
      >
        <Icon fontSize="small" />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          component="h2"
          sx={{
            fontSize: 18,
            fontWeight: 700,
            lineHeight: 1.35,
            color: colors.text,
          }}
        >
          {title}
        </Typography>
        <Typography sx={{ mt: 0.4, fontSize: 13, color: colors.muted }}>
          {description}
        </Typography>
      </Box>
    </Stack>
  );
}

const documentLabels = {
  NIC: "National Identity Card",
  PASSPORT: "Passport",
  DRIVING_LICENSE: "Driving License",
};

const statusLabels = {
  NOT_SUBMITTED: "Not Submitted",
  PENDING: "Pending Review",
  APPROVED: "Verified",
  REJECTED: "Rejected",
};

const statusColors = {
  NOT_SUBMITTED: "default",
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "error",
};

const alertSx = {
  borderRadius: "10px",
  "& .MuiAlert-message": {
    minWidth: 0,
    overflowWrap: "anywhere",
    fontSize: 13,
    lineHeight: 1.6,
  },
};

const infoAlertSx = {
  ...alertSx,
  bgcolor: "#edf6f7",
  color: colors.accentDark,
  "& .MuiAlert-icon": { color: colors.accent },
};

const statusTints = {
  NOT_SUBMITTED: { bgcolor: "#edf1f3", color: "#526471" },
  PENDING: { bgcolor: "#fff0d8", color: "#925b0b" },
  APPROVED: { bgcolor: "#e4f3ea", color: "#28764d" },
  REJECTED: { bgcolor: "#fce9e8", color: "#ad3935" },
};

function StatusChip({ status }) {
  return (
    <Chip
      size="small"
      label={statusLabels[status] || status}
      color={statusColors[status] || "default"}
      sx={{
        flexShrink: 0,
        maxWidth: "100%",
        fontWeight: 600,
        px: 0.5,
        ...statusTints[status],
      }}
    />
  );
}

function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
}

export default function IdentityVerification() {
  const [verifications, setVerifications] = useState([]);

  const [currentStatus, setCurrentStatus] = useState("NOT_SUBMITTED");

  const [documentType, setDocumentType] = useState("NIC");

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve verification information
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/identity/me");

      setVerifications(response.data.verifications);
      setCurrentStatus(response.data.currentStatus);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to retrieve verification information.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);

    setPreview(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  // Validate selected image
  function handleFileChange(e) {
    const selected = e.target.files?.[0];

    setError("");
    setSuccess("");
    setFile(null);

    if (!selected) return;

    if (!["image/jpeg", "image/png"].includes(selected.type)) {
      setError("Only JPEG and PNG images are supported.");
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setError("The selected image exceeds 5 MB.");
      return;
    }

    setFile(selected);
  }

  // Submit document
  async function handleSubmit(e) {
    e.preventDefault();

    if (!file) {
      setError("Please select an identity document.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      formData.append("document_type", documentType);

      formData.append("document", file);

      const response = await api.post("/identity/submit", formData);

      setSuccess(response.data.message);
      setFile(null);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit identity document.",
      );
    } finally {
      setSaving(false);
    }
  }

  const canSubmit = ["NOT_SUBMITTED", "REJECTED"].includes(currentStatus);

  if (loading) {
    return (
      <Box sx={{ p: 5, textAlign: "center" }}>
        <CircularProgress sx={{ color: colors.accent }} />
      </Box>
    );
  }

  return (
    <Stack spacing={3} sx={{ minWidth: 0, color: colors.text }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ flex: "1 1 250px", minWidth: 0 }}>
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
              fontSize: { xs: 25, sm: 30 },
              fontWeight: 700,
              letterSpacing: "-0.025em",
              lineHeight: 1.2,
            }}
          >
            Identity Verification
          </Typography>
          <Typography sx={{ color: colors.muted, fontSize: 14, mt: 0.75 }}>
            Verify your identity using an official identification document.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={loadData}
          disabled={saving}
          sx={{
            ...outlineButtonSx,
            minHeight: 40,
            flexShrink: 0,
            alignSelf: "center",
          }}
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={alertSx}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={alertSx}>
          {success}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ ...panelSx, p: 0, overflow: "hidden" }}>
        <Box
          aria-hidden="true"
          sx={{
            height: 5,
            background: "linear-gradient(90deg, #1b6372, #237a8a, #85bdc5)",
          }}
        />
        <Stack spacing={2} sx={{ p: { xs: 2, sm: 3 } }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <SectionHeading
              icon={VerifiedUserIcon}
              title="Verification Status"
              description="Track the current status of your identity verification."
            />
            <StatusChip status={currentStatus} />
          </Box>

          {currentStatus === "NOT_SUBMITTED" && (
            <Alert severity="info" sx={infoAlertSx}>
              You have not submitted an identity verification request.
            </Alert>
          )}
          {currentStatus === "PENDING" && (
            <Alert severity="warning" sx={alertSx}>
              Your identity document is awaiting review. You will receive a
              notification when a decision has been made.
            </Alert>
          )}
          {currentStatus === "APPROVED" && (
            <Alert severity="success" sx={alertSx}>
              Your identity has been successfully verified. No further action is
              required.
            </Alert>
          )}
          {currentStatus === "REJECTED" && (
            <Alert severity="error" sx={alertSx}>
              Your previous verification request was rejected. You may submit
              another document.
              <Typography
                component="div"
                variant="body2"
                sx={{ mt: 0.75, overflowWrap: "anywhere" }}
              >
                <strong>Reason:</strong>{" "}
                {verifications[0]?.rejection_reason || "Not specified"}
              </Typography>
            </Alert>
          )}
        </Stack>
      </Paper>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: canSubmit
            ? "repeat(auto-fit, minmax(min(100%, 390px), 1fr))"
            : "minmax(0, 1fr)",
          gap: 2.5,
          alignItems: "start",
        }}
      >
        {canSubmit && (
          <Paper variant="outlined" sx={panelSx}>
            <Stack
              component="form"
              spacing={2.5}
              onSubmit={handleSubmit}
              sx={{ minWidth: 0 }}
            >
              <SectionHeading
                icon={PersonOutlined}
                title={
                  currentStatus === "REJECTED"
                    ? "Resubmit Identity Document"
                    : "Submit Identity Document"
                }
                description="Choose a document type and upload a clear image."
              />
              <Divider sx={{ borderColor: colors.border }} />

              <Box>
                <FieldLabel htmlFor="identity-document-type">
                  Document Type
                </FieldLabel>
                <TextField
                  id="identity-document-type"
                  select
                  slotProps={{
                    select: { inputProps: { "aria-label": "Document Type" } },
                  }}
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  disabled={saving}
                  fullWidth
                  sx={fieldSx}
                >
                  {Object.entries(documentLabels).map(([value, label]) => (
                    <MenuItem key={value} value={value}>
                      {label}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>

              <Stack
                spacing={1.5}
                alignItems="center"
                sx={{
                  border: `1.5px dashed ${file ? colors.accent : "#a9c7cd"}`,
                  borderRadius: "14px",
                  p: { xs: 2, sm: 3 },
                  textAlign: "center",
                  bgcolor: colors.fieldBg,
                  transition:
                    "border-color .18s ease, background-color .18s ease",
                  "&:focus-within": {
                    borderColor: colors.accent,
                    bgcolor: "#f1f8f9",
                  },
                }}
              >
                <Box
                  aria-hidden="true"
                  sx={{
                    width: 56,
                    height: 56,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "16px",
                    bgcolor: colors.tint,
                    color: colors.accent,
                  }}
                >
                  <Box
                    component="svg"
                    viewBox="0 0 24 24"
                    sx={{ width: 28, height: 28 }}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 16V4m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
                  </Box>
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: 15 }}>
                    Upload Identity Document
                  </Typography>
                  <Typography
                    sx={{ fontSize: 13, color: colors.muted, mt: 0.5 }}
                  >
                    JPEG or PNG — Maximum 5 MB
                  </Typography>
                </Box>
                <Button
                  component="label"
                  role={undefined}
                  tabIndex={-1}
                  variant="outlined"
                  disabled={saving}
                  sx={{
                    ...outlineButtonSx,
                    position: "relative",
                    "&:focus-within": {
                      outline: `2px solid ${colors.accent}`,
                      outlineOffset: 3,
                    },
                  }}
                >
                  {file ? "Change Image" : "Select Image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handleFileChange}
                    disabled={saving}
                    style={{
                      position: "absolute",
                      width: 1,
                      height: 1,
                      padding: 0,
                      margin: -1,
                      overflow: "hidden",
                      clip: "rect(0, 0, 0, 0)",
                      whiteSpace: "nowrap",
                      border: 0,
                    }}
                  />
                </Button>
                {file && (
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: colors.accentDark,
                      overflowWrap: "anywhere",
                      maxWidth: "100%",
                    }}
                  >
                    {file.name}
                  </Typography>
                )}
              </Stack>

              {file && preview && (
                <Box
                  sx={{
                    border: `1px solid ${colors.border}`,
                    borderRadius: "12px",
                    overflow: "hidden",
                    minWidth: 0,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 1,
                      px: 1.5,
                      py: 1,
                    }}
                  >
                    <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                      Document Preview
                    </Typography>
                    <Button
                      type="button"
                      color="error"
                      onClick={() => setFile(null)}
                      disabled={saving}
                      sx={{
                        borderRadius: "8px",
                        fontSize: 13,
                        fontWeight: 600,
                        textTransform: "none",
                      }}
                    >
                      Remove Image
                    </Button>
                  </Box>
                  <Box
                    component="img"
                    src={preview}
                    alt="Selected identity document"
                    sx={{
                      display: "block",
                      width: "100%",
                      maxHeight: 350,
                      objectFit: "contain",
                      bgcolor: "#f0f4f6",
                    }}
                  />
                </Box>
              )}

              <Box
                sx={{
                  bgcolor: colors.fieldBg,
                  border: `1px solid ${colors.border}`,
                  borderRadius: "12px",
                  p: 2,
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="flex-start">
                  <LockOutlined
                    sx={{
                      color: colors.accent,
                      fontSize: 21,
                      flexShrink: 0,
                      mt: 0.15,
                    }}
                  />
                  <Stack spacing={1} sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                      Document guidelines &amp; privacy
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 13,
                        color: colors.label,
                        lineHeight: 1.65,
                      }}
                    >
                      Ensure that your name, photograph and document number are
                      clearly visible. Your document will be reviewed by an
                      authorized administrator.
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 13,
                        color: colors.label,
                        lineHeight: 1.65,
                      }}
                    >
                      The uploaded image is scheduled for deletion after
                      verification review.
                    </Typography>
                  </Stack>
                </Stack>
              </Box>

              <Button
                type="submit"
                variant="contained"
                disableElevation
                disabled={saving || !file}
                fullWidth
                sx={{ ...primaryButtonSx, minHeight: 48 }}
              >
                {saving ? "Submitting Document..." : "Submit for Verification"}
              </Button>
            </Stack>
          </Paper>
        )}

        <Paper variant="outlined" sx={panelSx}>
          <Stack spacing={2}>
            <SectionHeading
              icon={CalendarMonthIcon}
              title="Verification History"
              description="Review your previous identity verification requests."
            />
            <Divider sx={{ borderColor: colors.border }} />

            {verifications.length === 0 && (
              <Stack
                alignItems="center"
                spacing={1.25}
                sx={{
                  p: { xs: 2.5, sm: 4 },
                  textAlign: "center",
                  bgcolor: colors.fieldBg,
                  border: `1px dashed ${colors.border}`,
                  borderRadius: "12px",
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "12px",
                    bgcolor: colors.tint,
                    color: colors.accent,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <CalendarMonthIcon />
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: 15 }}>
                  No verification requests found.
                </Typography>
                <Typography sx={{ color: colors.muted, fontSize: 13 }}>
                  Your submitted documents and review status will appear here.
                </Typography>
              </Stack>
            )}

            {verifications.map((verification) => (
              <Paper
                key={verification.id}
                variant="outlined"
                sx={{
                  p: 2,
                  minWidth: 0,
                  borderColor: colors.border,
                  borderRadius: "12px",
                  bgcolor: colors.fieldBg,
                }}
              >
                <Stack spacing={1.5}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 1.5,
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1.25}
                      alignItems="center"
                      sx={{ flex: "1 1 150px", minWidth: 0 }}
                    >
                      <Box
                        aria-hidden="true"
                        sx={{
                          width: 36,
                          height: 36,
                          flexShrink: 0,
                          borderRadius: "10px",
                          display: "grid",
                          placeItems: "center",
                          bgcolor: colors.tint,
                          color: colors.accent,
                        }}
                      >
                        <PersonOutlined fontSize="small" />
                      </Box>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: 700,
                          minWidth: 0,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {documentLabels[verification.document_type]}
                      </Typography>
                    </Stack>
                    <StatusChip status={verification.status} />
                  </Box>
                  <Divider sx={{ borderColor: colors.border }} />
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(min(100%, 145px), 1fr))",
                      gap: 1.5,
                    }}
                  >
                    <Box>
                      <Typography
                        sx={{ fontSize: 12, color: colors.muted, mb: 0.4 }}
                      >
                        Submitted
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: colors.label,
                        }}
                      >
                        {formatDate(verification.created_at)}
                      </Typography>
                    </Box>
                    {verification.reviewed_at && (
                      <Box>
                        <Typography
                          sx={{ fontSize: 12, color: colors.muted, mb: 0.4 }}
                        >
                          Reviewed
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: colors.label,
                          }}
                        >
                          {formatDate(verification.reviewed_at)}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                  {verification.rejection_reason && (
                    <Alert severity="error" sx={alertSx}>
                      {verification.rejection_reason}
                    </Alert>
                  )}
                </Stack>
              </Paper>
            ))}
          </Stack>
        </Paper>
      </Box>
    </Stack>
  );
}
