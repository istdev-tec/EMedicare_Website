import express from "express";
import multer from "multer";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { fail, notify } from "../utils/appointment.js";
import { createAuditLog } from "../utils/audit.js";
import {
  storeIdentityDocument,
  readIdentityDocument,
  deleteIdentityDocument,
} from "../utils/identityStorage.js";

const router = express.Router();

router.use(authenticate, authorize("PATIENT", "SUPER_ADMIN"));

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 1,
    fieldSize: 100,
    parts: 2,
  },

  fileFilter: (req, file, callback) => {
    if (!["image/jpeg", "image/png"].includes(file.mimetype)) {
      const error = new Error("Only JPEG and PNG images are supported.");

      error.statusCode = 400;

      return callback(error);
    }

    callback(null, true);
  },
});

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user.id,

  message: {
    success: false,
    message: "Too many uploads. Please try again later.",
  },
});

const idSchema = z.string().uuid();

const submissionSchema = z
  .object({
    document_type: z.enum(["NIC", "PASSPORT", "DRIVING_LICENSE"]),
  })
  .strict();

const reviewSchema = z.discriminatedUnion("status", [
  z
    .object({
      status: z.literal("APPROVED"),

      verified_document_number: z
        .string()
        .trim()
        .min(3)
        .max(40)
        .regex(/^[A-Za-z0-9\s-]+$/, "Invalid document number."),
    })
    .strict(),

  z
    .object({
      status: z.literal("REJECTED"),

      rejection_reason: z.string().trim().min(5).max(1000),
    })
    .strict(),
]);

const patientSelect = {
  id: true,
  document_type: true,
  status: true,
  rejection_reason: true,
  created_at: true,
  reviewed_at: true,
};

const adminSelect = {
  ...patientSelect,

  users_identity_verifications_patient_idTousers: {
    select: {
      full_name: true,
      email: true,
    },
  },
};

// GET PATIENT VERIFICATION HISTORY
router.get(
  "/me",
  authorize("PATIENT"),

  async (req, res) => {
    const verifications = await prisma.identity_verifications.findMany({
      where: {
        patient_id: req.user.id,
      },

      select: patientSelect,

      orderBy: {
        created_at: "desc",
      },
    });

    const currentStatus = verifications.some(
      (item) => item.status === "APPROVED",
    )
      ? "APPROVED"
      : verifications.some((item) => item.status === "PENDING")
        ? "PENDING"
        : verifications[0]?.status || "NOT_SUBMITTED";

    return res.json({
      success: true,
      currentStatus,
      verifications,
    });
  },
);

// SUBMIT IDENTITY DOCUMENT
router.post(
  "/submit",
  authorize("PATIENT"),
  uploadLimiter,
  upload.single("document"),

  async (req, res) => {
    const data = submissionSchema.parse(req.body);

    if (!req.file) {
      fail(400, "Please select an identity document.");
    }

    const existing = await prisma.identity_verifications.findFirst({
      where: {
        patient_id: req.user.id,

        status: {
          in: ["PENDING", "APPROVED"],
        },
      },

      select: {
        status: true,
      },
    });

    if (existing) {
      fail(
        409,
        existing.status === "APPROVED"
          ? "Your identity has already been verified."
          : "You already have a pending verification request.",
      );
    }

    const storageKey = await storeIdentityDocument(req.file.buffer);

    let verification;

    try {
      verification = await prisma.$transaction(
        async (tx) => {
          const existingRequest = await tx.identity_verifications.findFirst({
            where: {
              patient_id: req.user.id,

              status: {
                in: ["PENDING", "APPROVED"],
              },
            },
          });

          if (existingRequest) {
            fail(409, "An approved or pending verification already exists.");
          }

          const created = await tx.identity_verifications.create({
            data: {
              patient_id: req.user.id,
              document_type: data.document_type,
              document_storage_key: storageKey,
              status: "PENDING",
            },

            select: patientSelect,
          });

          await createAuditLog(
            {
              actorId: req.user.id,
              action: "IDENTITY_VERIFICATION_SUBMITTED",
              entityType: "IDENTITY_VERIFICATION",
              entityId: created.id,
            },
            tx,
          );

          return created;
        },

        {
          isolationLevel: "Serializable",
        },
      );
    } catch (error) {
      if (
        error.statusCode ||
        error.code === "P2002" ||
        error.code === "P2034"
      ) {
        await deleteIdentityDocument(storageKey);
      }

      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Identity document submitted successfully.",
      verification,
    });
  },
);

// ADMIN: GET VERIFICATION REQUESTS
router.get(
  "/admin",
  authorize("SUPER_ADMIN"),

  async (req, res) => {
    const verifications = await prisma.identity_verifications.findMany({
      select: adminSelect,

      orderBy: {
        created_at: "desc",
      },
    });

    return res.json({
      success: true,
      verifications,
    });
  },
);

