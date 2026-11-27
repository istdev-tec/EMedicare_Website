import express from "express";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticate, authorize("SUPER_ADMIN"));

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
  booked_at: true,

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
              id: true,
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
            },
          },
        },
      },
    },
  },
};

// SUPER ADMIN DASHBOARD
router.get("/dashboard", async (req, res) => {
  const { start, end } = getTodayRange();

  const [
    totalClinics,
    activeClinics,
    totalPatients,
    totalDoctors,
    totalReceptionists,
    totalClinicAdmins,
    totalServices,
    totalAppointments,
    todayAppointments,
    pendingAppointments,
    completedAppointments,
    pendingVerifications,
    openSupportRequests,
    recentAppointments,
  ] = await Promise.all([
    prisma.clinics.count(),

    prisma.clinics.count({
      where: {
        status: "ACTIVE",
      },
    }),

    prisma.users.count({
      where: {
        role: "PATIENT",
      },
    }),

    prisma.doctors.count(),

    prisma.users.count({
      where: {
        role: "RECEPTIONIST",
      },
    }),

    prisma.users.count({
      where: {
        role: "CLINIC_ADMIN",
      },
    }),

    prisma.services.count(),

    prisma.appointments.count(),

    prisma.appointments.count({
      where: {
        status: {
          not: "CANCELLED",
        },

        doctor_schedules: {
          start_time: {
            gte: start,
            lt: end,
          },
        },
      },
    }),

    prisma.appointments.count({
      where: {
        status: "PENDING",
      },
    }),

    prisma.appointments.count({
      where: {
        status: "COMPLETED",
      },
    }),

    prisma.identity_verifications.count({
      where: {
        status: "PENDING",
      },
    }),

    prisma.support_requests.count({
      where: {
        status: {
          in: ["OPEN", "IN_PROGRESS"],
        },
      },
    }),

    prisma.appointments.findMany({
      select: appointmentSelect,

      orderBy: {
        booked_at: "desc",
      },

      take: 5,
    }),
  ]);

  return res.json({
    success: true,

    statistics: {
      total_clinics: totalClinics,
      active_clinics: activeClinics,
      total_patients: totalPatients,
      total_doctors: totalDoctors,
      total_receptionists: totalReceptionists,
      total_clinic_admins: totalClinicAdmins,
      total_services: totalServices,
      total_appointments: totalAppointments,
      today_appointments: todayAppointments,
      pending_appointments: pendingAppointments,
      completed_appointments: completedAppointments,
      pending_verifications: pendingVerifications,
      open_support_requests: openSupportRequests,
    },

    recentAppointments,
  });
});

// DOCTOR DIRECTORY
router.get("/doctors", async (req, res) => {
  const doctors = await prisma.doctors.findMany({
    select: {
      id: true,
      qualifications: true,
      experience_years: true,

      specializations: {
        select: {
          id: true,
          name: true,
        },
      },

      users: {
        select: {
          full_name: true,
          email: true,
          account_status: true,
          email_verified: true,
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

    orderBy: {
      users: {
        full_name: "asc",
      },
    },
  });

  return res.json({
    success: true,
    doctors,
  });
});

// SERVICE DIRECTORY

router.get("/services", async (req, res) => {
  const services = await prisma.services.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      consultation_type: true,
      duration_minutes: true,
      price: true,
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

    orderBy: [
      {
        clinics: {
          name: "asc",
        },
      },
      {
        name: "asc",
      },
    ],
  });

  return res.json({
    success: true,
    services,
  });
});

// APPOINTMENTS
router.get("/appointments", async (req, res) => {
  const appointments = await prisma.appointments.findMany({
    select: appointmentSelect,

    orderBy: {
      doctor_schedules: {
        start_time: "desc",
      },
    },
  });

  return res.json({
    success: true,
    appointments,
  });
});

router.use((error, req, res, next) => {
  console.error(
    "Super administrator overview error:",
    error.code || error.name,
  );

  return res.status(500).json({
    success: false,
    message: "Unable to retrieve system information.",
  });
});

export default router;
