import express from "express";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("RECEPTIONIST", "CLINIC_ADMIN"));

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
};


// STAFF DASHBOARD
router.get("/dashboard", async (req, res) => {
  const clinicId = req.user.clinic_id;

  const { start, end } = getTodayRange();

  const clinicScope = {
    doctor_schedules: {
      clinic_id: clinicId,
    },
  };

  const todayScope = {
    doctor_schedules: {
      clinic_id: clinicId,

      start_time: {
        gte: start,
        lt: end,
      },
    },
  };

  const [
    clinic,
    todayCount,
    pendingCount,
    confirmedCount,
    completedCount,
    todayAppointments,
    pendingAppointments,
  ] = await Promise.all([

    prisma.clinics.findUnique({
      where: {
        id: clinicId,
      },

      select: {
        id: true,
        name: true,
        city: true,
        status: true,
      },
    }),


    prisma.appointments.count({
      where: todayScope,
    }),

    prisma.appointments.count({
      where: {
        ...clinicScope,
        status: "PENDING",
      },
    }),

    prisma.appointments.count({
      where: {
        ...todayScope,
        status: "CONFIRMED",
      },
    }),

    prisma.appointments.count({
      where: {
        ...todayScope,
        status: "COMPLETED",
      },
    }),

    prisma.appointments.findMany({
      where: todayScope,

      select: appointmentSelect,

      orderBy: {
        doctor_schedules: {
          start_time: "asc",
        },
      },

      take: 10,
    }),

    prisma.appointments.findMany({
      where: {
        ...clinicScope,
        status: "PENDING",
      },

      select: appointmentSelect,

      orderBy: {
        doctor_schedules: {
          start_time: "asc",
        },
      },

      take: 5,
    }),
  ]);

  if (!clinic) {
    return res.status(404).json({
      success: false,
      message: "Assigned clinic not found.",
    });
  }

  let managementStatistics = null;

  if (req.user.role === "CLINIC_ADMIN") {
    const [activeDoctors, activeReceptionists, activeServices] =
      await Promise.all([
        prisma.doctor_clinics.count({
          where: {
            clinic_id: clinicId,
            status: "ACTIVE",

            doctors: {
              users: {
                account_status: "ACTIVE",
                email_verified: true,
              },
            },
          },
        }),

        prisma.users.count({
          where: {
            clinic_id: clinicId,
            role: "RECEPTIONIST",
            account_status: "ACTIVE",
            email_verified: true,
          },
        }),

        prisma.services.count({
          where: {
            clinic_id: clinicId,
            status: "ACTIVE",
          },
        }),
      ]);

    managementStatistics = {
      active_doctors: activeDoctors,
      active_receptionists: activeReceptionists,
      active_services: activeServices,
    };
  }

  return res.json({
    success: true,

    clinic,

    statistics: {
      today_appointments: todayCount,
      pending_appointments: pendingCount,
      today_confirmed: confirmedCount,
      today_completed: completedCount,
    },

    managementStatistics,
    todayAppointments,
    pendingAppointments,
  });
});


// CLINIC DOCTOR DIRECTORY
router.get("/doctors", async (req, res) => {
  const doctors = await prisma.doctor_clinics.findMany({
    where: {
      clinic_id: req.user.clinic_id,
    },

    select: {
      id: true,
      status: true,

      doctors: {
        select: {
          qualifications: true,
          experience_years: true,

          specializations: {
            select: {
              name: true,
            },
          },

          users: {
            select: {
              full_name: true,
              account_status: true,
              email_verified: true,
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

  return res.json({
    success: true,
    doctors,
  });
});


// CLINIC SERVICE DIRECTORY
router.get("/services", async (req, res) => {
  const services = await prisma.services.findMany({
    where: {
      clinic_id: req.user.clinic_id,
    },

    select: {
      id: true,
      name: true,
      description: true,
      consultation_type: true,
      duration_minutes: true,
      price: true,
      status: true,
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

router.use((error, req, res, next) => {
  console.error("Clinic overview error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to retrieve clinic information.",
  });
});

export default router;
