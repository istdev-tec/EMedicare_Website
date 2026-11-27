import express from "express";
import bcrypt from "bcrypt";
import { randomInt } from "node:crypto";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { auditedWrite } from "../utils/audit.js";
import { sendOTP } from "../utils/email.js";

const router = express.Router();

router.use(authenticate, authorize("SUPER_ADMIN"));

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

const createAdminSchema = z
  .object({
    full_name: z.string().trim().min(2).max(150),

    email: z.string().trim().email().max(255),

    phone: z.string().trim().max(20).optional(),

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

    clinic_id: z.string().uuid(),
  })
  .strict();

const updateUserSchema = z
  .object({
    full_name: z.string().trim().min(2).max(150).optional(),

    phone: z.string().trim().max(20).optional(),

    clinic_id: z.string().uuid().optional(),

    account_status: z.enum(["ACTIVE", "SUSPENDED", "DEACTIVATED"]).optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "No update information provided.",
  );

const idSchema = z.string().uuid();

// Get all system users
router.get("/", async (req, res) => {
  try {
    const users = await prisma.users.findMany({
      select: userSelect,
      orderBy: {
        created_at: "desc",
      },
    });

    return res.json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users.",
    });
  }
});

// Register clinic administrator
router.post("/clinic-admin", async (req, res) => {
  try {
    const validation = createAdminSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.issues[0].message,
      });
    }

    const { full_name, phone, password, clinic_id } = validation.data;

    const email = validation.data.email.toLowerCase();

    // Check clinic
    const clinic = await prisma.clinics.findUnique({
      where: {
        id: clinic_id,
      },
    });

    if (!clinic || clinic.status !== "ACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Please select an active clinic.",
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

    // Hash password and generate OTP
    const passwordHash = await bcrypt.hash(password, 10);

    const otp = randomInt(100000, 1000000).toString();

    const otpHash = await bcrypt.hash(otp, 10);

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const user = await auditedWrite(
      req,

      (tx) =>
        tx.users.create({
          data: {
            full_name,
            email,
            phone: phone || null,
            password_hash: passwordHash,
            role: "CLINIC_ADMIN",
            clinic_id,
            email_verified: false,
            account_status: "ACTIVE",

            email_verifications: {
              create: {
                otp_hash: otpHash,
                expires_at: expiresAt,
              },
            },
          },

          select: userSelect,
        }),

      (created) => ({
        clinicId: created.clinic_id,
        action: "CLINIC_ADMIN_REGISTERED",
        entityType: "USER",
        entityId: created.id,

        details: {
          role: "CLINIC_ADMIN",
        },
      }),
    );

    // Send verification email
    let message = "Clinic administrator registered successfully.";

    try {
      await sendOTP(email, otp);

      message += " Verification email sent.";
    } catch (error) {
      console.error("OTP email failed:", error.message);

      message +=
        " Email delivery failed. The administrator can request a new OTP.";
    }

    return res.status(201).json({
      success: true,
      message,
      user,
    });
  } catch (error) {
    if (error.code === "P2002" || error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    console.error("Create administrator error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register administrator.",
    });
  }
});

// Update user details or account status
router.patch("/:id", async (req, res) => {
  try {
    const idValidation = idSchema.safeParse(req.params.id);

    const validation = updateUserSchema.safeParse(req.body);

    if (!idValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.issues[0].message,
      });
    }

    const user = await prisma.users.findUnique({
      where: {
        id: idValidation.data,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "SUPER_ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Super administrator accounts cannot be modified here.",
      });
    }

    const data = validation.data;

    const editingDetails =
      data.full_name !== undefined ||
      data.phone !== undefined ||
      data.clinic_id !== undefined;

    if (editingDetails && user.role !== "CLINIC_ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only clinic administrator details can be edited here.",
      });
    }

    if (data.clinic_id && data.clinic_id !== user.clinic_id) {
      const clinic = await prisma.clinics.findUnique({
        where: {
          id: data.clinic_id,
        },
      });

      if (!clinic || clinic.status !== "ACTIVE") {
        return res.status(400).json({
          success: false,
          message: "Please select an active clinic.",
        });
      }
    }

    const updatedUser = await auditedWrite(
      req,

      (tx) =>
        tx.users.update({
          where: {
            id: user.id,
          },

          data: {
            ...data,

            ...(data.phone !== undefined ? { phone: data.phone || null } : {}),

            updated_at: new Date(),
          },

          select: userSelect,
        }),

      (updated) => ({
        clinicId: updated.clinic_id,

        action: data.account_status ? "USER_STATUS_UPDATED" : "USER_UPDATED",

        entityType: "USER",
        entityId: updated.id,

        details: {
          role: updated.role,
          changed_fields: Object.keys(data),
          new_status: updated.account_status,
          new_clinic_id: updated.clinic_id,
        },
      }),
    );

    return res.json({
      success: true,
      message: "User updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update user.",
    });
  }
});

export default router;
