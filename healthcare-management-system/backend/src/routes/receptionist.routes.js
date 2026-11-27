import express from "express";
import bcrypt from "bcrypt";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { auditedWrite } from "../utils/audit.js";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { sendOTP } from "../utils/email.js";

const router = express.Router();

router.use(authenticate, authorize("CLINIC_ADMIN"));

const userSelect = {
  id: true,
  full_name: true,
  email: true,
  phone: true,
  role: true,
  clinic_id: true,
  email_verified: true,
  account_status: true,
  created_at: true,
};

const profileSchema = z
  .object({
    full_name: z.string().trim().min(2).max(150),
    phone: z.string().trim().max(20),
  })
  .strict();

const createSchema = profileSchema.extend({
  email: z.string().trim().email().max(255),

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
});

const statusSchema = z
  .object({
    account_status: z.enum(["ACTIVE", "DEACTIVATED"]),
  })
  .strict();

const idSchema = z.string().uuid();

async function isClinicActive(clinicId) {
  const clinic = await prisma.clinics.findUnique({
    where: { id: clinicId },
    select: { status: true },
  });

  return clinic?.status === "ACTIVE";
}

router.get("/", async (req, res) => {
  const receptionists = await prisma.users.findMany({
    where: {
      role: "RECEPTIONIST",
      clinic_id: req.user.clinic_id,
    },

    select: userSelect,

    orderBy: {
      full_name: "asc",
    },
  });

  return res.json({
    success: true,
    receptionists,
  });
});

// Register receptionist
router.post("/", async (req, res) => {
  const data = createSchema.parse(req.body);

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

  const receptionist = await auditedWrite(
    req,

    (tx) =>
      tx.users.create({
        data: {
          full_name: data.full_name,
          email,
          phone: data.phone || null,
          password_hash: passwordHash,

          role: "RECEPTIONIST",
          clinic_id: clinicId,
          email_verified: false,
          account_status: "ACTIVE",

          email_verifications: {
            create: {
              otp_hash: otpHash,
              expires_at: new Date(Date.now() + 10 * 60 * 1000),
            },
          },
        },

        select: userSelect,
      }),

    (created) => ({
      clinicId,
      action: "RECEPTIONIST_REGISTERED",
      entityType: "USER",
      entityId: created.id,
    }),
  );

  let message = "Receptionist registered successfully.";

  try {
    await sendOTP(email, otp);
    message += " Verification email sent.";
  } catch (error) {
    console.error("Receptionist OTP email failed:", error.message);

    message += " Email delivery failed. Receptionist can request a new OTP.";
  }

  return res.status(201).json({
    success: true,
    message,
    receptionist,
  });
});

// Update receptionist details
router.patch("/:id/profile", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const data = profileSchema.parse(req.body);

  const result = await auditedWrite(
    req,

    (tx) =>
      tx.users.updateMany({
        where: {
          id,
          role: "RECEPTIONIST",
          clinic_id: req.user.clinic_id,
        },

        data: {
          full_name: data.full_name,
          phone: data.phone || null,
          updated_at: new Date(),
        },
      }),

    () => ({
      clinicId: req.user.clinic_id,
      action: "RECEPTIONIST_PROFILE_UPDATED",
      entityType: "USER",
      entityId: id,

      details: {
        changed_fields: Object.keys(data),
      },
    }),
  );

  if (result.count === 0) {
    return res.status(404).json({
      success: false,
      message: "Receptionist not found.",
    });
  }

  return res.json({
    success: true,
    message: "Receptionist details updated successfully.",
  });
});

// Activate or deactivate receptionist
router.patch("/:id/status", async (req, res) => {
  const id = idSchema.parse(req.params.id);

  const { account_status } = statusSchema.parse(req.body);

  if (
    account_status === "ACTIVE" &&
    !(await isClinicActive(req.user.clinic_id))
  ) {
    return res.status(400).json({
      success: false,
      message: "Your clinic is inactive.",
    });
  }

  const result = await auditedWrite(
    req,

    (tx) =>
      tx.users.updateMany({
        where: {
          id,
          role: "RECEPTIONIST",
          clinic_id: req.user.clinic_id,

          account_status: {
            not: "SUSPENDED",
          },
        },

        data: {
          account_status,
          updated_at: new Date(),
        },
      }),

    () => ({
      clinicId: req.user.clinic_id,
      action: "RECEPTIONIST_STATUS_UPDATED",
      entityType: "USER",
      entityId: id,

      details: {
        new_status: account_status,
      },
    }),
  );

  if (result.count === 0) {
    return res.status(403).json({
      success: false,
      message: "Receptionist unavailable or suspended by system administrator.",
    });
  }

  return res.json({
    success: true,
    message: "Receptionist status updated successfully.",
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

  console.error("Receptionist management error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to complete receptionist management operation.",
  });
});

export default router;