router.get(
  "/admin/:id/document",
  authorize("SUPER_ADMIN"),

  async (req, res) => {
    const id = idSchema.parse(req.params.id);

    const verification = await prisma.identity_verifications.findFirst({
      where: {
        id,
        status: "PENDING",
      },

      select: {
        id: true,
        document_storage_key: true,
      },
    });

    if (!verification) {
      fail(404, "Pending identity document not found.");
    }

    let image;

    try {
      image = await readIdentityDocument(verification.document_storage_key);
    } catch (error) {
      if (error.code === "ENOENT") {
        fail(404, "The document file is unavailable.");
      }

      throw error;
    }

    await createAuditLog({
      actorId: req.user.id,
      action: "IDENTITY_DOCUMENT_VIEWED",
      entityType: "IDENTITY_VERIFICATION",
      entityId: verification.id,
    });

    return res.type("image/jpeg").send(image);
  },
);

// ADMIN APPROVE OR REJECT
router.patch(
  "/admin/:id/review",
  authorize("SUPER_ADMIN"),

  async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const data = reviewSchema.parse(req.body);

    const result = await prisma.$transaction(
      async (tx) => {
        const verification = await tx.identity_verifications.findUnique({
          where: { id },
        });

        if (!verification) {
          fail(404, "Verification request not found.");
        }

        if (verification.status !== "PENDING") {
          fail(400, "Only pending verification requests can be reviewed.");
        }

        let documentNumber = null;

        if (data.status === "APPROVED") {
          documentNumber = data.verified_document_number
            .replace(/[^A-Za-z0-9]/g, "")
            .toUpperCase();

          if (documentNumber.length < 3) {
            fail(400, "Invalid document number.");
          }

          const existingApproval = await tx.identity_verifications.findFirst({
            where: {
              patient_id: verification.patient_id,
              status: "APPROVED",
            },

            select: {
              id: true,
            },
          });

          if (existingApproval) {
            fail(409, "This patient already has an approved identity.");
          }

          const duplicates = await tx.$queryRaw`
            SELECT id
            FROM identity_verifications
            WHERE status = 'APPROVED'
              AND document_type = ${verification.document_type}
              AND UPPER(
                REGEXP_REPLACE(
                  verified_document_number,
                  '[^A-Za-z0-9]',
                  '',
                  'g'
                )
              ) = ${documentNumber}
            LIMIT 1
          `;

          if (duplicates.length > 0) {
            fail(
              409,
              "This document is already associated with an approved identity.",
            );
          }
        }

        const updated = await tx.identity_verifications.update({
          where: {
            id: verification.id,
          },

          data: {
            status: data.status,

            verified_document_number: documentNumber,

            rejection_reason:
              data.status === "REJECTED" ? data.rejection_reason : null,

            reviewed_by: req.user.id,
            reviewed_at: new Date(),
          },

          select: patientSelect,
        });

        await notify(
          tx,
          verification.patient_id,

          data.status === "APPROVED"
            ? "Identity Verification Approved"
            : "Identity Verification Rejected",

          data.status === "APPROVED"
            ? "Your identity verification has been approved."
            : "Your identity verification was rejected. Visit Identity Verification to view the reason and resubmit your document.",
        );

        await createAuditLog(
          {
            actorId: req.user.id,
            action: `IDENTITY_VERIFICATION_${data.status}`,
            entityType: "IDENTITY_VERIFICATION",
            entityId: verification.id,

            details: {
              previous_status: "PENDING",
              new_status: data.status,
            },
          },
          tx,
        );

        return {
          verification: updated,
          storageKey: verification.document_storage_key,
        };
      },

      {
        isolationLevel: "Serializable",
      },
    );

    // Remove the identity image after successful review.
    await deleteIdentityDocument(result.storageKey);

    return res.json({
      success: true,

      message:
        data.status === "APPROVED"
          ? "Identity verification approved successfully."
          : "Identity verification rejected successfully.",

      verification: result.verification,
    });
  },
);

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,

      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Identity documents must not exceed 5 MB."
          : "Invalid document upload.",
    });
  }

  if (error instanceof z.ZodError) {
    return res.status(400).json({
      success: false,
      message: error.issues[0].message,
    });
  }

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === "P2002" || error.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "A duplicate identity or verification request already exists.",
    });
  }

  if (error.code === "P2034") {
    return res.status(409).json({
      success: false,
      message: "A concurrent update occurred. Please refresh and try again.",
    });
  }

  console.error("Identity verification error:", error.code || error.name);

  return res.status(500).json({
    success: false,
    message: "Unable to complete identity verification operation.",
  });
});

export default router;
