import express from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { resolveClinicScope } from "../middleware/clinicScope.middleware.js";
import { createAuditLog } from "../utils/audit.js";

const router = express.Router({
  mergeParams: true,
});

router.use(
  authenticate,
  authorize("DOCTOR", "CLINIC_ADMIN", "SUPER_ADMIN"),
  resolveClinicScope,
);

const idSchema = z.string().uuid();

const createSchema = z
  .object({
    doctor_clinic_id: z.string().uuid(),
    service_id: z.string().uuid(),
    start_time: z.string().datetime(),
    slot_count: z.number().int().min(1).max(20),
  })
  .strict();

const updateSchema = z.union([
  z
    .object({
      start_time: z.string().datetime(),
    })
    .strict(),

  z
    .object({
      status: z.enum(["AVAILABLE", "UNAVAILABLE"]),
    })
    .strict(),
]);

function getScope(req) {
  const { user } = req;

  if (user.role === "CLINIC_ADMIN" || user.role === "SUPER_ADMIN") {
    return {
      clinic_id: req.managementClinicId,
    };
  }

  return {
    doctors: {
      user_id: user.id,
    },
  };
}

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

// Check for overlapping slots across all clinics
async function hasOverlap(db, doctorId, startTime, endTime, excludeId) {
  const existing = await db.doctor_schedules.findFirst({
    where: {
      doctor_clinics: {
        doctor_id: doctorId,
      },

      start_time: {
        lt: endTime,
      },

      end_time: {
        gt: startTime,
      },

      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: {
      id: true,
    },
  });

  return Boolean(existing);
}

// GET SCHEDULES
router.get("/", async (req, res) => {
  const scope = getScope(req);

  const assignments = await prisma.doctor_clinics.findMany({
    where: {
      ...scope,
      ...activeAssignment,

      doctors: {
        ...(scope.doctors || {}),
        ...activeAssignment.doctors,
      },
    },

    select: {
      id: true,
      clinic_id: true,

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
        },
      },
    },
  });

  const services = await prisma.services.findMany({
    where: {
      clinic_id: {
        in: assignments.map((item) => item.clinic_id),
      },
      status: "ACTIVE",
    },
    orderBy: {
      name: "asc",
    },
  });

  const schedules = await prisma.doctor_schedules.findMany({
    where: {
      doctor_clinics: scope,
    },

    include: {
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
            },
          },
        },
      },

      services: {
        select: {
          name: true,
          consultation_type: true,
          duration_minutes: true,
        },
      },

      appointments: {
        select: {
          status: true,
        },
      },
    },

    orderBy: {
      start_time: "asc",
    },
  });

  return res.json({
    success: true,
    assignments,
    services,
    schedules,
  });
});

// CREATE APPOINTMENT SLOTS
router.post("/", async (req, res) => {
  const data = createSchema.parse(req.body);
  const scope = getScope(req);

  const startTime = new Date(data.start_time);

  if (startTime <= new Date()) {
    return res.status(400).json({
      success: false,
      message: "Start time must be in the future.",
    });
  }

  const result = await prisma.$transaction(
    async (tx) => {
      const assignment = await tx.doctor_clinics.findFirst({
        where: {
          id: data.doctor_clinic_id,
          ...scope,
          ...activeAssignment,

          doctors: {
            ...(scope.doctors || {}),
            ...activeAssignment.doctors,
          },
        },
      });

      if (!assignment) {
        return {
          error: "Doctor assignment is unavailable.",
        };
      }

      const service = await tx.services.findFirst({
        where: {
          id: data.service_id,
          clinic_id: assignment.clinic_id,
          status: "ACTIVE",
        },
      });

      if (!service) {
        return {
          error: "Invalid or inactive service.",
        };
      }

      const duration = service.duration_minutes * 60 * 1000;

      const finalEndTime = new Date(
        startTime.getTime() + duration * data.slot_count,
      );

      if (await hasOverlap(tx, assignment.doctor_id, startTime, finalEndTime)) {
        return {
          error: "The requested time overlaps an existing schedule.",
        };
      }

      // Generate consecutive appointment slots
      const slots = [];

      for (let i = 0; i < data.slot_count; i++) {
        const slotStart = new Date(startTime.getTime() + i * duration);

        const slotEnd = new Date(slotStart.getTime() + duration);

        slots.push({
          doctor_clinic_id: assignment.id,
          clinic_id: assignment.clinic_id,
          service_id: service.id,
          start_time: slotStart,
          end_time: slotEnd,
          status: "AVAILABLE",
        });
      }

      await tx.doctor_schedules.createMany({
        data: slots,
      });

      await createAuditLog(
        {
          actorId: req.user.id,
          clinicId: assignment.clinic_id,

          action: "SCHEDULE_SLOTS_CREATED",
          entityType: "DOCTOR_CLINIC",
          entityId: assignment.id,

          details: {
            doctor_id: assignment.doctor_id,
            service_id: service.id,
            slot_count: slots.length,
            start_time: startTime.toISOString(),
            end_time: finalEndTime.toISOString(),
          },
        },
        tx,
      );

      return {
        count: slots.length,
      };
    },
    {
      isolationLevel: "Serializable",
    },
  );

  if (result.error) {
    return res.status(400).json({
      success: false,
      message: result.error,
    });
  }

  return res.status(201).json({
    success: true,
    message: `${result.count} appointment slot(s) created successfully.`,
  });
});

