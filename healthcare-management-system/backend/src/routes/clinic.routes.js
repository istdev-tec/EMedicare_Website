import express from "express";
import { z } from "zod";
import { auditedWrite } from "../utils/audit.js";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("SUPER_ADMIN"));

// Validation
const clinicSchema = z
  .object({
    name: z.string().trim().min(2).max(150),

    address: z.string().trim().min(3).max(500),

    city: z
      .string()
      .trim()
      .max(100)
      .transform((value) => value || null)
      .optional(),

    phone: z
      .string()
      .trim()
      .max(20)
      .transform((value) => value || null)
      .optional(),

    email: z
      .union([z.string().trim().email().max(255), z.literal("")])
      .transform((value) => value || null)
      .optional(),
  })
  .strict();

const updateClinicSchema = clinicSchema
  .partial()
  .extend({
    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "No update information provided.",
  );

const idSchema = z.string().uuid();

// Get all clinics
router.get("/", async (req, res) => {
  try {
    const clinics = await prisma.clinics.findMany({
      orderBy: {
        name: "asc",
      },
    });

    return res.json({
      success: true,
      clinics,
    });
  } catch (error) {
    console.error("Get clinics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve clinics.",
    });
  }
});

// Create clinic
router.post("/", async (req, res) => {
  try {
    const validation = clinicSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.issues[0].message,
      });
    }

    const clinic = await auditedWrite(
      req,

      (tx) =>
        tx.clinics.create({
          data: {
            ...validation.data,
            status: "ACTIVE",
          },
        }),

      (created) => ({
        clinicId: created.id,
        action: "CLINIC_CREATED",
        entityType: "CLINIC",
        entityId: created.id,
      }),
    );

    return res.status(201).json({
      success: true,
      message: "Clinic registered successfully.",
      clinic,
    });
  } catch (error) {
    console.error("Create clinic error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register clinic.",
    });
  }
});

// Update clinic information
router.patch("/:id", async (req, res) => {
  try {
    const idValidation = idSchema.safeParse(req.params.id);
    const validation = updateClinicSchema.safeParse(req.body);

    if (!idValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid clinic ID.",
      });
    }

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.issues[0].message,
      });
    }

    const clinic = await auditedWrite(
      req,

      (tx) =>
        tx.clinics.update({
          where: {
            id: idValidation.data,
          },

          data: validation.data,
        }),

      (updated) => ({
        clinicId: updated.id,

        action: validation.data.status
          ? "CLINIC_STATUS_UPDATED"
          : "CLINIC_UPDATED",

        entityType: "CLINIC",
        entityId: updated.id,

        details: {
          changed_fields: Object.keys(validation.data),
          new_status: updated.status,
        },
      }),
    );

    return res.json({
      success: true,
      message: "Clinic updated successfully.",
      clinic,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Clinic not found.",
      });
    }

    console.error("Update clinic error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update clinic.",
    });
  }
});

export default router;
