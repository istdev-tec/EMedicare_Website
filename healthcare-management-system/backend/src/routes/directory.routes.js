import express from "express";

import prisma from "../config/prisma.js";

import { authenticate, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("PATIENT"));

const activeAssignment = {
  status: "ACTIVE",

  clinics: {
    status: "ACTIVE",
  },

  doctors: {
    users: {
      account_status: "ACTIVE",
      email_verified: true,
    },
  },
};

// Appointment slot availability
function availableSlotConditions() {
  return {
    status: "AVAILABLE",

    start_time: {
      gt: new Date(),
    },

    services: {
      status: "ACTIVE",
    },

    appointments: {
      none: {
        status: {
          in: ["PENDING", "CONFIRMED", "COMPLETED", "NO_SHOW"],
        },
      },
    },
  };
}

router.get("/", async (req, res) => {
  const [assignments, services, clinics, specializations] = await Promise.all([
    prisma.doctor_clinics.findMany({
      where: activeAssignment,

      select: {
        id: true,
        clinic_id: true,

        clinics: {
          select: {
            id: true,
            name: true,
            address: true,
            city: true,
          },
        },

        doctors: {
          select: {
            id: true,
            specialization_id: true,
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
                full_name: true,
              },
            },
          },
        },

        doctor_schedules: {
          where: availableSlotConditions(),

          select: {
            id: true,
            service_id: true,
            start_time: true,
            end_time: true,

            services: {
              select: {
                name: true,
                consultation_type: true,
                price: true,
                duration_minutes: true,
              },
            },
          },

          orderBy: {
            start_time: "asc",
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
    }),

    prisma.services.findMany({
      where: {
        status: "ACTIVE",

        clinics: {
          status: "ACTIVE",
        },
      },

      select: {
        id: true,
        clinic_id: true,
        name: true,
        description: true,
        consultation_type: true,
        duration_minutes: true,
        price: true,

        clinics: {
          select: {
            name: true,
            city: true,
            address: true,
          },
        },
      },

      orderBy: {
        name: "asc",
      },
    }),

    prisma.clinics.findMany({
      where: {
        status: "ACTIVE",
      },

      select: {
        id: true,
        name: true,
      },

      orderBy: {
        name: "asc",
      },
    }),

    prisma.specializations.findMany({
      select: {
        id: true,
        name: true,
      },

      orderBy: {
        name: "asc",
      },
    }),
  ]);

  return res.json({
    success: true,
    assignments,
    services,
    clinics,
    specializations,
  });
});

router.use((error, req, res, next) => {
  console.error("Directory error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to retrieve healthcare directory.",
  });
});

export default router;
