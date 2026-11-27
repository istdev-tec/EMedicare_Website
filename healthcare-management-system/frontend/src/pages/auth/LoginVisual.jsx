import { Box, Typography } from "@mui/material";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import healthcareIllustration from "./assets/healthcare-illustration.svg";
import heartbeat from "./assets/heartbeat.svg";
import { colors } from "./loginStyles";

export function MobileHeartbeat() {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 1.5,
        mb: 2.5,
        pb: 1.5,
        borderBottom: "1px solid #e3f1f3",
        "@media (min-width: 800px)": { display: "none" },
      }}
    >
      <Typography
        sx={{
          fontSize: 12.5,
          fontWeight: 600,
          color: colors.accentDark,
          lineHeight: 1.4,
        }}
      >
        Healthcare, made simpler.
      </Typography>
      <Box
        component="img"
        src={heartbeat}
        alt=""
        aria-hidden="true"
        sx={{
          width: "34%",
          maxWidth: 120,
          minWidth: 64,
          height: 32,
          flexShrink: 0,
          display: "block",
        }}
      />
    </Box>
  );
}

export default function LoginVisual() {
  return (
    <Box
      component="aside"
      aria-label="About EMedicare"
      sx={{
        display: "none",
        "@media (min-width: 800px)": { display: "flex" },
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        isolation: "isolate",
        overflow: "hidden",
        minWidth: 0,
        p: { xs: 3, md: 5, lg: 7 },
        borderRadius: 0,
        boxSizing: "border-box",
        color: "#fff",
        background:
          "radial-gradient(ellipse at 85% 15%, #4096a4 0%, transparent 55%), linear-gradient(145deg, #237a8a, #164e60)",
        "& .visual-grid": {
          position: "absolute",
          inset: 0,
          zIndex: -1,
          opacity: 0.2,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.14) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          maskImage:
            "linear-gradient(transparent, #000 35%, #000 75%, transparent)",
        },
      }}
    >
      <Box className="visual-grid" aria-hidden="true" />
      <Box
        sx={{
          width: "100%",
          maxWidth: 540,
          mx: "auto",
          display: "flex",
          flexDirection: "column",
          gap: { md: 4, lg: 5 },
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.17em",
              color: "#bce7eb",
            }}
          >
            DIGITAL HEALTHCARE
          </Typography>
          <Typography
            component="h2"
            sx={{
              mt: 1.5,
              fontSize: { xs: 28, md: 32, lg: 38 },
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: "-0.035em",
              maxWidth: 380,
            }}
          >
            Healthcare, made simpler.
          </Typography>
          <Typography
            sx={{
              mt: 1.5,
              fontSize: 15,
              lineHeight: 1.65,
              color: "#d5edf0",
              maxWidth: 370,
            }}
          >
            Connect with your clinic and manage your appointments, all in one
            place.
          </Typography>
        </Box>

        <Box
          aria-hidden="true"
          sx={{ width: "100%", display: "flex", justifyContent: "center" }}
        >
          <Box
            component="img"
            src={healthcareIllustration}
            alt=""
            sx={{
              display: "block",
              width: "100%",
              maxWidth: 500,
              height: "auto",
            }}
          />
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            pt: 2.25,
            borderTop: "1px solid rgba(255,255,255,.2)",
          }}
        >
          <LocalHospitalIcon sx={{ color: "#bce7eb", fontSize: 21 }} />
          <Typography sx={{ color: "#d5edf0", fontSize: 13 }}>
            Appointments. Clinics. Connected care.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
