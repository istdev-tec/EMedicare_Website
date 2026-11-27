import express from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { resolveClinicScope } from "../middleware/clinicScope.middleware.js";
import { auditedWrite } from "../utils/audit.js";

const router = express.Router({
  mergeParams: true,
});

router.use(
  authenticate,
  authorize("CLINIC_ADMIN", "SUPER_ADMIN"),
  resolveClinicScope,
);

const idSchema = z.string().uuid();

const serviceSchema = z
  .object({
    name: z.string().trim().min(2).max(150),

    description: z.string().trim().max(2000),

    consultation_type: z.enum(["IN_PERSON", "ONLINE"]),

    duration_minutes: z.number().int().min(1).max(1440),

    price: z.number().min(0).max(99999999.99).multipleOf(0.01).nullable(),
  })
  .strict();

const updateServiceSchema = serviceSchema
  .partial()
  .extend({
    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "No update information provided.",
  );

const clinicSchema = z
  .object({
    name: z.string().trim().min(2).max(150),

    address: z.string().trim().min(3).max(500),

    city: z.string().trim().max(100),

    phone: z.string().trim().max(20),

    email: z.union([z.string().trim().email().max(255), z.literal("")]),
  })
  .strict();

// Check clinic status
async function isClinicActive(clinicId) {
  const clinic = await prisma.clinics.findUnique({
    where: { id: clinicId },
    select: { status: true },
  });

  return clinic?.status === "ACTIVE";
}

// Get services belonging to this clinic
router.get("/services", async (req, res) => {
  const services = await prisma.services.findMany({
    where: {
      clinic_id: req.managementClinicId,
    },

    orderBy: {
      name: "asc",
    },
  });

  return res.json({
    success: true,
    services,
  });
});

// Create service
router.post("/services", async (req, res) => {
  const data = serviceSchema.parse(req.body);

  const clinicId = req.managementClinicId;

  if (!(await isClinicActive(clinicId))) {
    return res.status(400).json({
      success: false,
      message: "Your clinic is inactive.",
    });
  }

  const service = await auditedWrite(
    req,

    (tx) =>
      tx.services.create({
        data: {
          ...data,
          description: data.description || null,
          clinic_id: clinicId,
          status: "ACTIVE",
        },
      }),

    (created) => ({
      clinicId,
      action: "SERVICE_CREATED",
      entityType: "SERVICE",
      entityId: created.id,
    }),
  );

  return res.status(201).json({
    success: true,
    message: "Service created successfully.",
    service,
  });
});

// Update service information
router.patch("/services/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const data = updateServiceSchema.parse(req.body);

  if (
    data.status === "ACTIVE" &&
    !(await isClinicActive(req.managementClinicId))
  ) {
    return res.status(400).json({
      success: false,
      message: "Your clinic is inactive.",
    });
  }

  const result = await auditedWrite(
    req,

    (tx) =>
      tx.services.updateMany({
        where: {
          id,
          clinic_id: req.managementClinicId,
        },

        data: {
          ...data,

          ...(data.description !== undefined
            ? {
                description: data.description || null,
              }
            : {}),
        },
      }),

    () => ({
      clinicId: req.managementClinicId,

      action: data.status ? "SERVICE_STATUS_UPDATED" : "SERVICE_UPDATED",

      entityType: "SERVICE",
      entityId: id,

      details: {
        changed_fields: Object.keys(data),

        ...(data.status ? { new_status: data.status } : {}),
      },
    }),
  );

  if (result.count === 0) {
    return res.status(404).json({
      success: false,
      message: "Service not found.",
    });
  }

  return res.json({
    success: true,
    message: "Service updated successfully.",
  });
});

// Get assigned clinic
router.get("/clinic", async (req, res) => {
  const clinic = await prisma.clinics.findUnique({
    where: {
      id: req.managementClinicId,
    },
  });

  if (!clinic) {
    return res.status(404).json({
      success: false,
      message: "Clinic not found.",
    });
  }

  return res.json({
    success: true,
    clinic,
  });
});

router.patch("/clinic", async (req, res) => {
  const data = clinicSchema.parse(req.body);

  const clinic = await auditedWrite(
    req,

    (tx) =>
      tx.clinics.update({
        where: {
          id: req.managementClinicId,
        },

        data: {
          name: data.name,
          address: data.address,
          city: data.city || null,
          phone: data.phone || null,
          email: data.email || null,
        },
      }),

    (updated) => ({
      clinicId: updated.id,
      action: "CLINIC_INFORMATION_UPDATED",
      entityType: "CLINIC",
      entityId: updated.id,

      details: {
        changed_fields: Object.keys(data),
      },
    }),
  );

  return res.json({
    success: true,
    message: "Clinic information updated successfully.",
    clinic,
  });
});

router.use((error, req, res, next) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      success: false,
      message: error.issues[0].message,
    });
  }

  if (error.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Record not found.",
    });
  }

  console.error("Clinic management error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to complete the requested operation.",
  });
});

export default router;
