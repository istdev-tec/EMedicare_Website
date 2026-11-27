import express from "express";
import { z } from "zod";

import prisma from "../config/prisma.js";

import { authenticate, authorize } from "../middleware/auth.middleware.js";

import {
  fail,
  availableSlotConditions,
  eligibleSlotConditions,
  getAvailableSlot,
  checkModifiable,
  transactionWithNotifications,
} from "../utils/appointment.js";

import { createAuditLog } from "../utils/audit.js";

const router = express.Router();

router.use(authenticate, authorize("RECEPTIONIST", "CLINIC_ADMIN"));

// Validation
const idSchema = z.string().uuid();

const bookingSchema = z
  .object({
    patient_id: z.string().uuid(),
    schedule_id: z.string().uuid(),
    reason: z.string().trim().max(1000).optional(),
  })
  .strict();

const statusSchema = z
  .object({
    status: z.enum(["CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]),
  })
  .strict();

const rescheduleSchema = z
  .object({
    schedule_id: z.string().uuid(),
  })
  .strict();

const scheduleSelect = {
  id: true,
  clinic_id: true,
  doctor_clinic_id: true,
  service_id: true,
  start_time: true,
  end_time: true,

  services: {
    select: {
      name: true,
      consultation_type: true,
      price: true,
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

          specializations: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  },
};

// Retrieve appointment belonging to staff member's clinic
async function getClinicAppointment(db, id, clinicId) {
  const appointment = await db.appointments.findFirst({
    where: {
      id,

      doctor_schedules: {
        clinic_id: clinicId,
      },
    },

    include: {
      doctor_schedules: true,
    },
  });

  if (!appointment) {
    fail(404, "Appointment not found at your clinic.");
  }

  return appointment;
}

// Validate patient
async function getBookablePatient(db, patientId, clinicId) {
  const patient = await db.users.findFirst({
    where: {
      id: patientId,
      role: "PATIENT",
      account_status: "ACTIVE",
    },

    select: {
      id: true,
      email_verified: true,
    },
  });

  if (!patient) {
    fail(400, "Patient account is unavailable.");
  }

  if (!patient.email_verified) {
    const registration = await db.audit_logs.findFirst({
      where: {
        clinic_id: clinicId,
        action: "PATIENT_REGISTERED_BY_STAFF",
        entity_type: "USER",
        entity_id: patient.id,
      },

      select: {
        id: true,
      },
    });

    if (!registration) {
      fail(400, "This patient's email must be verified before booking.");
    }
  }

  return patient;
}

// GET CLINIC APPOINTMENTS
router.get("/", async (req, res) => {
  const appointments = await prisma.appointments.findMany({
    where: {
      doctor_schedules: {
        clinic_id: req.user.clinic_id,
      },
    },

    select: {
      id: true,
      patient_id: true,
      status: true,
      booked_at: true,
      updated_at: true,

      users: {
        select: {
          full_name: true,
          email: true,
          phone: true,
        },
      },

      doctor_schedules: {
        select: scheduleSelect,
      },
    },

    orderBy: {
      doctor_schedules: {
        start_time: "asc",
      },
    },
  });

  return res.json({
    success: true,
    appointments,
  });
});

// GET AVAILABLE CLINIC SLOTS
router.get("/slots", async (req, res) => {
  const slots = await prisma.doctor_schedules.findMany({
    where: {
      clinic_id: req.user.clinic_id,
      ...availableSlotConditions(),
    },

    select: scheduleSelect,

    orderBy: {
      start_time: "asc",
    },
  });

  return res.json({
    success: true,
    slots,
  });
});

// BOOK ON BEHALF OF PATIENT
router.post("/", async (req, res) => {
  const data = bookingSchema.parse(req.body);

  const clinicId = req.user.clinic_id;

  const appointment = await transactionWithNotifications(
    async (tx, notify) => {
      const patient = await getBookablePatient(tx, data.patient_id, clinicId);

      const schedule = await getAvailableSlot(tx, data.schedule_id, clinicId);

      const created = await tx.appointments.create({
        data: {
          patient_id: patient.id,
          schedule_id: schedule.id,
          reason: data.reason || null,
          status: "PENDING",
        },
      });

      await notify(
        tx,
        patient.id,
        "Appointment Booked",
        "An appointment has been booked for you by clinic staff.",
      );

      await createAuditLog(
        {
          actorId: req.user.id,
          clinicId,
          action: "APPOINTMENT_BOOKED_BY_STAFF",
          entityType: "APPOINTMENT",
          entityId: created.id,

          details: {
            patient_id: patient.id,
            schedule_id: schedule.id,
          },
        },
        tx,
      );

      return created;
    },
    {
      isolationLevel: "Serializable",
    },
  );

  return res.status(201).json({
    success: true,
    message: "Appointment booked successfully.",
    appointment: {
      id: appointment.id,
      status: appointment.status,
    },
  });
});

// UPDATE APPOINTMENT STATUS
router.patch("/:id/status", async (req, res) => {
  const id = idSchema.parse(req.params.id);

  const { status } = statusSchema.parse(req.body);

  const clinicId = req.user.clinic_id;

  await transactionWithNotifications(
    async (tx, notify) => {
      const appointment = await getClinicAppointment(tx, id, clinicId);

      const allowedTransitions = {
        PENDING: ["CONFIRMED", "CANCELLED"],

        CONFIRMED: ["COMPLETED", "CANCELLED", "NO_SHOW"],

        COMPLETED: [],
        CANCELLED: [],
        NO_SHOW: [],
      };

      if (!allowedTransitions[appointment.status]?.includes(status)) {
        fail(400, "Invalid appointment status transition.");
      }

      const schedule = appointment.doctor_schedules;
      const now = new Date();

      if (status === "CONFIRMED") {
        if (schedule.start_time <= now) {
          fail(400, "Past appointments cannot be confirmed.");
        }

        const eligible = await tx.doctor_schedules.findFirst({
          where: {
            id: schedule.id,
            ...eligibleSlotConditions(),
          },

          select: {
            id: true,
          },
        });

        if (!eligible) {
          fail(400, "The doctor, clinic, service or schedule is unavailable.");
        }

        await getBookablePatient(tx, appointment.patient_id, clinicId);
      }

      if (
        status === "CANCELLED" &&
        appointment.status === "CONFIRMED" &&
        schedule.start_time <= now
      ) {
        fail(
          400,
          "Confirmed appointments cannot be cancelled after their start time.",
        );
      }

      // Completion is allowed after consultation starts
      if (status === "COMPLETED" && schedule.start_time > now) {
        fail(400, "The consultation has not started yet.");
      }

      // No-show is allowed after the slot ends
      if (status === "NO_SHOW" && schedule.end_time > now) {
        fail(400, "The appointment slot has not ended yet.");
      }

      await tx.appointments.update({
        where: {
          id: appointment.id,
        },

        data: {
          status,
          updated_at: new Date(),
        },
      });

      const notificationMessages = {
        CONFIRMED: {
          title: "Appointment Confirmed",
          message: "Your appointment has been confirmed by the clinic.",
        },

        CANCELLED: {
          title: "Appointment Cancelled",
          message: "Your appointment has been cancelled by the clinic.",
        },

        COMPLETED: {
          title: "Appointment Completed",
          message: "Your appointment has been marked as completed.",
        },

        NO_SHOW: {
          title: "Appointment Status Updated",
          message: "Your appointment has been marked as a no-show.",
        },
      };

      const notification = notificationMessages[status];

      await notify(
        tx,
        appointment.patient_id,
        notification.title,
        notification.message,
        status === "CONFIRMED" ? "confirmation" : "update",
      );

      await createAuditLog(
        {
          actorId: req.user.id,
          clinicId,
          action: `APPOINTMENT_${status}`,
          entityType: "APPOINTMENT",
          entityId: appointment.id,

          details: {
            previous_status: appointment.status,
            new_status: status,
          },
        },
        tx,
      );
    },
    {
      isolationLevel: "Serializable",
    },
  );

  return res.json({
    success: true,
    message: "Appointment status updated successfully.",
  });
});

// RESCHEDULE APPOINTMENT
router.patch("/:id/reschedule", async (req, res) => {
  const id = idSchema.parse(req.params.id);

  const data = rescheduleSchema.parse(req.body);

  const clinicId = req.user.clinic_id;

  await transactionWithNotifications(
    async (tx, notify) => {
      const appointment = await getClinicAppointment(tx, id, clinicId);

      checkModifiable(appointment);

      await getBookablePatient(tx, appointment.patient_id, clinicId);

      const newSchedule = await getAvailableSlot(
        tx,
        data.schedule_id,
        clinicId,
      );

      const currentSchedule = appointment.doctor_schedules;

      if (
        newSchedule.doctor_clinic_id !== currentSchedule.doctor_clinic_id ||
        newSchedule.service_id !== currentSchedule.service_id
      ) {
        fail(400, "Select another slot for the same doctor and service.");
      }

      await tx.appointments.update({
        where: {
          id: appointment.id,
        },

        data: {
          status: "CANCELLED",
          updated_at: new Date(),
        },
      });

      const replacement = await tx.appointments.create({
        data: {
          patient_id: appointment.patient_id,
          schedule_id: newSchedule.id,
          reason: appointment.reason,
          status: "PENDING",
        },
      });

      await notify(
        tx,
        appointment.patient_id,
        "Appointment Rescheduled",
        "Your appointment has been rescheduled by clinic staff.",
      );

      await createAuditLog(
        {
          actorId: req.user.id,
          clinicId,
          action: "APPOINTMENT_RESCHEDULED_BY_STAFF",
          entityType: "APPOINTMENT",
          entityId: replacement.id,

          details: {
            previous_appointment_id: appointment.id,
            previous_schedule_id: currentSchedule.id,
            new_schedule_id: newSchedule.id,
          },
        },
        tx,
      );
    },
    {
      isolationLevel: "Serializable",
    },
  );

  return res.json({
    success: true,
    message: "Appointment rescheduled successfully.",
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

  if (
    error.code === "P2002" ||
    error.code === "P2034" ||
    error.code === "23505"
  ) {
    return res.status(409).json({
      success: false,
      message: "Appointment conflict. Refresh and try again.",
    });
  }

  console.error("Clinic appointment error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to complete appointment operation.",
  });
});

export default router;
