import express from "express";
import bcrypt from "bcrypt";
import { randomInt } from "node:crypto";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { sendOTP } from "../utils/email.js";
import { createAuditLog } from "../utils/audit.js";

const router = express.Router();

router.use(authenticate, authorize("RECEPTIONIST", "CLINIC_ADMIN"));

const patientSelect = {
  id: true,
  full_name: true,
  email: true,
  phone: true,
  email_verified: true,
  account_status: true,
  created_at: true,
};

const registerSchema = z
  .object({
    full_name: z.string().trim().min(2).max(150),

    email: z.string().trim().email().max(255),

    phone: z.string().trim().max(20),

    password: z
      .string()
      .min(8)
      .max(72)
      .regex(/[A-Za-z]/, "Password must contain a letter.")
      .regex(/[0-9]/, "Password must contain a number.")
      .refine(
        (value) => Buffer.byteLength(value, "utf8") <= 72,
        "Password is too long.",
      ),
  })
  .strict();

const lookupSchema = z
  .object({
    email: z.string().trim().email().max(255),
  })
  .strict();

const idSchema = z.string().uuid();

const lookupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user.id,
  message: {
    success: false,
    message: "Too many patient searches. Please try again later.",
  },
});

// Check clinic status
async function isClinicActive(clinicId) {
  const clinic = await prisma.clinics.findUnique({
    where: { id: clinicId },
    select: { status: true },
  });

  return clinic?.status === "ACTIVE";
}

// GET CLINIC PATIENTS
router.get("/", async (req, res) => {
  const clinicId = req.user.clinic_id;

  const [appointments, registrations] = await Promise.all([
    prisma.appointments.findMany({
      where: {
        doctor_schedules: {
          clinic_id: clinicId,
        },
      },

      select: {
        patient_id: true,
      },

      distinct: ["patient_id"],
    }),

    prisma.audit_logs.findMany({
      where: {
        clinic_id: clinicId,
        action: "PATIENT_REGISTERED_BY_STAFF",
        entity_type: "USER",
        entity_id: {
          not: null,
        },
      },

      select: {
        entity_id: true,
      },
    }),
  ]);

  const patientIds = [
    ...new Set([
      ...appointments.map((item) => item.patient_id),
      ...registrations.map((item) => item.entity_id),
    ]),
  ];

  const patients = await prisma.users.findMany({
    where: {
      id: {
        in: patientIds,
      },
      role: "PATIENT",
    },

    select: patientSelect,

    orderBy: {
      full_name: "asc",
    },
  });

  return res.json({
    success: true,
    patients,
  });
});

// REGISTER PATIENT
router.post("/", authorize("RECEPTIONIST"), async (req, res) => {
  const data = registerSchema.parse(req.body);

  const clinicId = req.user.clinic_id;
  const email = data.email.toLowerCase();

  if (!(await isClinicActive(clinicId))) {
    return res.status(400).json({
      success: false,
      message: "Your clinic is inactive.",
    });
  }

  const existingUser = await prisma.users.findFirst({
    where: {
      email: {
        equals: email,
        mode: "insensitive",
      },
    },
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists.",
    });
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  const otp = randomInt(100000, 1000000).toString();
  const otpHash = await bcrypt.hash(otp, 10);

  const patient = await prisma.$transaction(async (tx) => {
    const created = await tx.users.create({
      data: {
        full_name: data.full_name,
        email,
        phone: data.phone || null,

        password_hash: passwordHash,

        role: "PATIENT",
        account_status: "ACTIVE",
        email_verified: false,

        appointment_preferences: "BOTH",

        email_verifications: {
          create: {
            otp_hash: otpHash,
            expires_at: new Date(Date.now() + 10 * 60 * 1000),
          },
        },
      },

      select: patientSelect,
    });

    await createAuditLog(
      {
        actorId: req.user.id,
        clinicId,
        action: "PATIENT_REGISTERED_BY_STAFF",
        entityType: "USER",
        entityId: created.id,
      },
      tx,
    );

    return created;
  });

  let message = "Patient registered successfully.";

  try {
    await sendOTP(email, otp);
    message += " Verification email sent.";
  } catch (error) {
    console.error("Patient OTP email failed:", error.message);

    message += " Email delivery failed. Patient can request a new OTP.";
  }

  return res.status(201).json({
    success: true,
    message,
    patient,
  });
});

router.post("/lookup", lookupLimiter, async (req, res) => {
  const data = lookupSchema.parse(req.body);

  if (!(await isClinicActive(req.user.clinic_id))) {
    return res.status(400).json({
      success: false,
      message: "Your clinic is inactive.",
    });
  }

  const patient = await prisma.users.findFirst({
    where: {
      role: "PATIENT",

      email: {
        equals: data.email.toLowerCase(),
        mode: "insensitive",
      },

      account_status: "ACTIVE",
      email_verified: true,
    },

    select: {
      id: true,
      full_name: true,
      email: true,
    },
  });

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: "No active, verified patient found with this email.",
    });
  }

  return res.json({
    success: true,
    patient,
  });
});

// PATIENT APPOINTMENT HISTORY
router.get("/:id/appointments", async (req, res) => {
  const patientId = idSchema.parse(req.params.id);
  const clinicId = req.user.clinic_id;

  const [existingAppointment, registration] = await Promise.all([
    prisma.appointments.findFirst({
      where: {
        patient_id: patientId,

        doctor_schedules: {
          clinic_id: clinicId,
        },
      },

      select: {
        id: true,
      },
    }),

    prisma.audit_logs.findFirst({
      where: {
        clinic_id: clinicId,
        action: "PATIENT_REGISTERED_BY_STAFF",
        entity_type: "USER",
        entity_id: patientId,
      },

      select: {
        id: true,
      },
    }),
  ]);

  if (!existingAppointment && !registration) {
    return res.status(404).json({
      success: false,
      message: "Patient not found at your clinic.",
    });
  }

  const appointments = await prisma.appointments.findMany({
    where: {
      patient_id: patientId,

      doctor_schedules: {
        clinic_id: clinicId,
      },
    },

    select: {
      id: true,
      status: true,
      booked_at: true,

      doctor_schedules: {
        select: {
          start_time: true,
          end_time: true,

          services: {
            select: {
              name: true,
              consultation_type: true,
            },
          },

          doctor_clinics: {
            select: {
              doctors: {
                select: {
                  users: {
                    select: {
                      full_name: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    orderBy: {
      doctor_schedules: {
        start_time: "desc",
      },
    },
  });

  return res.json({
    success: true,
    appointments,
  });
});

router.use((error, req, res, next) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      success: false,
      message: error.issues[0].message,
    });
  }

  if (error.code === "P2002" || error.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists.",
    });
  }

  console.error("Clinic patient management error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to complete patient management operation.",
  });
});

export default router;
