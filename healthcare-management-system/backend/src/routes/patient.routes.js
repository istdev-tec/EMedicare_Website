import express from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { createAuditLog } from "../utils/audit.js";

const router = express.Router();

router.use(authenticate, authorize("PATIENT"));

const profileSelect = {
  id: true,
  full_name: true,
  email: true,
  phone: true,
  appointment_preferences: true,
  email_verified: true,
  account_status: true,
  created_at: true,
};

const profileSchema = z
  .object({
    full_name: z.string().trim().min(2).max(150),

    phone: z.string().trim().max(20),

    appointment_preferences: z.enum(["BOTH", "IN_PERSON", "ONLINE"]),
  })
  .strict();

// GET PATIENT PROFILE
router.get("/profile", async (req, res) => {
  const profile = await prisma.users.findUnique({
    where: {
      id: req.user.id,
    },
    select: profileSelect,
  });

  if (!profile) {
    return res.status(404).json({
      success: false,
      message: "Patient profile not found.",
    });
  }

  return res.json({
    success: true,
    profile,
  });
});

// UPDATE PATIENT PROFILE
router.patch("/profile", async (req, res) => {
  const data = profileSchema.parse(req.body);

  const profile = await prisma.$transaction(async (tx) => {
    const updated = await tx.users.update({
      where: {
        id: req.user.id,
      },

      data: {
        full_name: data.full_name,
        phone: data.phone || null,
        appointment_preferences: data.appointment_preferences,

        updated_at: new Date(),
      },

      select: profileSelect,
    });

    await createAuditLog(
      {
        actorId: req.user.id,
        action: "PROFILE_UPDATED",
        entityType: "USER",
        entityId: req.user.id,
      },
      tx,
    );

    return updated;
  });

  return res.json({
    success: true,
    message: "Profile updated successfully.",
    profile,
  });
});

// PATIENT DASHBOARD
router.get("/dashboard", async (req, res) => {
  const patientId = req.user.id;
  const now = new Date();

  const upcomingConditions = {
    patient_id: patientId,

    status: {
      in: ["PENDING", "CONFIRMED"],
    },

    doctor_schedules: {
      start_time: {
        gt: now,
      },
    },
  };

  const [
    upcomingCount,
    completedCount,
    cancelledCount,
    unreadCount,
    upcomingAppointments,
    recentNotifications,
    profile,
  ] = await Promise.all([
    prisma.appointments.count({
      where: upcomingConditions,
    }),

    prisma.appointments.count({
      where: {
        patient_id: patientId,
        status: "COMPLETED",
      },
    }),

    prisma.appointments.count({
      where: {
        patient_id: patientId,
        status: "CANCELLED",
      },
    }),

    prisma.notifications.count({
      where: {
        user_id: patientId,
        is_read: false,
      },
    }),

    prisma.appointments.findMany({
      where: upcomingConditions,

      select: {
        id: true,
        status: true,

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
                clinics: {
                  select: {
                    name: true,
                  },
                },

                doctors: {
                  select: {
                    users: {
                      select: {
                        full_name: true,
                      },
                    },

                    specializations: {
                      select: {
                        name: true,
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
          start_time: "asc",
        },
      },

      take: 5,
    }),

    prisma.notifications.findMany({
      where: {
        user_id: patientId,
      },

      select: {
        id: true,
        title: true,
        message: true,
        is_read: true,
        created_at: true,
      },

      orderBy: {
        created_at: "desc",
      },

      take: 5,
    }),

    // Patient preferences
    prisma.users.findUnique({
      where: {
        id: patientId,
      },

      select: {
        appointment_preferences: true,
      },
    }),
  ]);

  return res.json({
    success: true,

    statistics: {
      upcoming: upcomingCount,
      completed: completedCount,
      cancelled: cancelledCount,
      unread_notifications: unreadCount,
    },

    upcomingAppointments,
    recentNotifications,

    appointment_preferences: profile?.appointment_preferences || "BOTH",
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
      message: "Patient profile not found.",
    });
  }

  console.error("Patient management error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to complete patient operation.",
  });
});

export default router;
