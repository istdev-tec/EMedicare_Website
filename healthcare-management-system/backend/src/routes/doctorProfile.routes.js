import express from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { fail, availableSlotConditions } from "../utils/appointment.js";
import { createAuditLog } from "../utils/audit.js";

const router = express.Router();

router.use(authenticate, authorize("DOCTOR"));

const profileSchema = z
  .object({
    full_name: z.string().trim().min(2).max(150),

    phone: z.string().trim().max(20),

    qualifications: z.string().trim().max(2000),

    experience_years: z.number().int().min(0).max(80).nullable(),

    bio: z.string().trim().max(3000),
  })
  .strict();

const profileSelect = {
  id: true,
  qualifications: true,
  experience_years: true,
  medical_license: true,
  bio: true,

  specializations: {
    select: {
      id: true,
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
      created_at: true,
    },
  },

  doctor_clinics: {
    select: {
      id: true,
      status: true,

      clinics: {
        select: {
          id: true,
          name: true,
          address: true,
          city: true,
          phone: true,
          status: true,
        },
      },
    },
  },
};

function getTodayRange() {
  const offset = 330 * 60000;

  const localDate = new Date(Date.now() + offset).toISOString().slice(0, 10);

  const start = new Date(`${localDate}T00:00:00+05:30`);

  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  return { start, end };
}

const appointmentSelect = {
  id: true,
  status: true,

  users: {
    select: {
      full_name: true,
    },
  },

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
              city: true,
            },
          },
        },
      },
    },
  },
};

// GET DOCTOR PROFILE
router.get("/profile", async (req, res) => {
  const profile = await prisma.doctors.findUnique({
    where: {
      user_id: req.user.id,
    },

    select: profileSelect,
  });

  if (!profile) {
    fail(404, "Doctor profile not found.");
  }

  return res.json({
    success: true,
    profile,
  });
});

// UPDATE DOCTOR PROFILE
router.patch("/profile", async (req, res) => {
  const data = profileSchema.parse(req.body);

  const profile = await prisma.$transaction(
    async (tx) => {
      const doctor = await tx.doctors.findUnique({
        where: {
          user_id: req.user.id,
        },

        select: {
          id: true,
        },
      });

      if (!doctor) {
        fail(404, "Doctor profile not found.");
      }

      await tx.users.update({
        where: {
          id: req.user.id,
        },

        data: {
          full_name: data.full_name,
          phone: data.phone || null,
          updated_at: new Date(),
        },
      });

      const updated = await tx.doctors.update({
        where: {
          id: doctor.id,
        },

        data: {
          qualifications: data.qualifications || null,
          experience_years: data.experience_years,
          bio: data.bio || null,
        },

        select: profileSelect,
      });

      await createAuditLog(
        {
          actorId: req.user.id,
          action: "DOCTOR_PROFILE_UPDATED",
          entityType: "DOCTOR",
          entityId: doctor.id,
        },
        tx,
      );

      return updated;
    },
    {
      isolationLevel: "Serializable",
    },
  );

  return res.json({
    success: true,
    message: "Doctor profile updated successfully.",
    profile,
  });
});

// DOCTOR DASHBOARD
router.get("/dashboard", async (req, res) => {
  const doctor = await prisma.doctors.findUnique({
    where: {
      user_id: req.user.id,
    },

    select: {
      id: true,

      specializations: {
        select: {
          name: true,
        },
      },

      doctor_clinics: {
        select: {
          id: true,
          status: true,

          clinics: {
            select: {
              id: true,
              name: true,
              city: true,
              status: true,
            },
          },
        },
      },
    },
  });

  if (!doctor) {
    fail(404, "Doctor profile not found.");
  }

  const now = new Date();

  const { start, end } = getTodayRange();

  const doctorScope = {
    doctor_clinics: {
      doctor_id: doctor.id,
    },
  };

  const appointmentScope = {
    doctor_schedules: doctorScope,
  };

  const todayScope = {
    doctor_schedules: {
      ...doctorScope,

      start_time: {
        gte: start,
        lt: end,
      },
    },
  };

  const upcomingScope = {
    status: {
      in: ["PENDING", "CONFIRMED"],
    },

    doctor_schedules: {
      ...doctorScope,

      start_time: {
        gt: now,
      },
    },
  };

  const [
    todayCount,
    confirmedToday,
    upcomingCount,
    completedCount,
    availableSlots,
    todayAppointments,
    upcomingAppointments,
  ] = await Promise.all([
    prisma.appointments.count({
      where: {
        ...todayScope,

        status: {
          not: "CANCELLED",
        },
      },
    }),

    prisma.appointments.count({
      where: {
        ...todayScope,
        status: "CONFIRMED",
      },
    }),

    prisma.appointments.count({
      where: upcomingScope,
    }),

    prisma.appointments.count({
      where: {
        ...appointmentScope,
        status: "COMPLETED",
      },
    }),

    prisma.doctor_schedules.count({
      where: {
        AND: [doctorScope, availableSlotConditions()],
      },
    }),

    prisma.appointments.findMany({
      where: {
        ...todayScope,

        status: {
          not: "CANCELLED",
        },
      },

      select: appointmentSelect,

      orderBy: {
        doctor_schedules: {
          start_time: "asc",
        },
      },

      take: 10,
    }),

    prisma.appointments.findMany({
      where: upcomingScope,

      select: appointmentSelect,

      orderBy: {
        doctor_schedules: {
          start_time: "asc",
        },
      },

      take: 5,
    }),
  ]);

  const activeClinics = doctor.doctor_clinics.filter(
    (assignment) =>
      assignment.status === "ACTIVE" && assignment.clinics.status === "ACTIVE",
  ).length;

  return res.json({
    success: true,

    specialization: doctor.specializations.name,

    clinics: doctor.doctor_clinics,

    statistics: {
      today_appointments: todayCount,
      today_confirmed: confirmedToday,
      upcoming_appointments: upcomingCount,
      completed_appointments: completedCount,
      available_slots: availableSlots,
      active_clinics: activeClinics,
    },

    todayAppointments,
    upcomingAppointments,
  });
});

router.use((error, req, res, next) => {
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

  if (error.code === "P2034") {
    return res.status(409).json({
      success: false,
      message: "Profile was modified concurrently. Please try again.",
    });
  }

  console.error("Doctor profile error:", error.code || error.name);

  return res.status(500).json({
    success: false,
    message: "Unable to complete doctor operation.",
  });
});

export default router;