// UPDATE APPOINTMENT SLOT
router.patch("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const data = updateSchema.parse(req.body);

  const result = await prisma.$transaction(
    async (tx) => {
      const schedule = await tx.doctor_schedules.findFirst({
        where: {
          id,
          doctor_clinics: getScope(req),
        },

        include: {
          doctor_clinics: {
            include: {
              clinics: true,
              doctors: {
                select: {
                  users: {
                    select: {
                      account_status: true,
                      email_verified: true,
                    },
                  },
                },
              },
            },
          },

          services: true,

          appointments: {
            select: {
              status: true,
            },
          },
        },
      });

      if (!schedule) {
        return {
          code: 404,
          error: "Schedule not found.",
        };
      }

      if (schedule.start_time <= new Date()) {
        return {
          error: "Past schedules cannot be modified.",
        };
      }

      const booked = schedule.appointments.some(
        (item) => item.status !== "CANCELLED",
      );

      if (booked) {
        return {
          error: "Booked slots cannot be modified.",
        };
      }

      const assignment = schedule.doctor_clinics;
      const doctor = assignment.doctors.users;

      const eligible =
        assignment.status === "ACTIVE" &&
        assignment.clinics.status === "ACTIVE" &&
        schedule.services.status === "ACTIVE" &&
        doctor.account_status === "ACTIVE" &&
        doctor.email_verified;

      // Update availability status
      if (data.status !== undefined) {
        if (data.status === "AVAILABLE" && !eligible) {
          return {
            error: "The doctor, clinic or service is unavailable.",
          };
        }

        await tx.doctor_schedules.update({
          where: { id },
          data: {
            status: data.status,
          },
        });

        await createAuditLog(
          {
            actorId: req.user.id,
            clinicId: schedule.clinic_id,
            action: "SCHEDULE_STATUS_UPDATED",
            entityType: "DOCTOR_SCHEDULE",
            entityId: id,

            details: {
              previous_status: schedule.status,
              new_status: data.status,
            },
          },
          tx,
        );

        return {
          message: "Slot availability updated successfully.",
        };
      }

      if (schedule.appointments.length > 0) {
        return {
          error: "Slots with appointment history cannot be moved.",
        };
      }

      if (!eligible) {
        return {
          error: "The doctor, clinic or service is unavailable.",
        };
      }

      const startTime = new Date(data.start_time);

      if (startTime <= new Date()) {
        return {
          error: "Start time must be in the future.",
        };
      }

      const duration =
        schedule.end_time.getTime() - schedule.start_time.getTime();

      const endTime = new Date(startTime.getTime() + duration);

      if (await hasOverlap(tx, assignment.doctor_id, startTime, endTime, id)) {
        return {
          error: "The requested time overlaps another schedule.",
        };
      }

      await tx.doctor_schedules.update({
        where: { id },

        data: {
          start_time: startTime,
          end_time: endTime,
        },
      });

      await createAuditLog(
        {
          actorId: req.user.id,
          clinicId: schedule.clinic_id,
          action: "SCHEDULE_TIME_UPDATED",
          entityType: "DOCTOR_SCHEDULE",
          entityId: id,

          details: {
            previous_start_time: schedule.start_time.toISOString(),

            previous_end_time: schedule.end_time.toISOString(),

            start_time: startTime.toISOString(),
            end_time: endTime.toISOString(),
          },
        },
        tx,
      );

      return {
        message: "Schedule updated successfully.",
      };
    },
    {
      isolationLevel: "Serializable",
    },
  );

  if (result.error) {
    return res.status(result.code || 400).json({
      success: false,
      message: result.error,
    });
  }

  return res.json({
    success: true,
    message: result.message,
  });
});

router.use((error, req, res, next) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      success: false,
      message: error.issues[0].message,
    });
  }

  if (
    error.code === "P2034" ||
    error.code === "P2004" ||
    error.code === "23P01"
  ) {
    return res.status(409).json({
      success: false,
      message: "Schedule conflict. Refresh and try again.",
    });
  }

  console.error("Schedule management error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to complete schedule operation.",
  });
});

export default router;
