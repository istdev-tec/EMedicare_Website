import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import "dotenv/config";
import prisma from "./config/prisma.js";
import authRoutes from "./routes/auth.routes.js";
import clinicRoutes from "./routes/clinic.routes.js";
import userRoutes from "./routes/user.routes.js";
import doctorRoutes from "./routes/doctor.routes.js";
import receptionistRoutes from "./routes/receptionist.routes.js";
import clinicManagementRoutes from "./routes/clinicManagement.routes.js";
import scheduleRoutes from "./routes/schedule.routes.js";
import directoryRoutes from "./routes/directory.routes.js";
import appointmentRoutes from "./routes/appointment.routes.js";
import patientRoutes from "./routes/patient.routes.js";
import clinicPatientsRoutes from "./routes/clinicPatients.routes.js";
import clinicAppointmentsRoutes from "./routes/clinicAppointments.routes.js";
import clinicOverviewRoutes from "./routes/clinicOverview.routes.js";
import doctorAppointmentsRoutes from "./routes/doctorAppointments.routes.js";
import doctorProfileRoutes from "./routes/doctorProfile.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import { startAppointmentReminders } from "./jobs/appointmentReminders.js";
import supportRoutes from "./routes/support.routes.js";
import identityRoutes from "./routes/identity.routes.js";
import superAdminOverviewRoutes from "./routes/superAdminOverview.routes.js";
import reportRoutes from "./routes/report.routes.js";
import auditRoutes from "./routes/audit.routes.js";

const app = express();

const PORT = process.env.PORT || 5000;

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.use((req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];
  const origin = req.get("Origin");

  if (
    !safeMethods.includes(req.method) &&
    origin &&
    origin !== process.env.FRONTEND_URL
  ) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
  }

  next();
});

app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      success: true,
      message: "Backend and database connected",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/clinic-admin/doctors", doctorRoutes);
app.use("/api/super-admin/clinics", clinicRoutes);
app.use("/api/super-admin/users", userRoutes);
app.use("/api/clinic-admin/receptionists", receptionistRoutes);
app.use("/api/clinic-admin", clinicManagementRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/patient/directory", directoryRoutes);
app.use("/api/patient/appointments", appointmentRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/clinic-patients", clinicPatientsRoutes);
app.use("/api/clinic-appointments", clinicAppointmentsRoutes);
app.use("/api/clinic-overview", clinicOverviewRoutes);
app.use("/api/doctor/appointments", doctorAppointmentsRoutes);
app.use("/api/doctor", doctorProfileRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/identity", identityRoutes);
app.use("/api/super-admin/overview", superAdminOverviewRoutes);
app.use("/api/super-admin/clinic-management/:clinicId/doctors", doctorRoutes);
app.use(
  "/api/super-admin/clinic-management/:clinicId/schedules",
  scheduleRoutes,
);
app.use("/api/super-admin/clinic-management/:clinicId", clinicManagementRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/super-admin/audit-logs", auditRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);

  startAppointmentReminders();
});
