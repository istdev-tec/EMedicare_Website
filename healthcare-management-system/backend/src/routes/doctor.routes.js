import express from "express";
import bcrypt from "bcrypt";
import { randomInt } from "node:crypto";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { sendOTP } from "../utils/email.js";
import { resolveClinicScope } from "../middleware/clinicScope.middleware.js";
import { createAuditLog, auditedWrite } from "../utils/audit.js";

const router = express.Router({
  mergeParams: true,
});

router.use(
  authenticate,
  authorize("CLINIC_ADMIN", "SUPER_ADMIN"),
  resolveClinicScope,
);

const idSchema = z.string().uuid();

const profileSchema = z
  .object({
    full_name: z.string().trim().min(2).max(150),
    phone: z.string().trim().max(20),
    specialization_id: z.string().uuid(),
    medical_license: z.string().trim().max(100),
    qualifications: z.string().trim().max(1000),
    experience_years: z.number().int().min(0).max(80),
    bio: z.string().trim().max(2000),
  })
  .strict();

const createDoctorSchema = profileSchema.extend({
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

const assignDoctorSchema = z
  .object({
    email: z.string().trim().email().max(255),
  })
  .strict();

const statusSchema = z
  .object({
    status: z.enum(["ACTIVE", "INACTIVE"]),
  })
  .strict();

async function isClinicActive(clinicId) {
  const clinic = await prisma.clinics.findUnique({
    where: { id: clinicId },
    select: { status: true },
  });

  return clinic?.status === "ACTIVE";
}

function getProfileData(data) {
  return {
    specialization_id: data.specialization_id,
    medical_license: data.medical_license || null,
    qualifications: data.qualifications || null,
    experience_years: data.experience_years,
    bio: data.bio || null,
  };
}

router.get("/", async (req, res) => {
  const assignments = await prisma.doctor_clinics.findMany({
    where: {
      clinic_id: req.managementClinicId,
    },

    select: {
      id: true,
      status: true,

      doctors: {
        select: {
          id: true,
          specialization_id: true,
          medical_license: true,
          qualifications: true,
          experience_years: true,
          bio: true,

          specializations: {
            select: {
              name: true,
            },
          },

          users: {
            select: {
              id: true,
              full_name: true,
              email: true,
              phone: true,
              email_verified: true,
              account_status: true,
            },
          },

          _count: {
            select: {
              doctor_clinics: true,
            },
          },
        },
      },
    },

    orderBy: {
      doctors: {
        users: {
          full_name: "asc",
        },
      },
    },
  });

  const specializations = await prisma.specializations.findMany({
    orderBy: {
      name: "asc",
    },
  });

  return res.json({
    success: true,
    assignments,
    specializations,
  });
});

// Register a new doctor
router.post("/", async (req, res) => {
  const data = createDoctorSchema.parse(req.body);

  const clinicId = req.managementClinicId;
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
      message:
        "Email already registered. Use Assign Existing Doctor if applicable.",
    });
  }

  const specialization = await prisma.specializations.findUnique({
    where: {
      id: data.specialization_id,
    },
  });

  if (!specialization) {
    return res.status(400).json({
      success: false,
      message: "Invalid specialization.",
    });
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  const otp = randomInt(100000, 1000000).toString();
  const otpHash = await bcrypt.hash(otp, 10);

  // Create account, professional profile and clinic assignment
  await prisma.$transaction(async (tx) => {
    const user = await tx.users.create({
      data: {
        full_name: data.full_name,
        email,
        phone: data.phone || null,
        password_hash: passwordHash,
        role: "DOCTOR",
        email_verified: false,
        account_status: "ACTIVE",

        email_verifications: {
          create: {
            otp_hash: otpHash,
            expires_at: new Date(Date.now() + 10 * 60 * 1000),
          },
        },
      },
    });

    const doctor = await tx.doctors.create({
      data: {
        user_id: user.id,
        ...getProfileData(data),
      },
    });

    await tx.doctor_clinics.create({
      data: {
        doctor_id: doctor.id,
        clinic_id: clinicId,
        status: "ACTIVE",
      },
    });

    await createAuditLog(
      {
        actorId: req.user.id,
        clinicId,
        action: "DOCTOR_REGISTERED",
        entityType: "DOCTOR",
        entityId: doctor.id,

        details: {
          user_id: user.id,
        },
      },
      tx,
    );
  });

  let message = "Doctor registered successfully.";

  try {
    await sendOTP(email, otp);
    message += " Verification email sent.";
  } catch (error) {
    console.error("Doctor OTP email failed:", error.message);
    message += " Email delivery failed. Doctor can request a new OTP.";
  }

  return res.status(201).json({
    success: true,
    message,
  });
});

