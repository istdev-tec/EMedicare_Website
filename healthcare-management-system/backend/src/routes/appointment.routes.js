import express from "express";
import { z } from "zod";

import prisma from "../config/prisma.js";

import { authenticate, authorize } from "../middleware/auth.middleware.js";

import { createAuditLog } from "../utils/audit.js";

import {
  fail,
  availableSlotConditions,
  getAvailableSlot,
  checkModifiable,
  transactionWithNotifications,
  notifyClinicReceptionists,
} from "../utils/appointment.js";

const router = express.Router();

router.use(authenticate, authorize("PATIENT"));

// Validation
const idSchema = z.string().uuid();

const bookingSchema = z
  .object({
    schedule_id: z.string().uuid(),
    reason: z.string().trim().max(1000).optional(),
  })
  .strict();

const rescheduleSchema = z
  .object({
    schedule_id: z.string().uuid(),
  })
  .strict();

async function getOwnedAppointment(db, id, patientId) {
  const appointment = await db.appointments.findFirst({
    where: {
      id,
      patient_id: patientId,
    },

    include: {
      doctor_schedules: true,
    },
  });

  if (!appointment) {
    fail(404, "Appointment not found.");
  }

  return appointment;
}

// VIEW MY APPOINTMENTS
router.get("/", async (req, res) => {
  const appointments = await prisma.appointments.findMany({
    where: {
      patient_id: req.user.id,
    },

    select: {
      id: true,
      status: true,
      reason: true,
      booked_at: true,
      updated_at: true,

      doctor_schedules: {
        select: {
          id: true,
          start_time: true,
          end_time: true,
          doctor_clinic_id: true,
          service_id: true,

          services: {
            select: {
              name: true,
              price: true,
              consultation_type: true,
            },
          },

          doctor_clinics: {
            select: {
              clinics: {
                select: {
                  name: true,
                  address: true,
                  city: true,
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
  });

  return res.json({
    success: true,
    appointments,
  });
});

// BOOK APPOINTMENT
router.post("/", async (req, res) => {
  const data = bookingSchema.parse(req.body);

  const appointment = await transactionWithNotifications(
    async (tx, notify) => {
      // Recheck slot availability
      const schedule = await getAvailableSlot(tx, data.schedule_id);

      // Create appointment
      const created = await tx.appointments.create({
        data: {
          patient_id: req.user.id,
          schedule_id: schedule.id,
          status: "PENDING",
          reason: data.reason || null,
        },
      });

      // Notify patient
      await notify(
        tx,
        req.user.id,
        "Appointment Booked",
        "Your appointment has been booked and is awaiting clinic confirmation.",
      );

      // Record audit log
      await createAuditLog(
        {
          actorId: req.user.id,
          clinicId: schedule.clinic_id,
          action: "APPOINTMENT_BOOKED",
          entityType: "APPOINTMENT",
          entityId: created.id,
          details: {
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

// CANCEL APPOINTMENT
router.patch("/:id/cancel", async (req, res) => {
  const id = idSchema.parse(req.params.id);

  await transactionWithNotifications(
    async (tx, notify) => {
      const appointment = await getOwnedAppointment(tx, id, req.user.id);

      checkModifiable(appointment);

      await tx.appointments.update({
        where: {
          id: appointment.id,
        },

        data: {
          status: "CANCELLED",
          updated_at: new Date(),
        },
      });

      await notify(
        tx,
        req.user.id,
        "Appointment Cancelled",
        "Your appointment has been cancelled successfully.",
      );

      await createAuditLog(
        {
          actorId: req.user.id,
          clinicId: appointment.doctor_schedules.clinic_id,
          action: "APPOINTMENT_CANCELLED",
          entityType: "APPOINTMENT",
          entityId: appointment.id,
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
    message: "Appointment cancelled successfully.",
  });
});

// GET RESCHEDULING OPTIONS
router.get("/:id/slots", async (req, res) => {
  const id = idSchema.parse(req.params.id);

  const appointment = await getOwnedAppointment(prisma, id, req.user.id);

  checkModifiable(appointment);

  const currentSchedule = appointment.doctor_schedules;

  const slots = await prisma.doctor_schedules.findMany({
    where: {
      ...availableSlotConditions(),

      doctor_clinic_id: currentSchedule.doctor_clinic_id,
      service_id: currentSchedule.service_id,

      id: {
        not: currentSchedule.id,
      },
    },

    select: {
      id: true,
      start_time: true,
      end_time: true,
    },

    orderBy: {
      start_time: "asc",
    },
  });

  return res.json({
    success: true,
    slots,
  });
});

// RESCHEDULE APPOINTMENT
router.patch("/:id/reschedule", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const data = rescheduleSchema.parse(req.body);

  const replacement = await transactionWithNotifications(
    async (tx, notify) => {
      const appointment = await getOwnedAppointment(tx, id, req.user.id);

      checkModifiable(appointment);

      const newSchedule = await getAvailableSlot(tx, data.schedule_id);

      const currentSchedule = appointment.doctor_schedules;

      if (
        newSchedule.doctor_clinic_id !== currentSchedule.doctor_clinic_id ||
        newSchedule.service_id !== currentSchedule.service_id
      ) {
        fail(
          400,
          "Please select another slot for the same doctor, clinic and service.",
        );
      }

      // Cancel original appointment
      await tx.appointments.update({
        where: {
          id: appointment.id,
        },

        data: {
          status: "CANCELLED",
          updated_at: new Date(),
        },
      });

      // Create replacement appointment
      const created = await tx.appointments.create({
        data: {
          patient_id: req.user.id,
          schedule_id: newSchedule.id,
          reason: appointment.reason,
          status: "PENDING",
        },
      });

      await notify(
        tx,
        req.user.id,
        "Appointment Rescheduled",
        "Your appointment has been rescheduled and is awaiting clinic confirmation.",
      );

      await createAuditLog(
        {
          actorId: req.user.id,
          clinicId: newSchedule.clinic_id,
          action: "APPOINTMENT_RESCHEDULED",
          entityType: "APPOINTMENT",
          entityId: created.id,

          details: {
            previous_appointment_id: appointment.id,
            previous_schedule_id: currentSchedule.id,
            new_schedule_id: newSchedule.id,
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

  return res.json({
    success: true,
    message: "Appointment rescheduled successfully.",
    appointment: {
      id: replacement.id,
      status: replacement.status,
    },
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
      message: "Appointment conflict. Refresh and select an available slot.",
    });
  }

  console.error("Appointment management error:", error);

  return res.status(500).json({
    success: false,
    message: "Unable to complete appointment operation.",
  });
});

export default router;