// Assign an existing doctor to this clinic
router.post("/assign", async (req, res) => {
  const data = assignDoctorSchema.parse(req.body);

  const clinicId = req.managementClinicId;

  if (!(await isClinicActive(clinicId))) {
    return res.status(400).json({
      success: false,
      message: "Your clinic is inactive.",
    });
  }

  const doctor = await prisma.doctors.findFirst({
    where: {
      users: {
        email: {
          equals: data.email.toLowerCase(),
          mode: "insensitive",
        },
        role: "DOCTOR",
        account_status: "ACTIVE",
        email_verified: true,
      },
    },

    select: {
      id: true,
    },
  });

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: "No active, verified doctor found with this email.",
    });
  }

  const existingAssignment = await prisma.doctor_clinics.findFirst({
    where: {
      doctor_id: doctor.id,
      clinic_id: clinicId,
    },
  });

  if (existingAssignment) {
    return res.status(409).json({
      success: false,
      message: "Doctor already assigned to this clinic.",
    });
  }

  await auditedWrite(
    req,

    (tx) =>
      tx.doctor_clinics.create({
        data: {
          doctor_id: doctor.id,
          clinic_id: clinicId,
          status: "ACTIVE",
        },
      }),

    (assignment) => ({
      clinicId,
      action: "DOCTOR_ASSIGNED",
      entityType: "DOCTOR_CLINIC",
      entityId: assignment.id,

      details: {
        doctor_id: doctor.id,
      },
    }),
  );

  return res.status(201).json({
    success: true,
    message: "Doctor assigned successfully.",
  });
});

// Update doctor profile
router.patch("/:id/profile", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const data = profileSchema.parse(req.body);

  const assignment = await prisma.doctor_clinics.findFirst({
    where: {
      id,
      clinic_id: req.managementClinicId,
    },

    include: {
      doctors: {
        include: {
          _count: {
            select: {
              doctor_clinics: true,
            },
          },
        },
      },
    },
  });

  if (!assignment) {
    return res.status(404).json({
      success: false,
      message: "Doctor assignment not found.",
    });
  }

  // Clinic administrators cannot modify shared doctor profiles.
  // But super administrators can manage profiles across the network.
  if (
    req.user.role !== "SUPER_ADMIN" &&
    assignment.doctors._count.doctor_clinics > 1
  ) {
    return res.status(403).json({
      success: false,
      message:
        "Shared doctor profiles must be managed by the super administrator.",
    });
  }

  const specialization = await prisma.specializations.findUnique({
    where: {
      id: data.specialization_id,
    },
  });

  if (!specialization) {
    return res.status(400).json({
      success: false,
      message: "Invalid specialization.",
    });
  }

  await prisma.$transaction(async (tx) => {
    await tx.users.update({
      where: {
        id: assignment.doctors.user_id,
      },
      data: {
        full_name: data.full_name,
        phone: data.phone || null,
        updated_at: new Date(),
      },
    });

    await createAuditLog(
      {
        actorId: req.user.id,
        clinicId: req.managementClinicId,
        action: "DOCTOR_PROFILE_UPDATED",
        entityType: "DOCTOR",
        entityId: assignment.doctor_id,

        details: {
          changed_fields: Object.keys(data),
        },
      },
      tx,
    );
  });

  return res.json({
    success: true,
    message: "Doctor profile updated successfully.",
  });
});

// Activate or deactivate doctor assignment
router.patch("/:id/status", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const { status } = statusSchema.parse(req.body);

  if (status === "ACTIVE" && !(await isClinicActive(req.managementClinicId))) {
    return res.status(400).json({
      success: false,
      message: "Your clinic is inactive.",
    });
  }

  const result = await auditedWrite(
    req,

    (tx) =>
      tx.doctor_clinics.updateMany({
        where: {
          id,
          clinic_id: req.managementClinicId,
        },

        data: {
          status,
        },
      }),

    () => ({
      clinicId: req.managementClinicId,
      action: "DOCTOR_ASSIGNMENT_STATUS_UPDATED",
      entityType: "DOCTOR_CLINIC",
      entityId: id,

      details: {
        new_status: status,
      },
    }),
  );

  if (result.count === 0) {
    return res.status(404).json({
      success: false,
      message: "Doctor assignment not found.",
    });
  }

  return res.json({
    success: true,
    message: "Doctor assignment status updated.",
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
      message: "Email, medical license or doctor assignment already exists.",
    });
  }

  console.error("Doctor management error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to complete doctor management operation.",
  });
});

export default router;
