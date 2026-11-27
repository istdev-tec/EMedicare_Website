import express from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { fail, transactionWithNotifications } from "../utils/appointment.js";
import { createAuditLog } from "../utils/audit.js";

const router = express.Router();

router.use(authenticate, authorize("DOCTOR"));

const idSchema = z.string().uuid();

const notesSchema = z
  .object({
    consultation_notes: z.string().trim().max(5000),
  })
  .strict();

const statusSchema = z
  .object({
    status: z.enum(["COMPLETED", "NO_SHOW"]),
  })
  .strict();

function getDoctorScope(userId) {
  return {
    doctor_schedules: {
      doctor_clinics: {
        doctors: {
          user_id: userId,
        },
      },
    },
  };
}

async function getDoctorAppointment(db, id, userId) {
  const appointment = await db.appointments.findFirst({
    where: {
      id,
      ...getDoctorScope(userId),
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

// GET DOCTOR APPOINTMENTS
router.get("/", async (req, res) => {
  const appointments = await prisma.appointments.findMany({
    where: getDoctorScope(req.user.id),

    select: {
      id: true,
      status: true,
      reason: true,
      consultation_notes: true,
      booked_at: true,
      updated_at: true,

      users: {
        select: {
          full_name: true,
          phone: true,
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
                  city: true,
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

  const safeAppointments = appointments.map((appointment) => {
    const canViewDetails = ["CONFIRMED", "COMPLETED"].includes(
      appointment.status,
    );

    return {
      ...appointment,

      reason: canViewDetails ? appointment.reason : null,

      consultation_notes: canViewDetails
        ? appointment.consultation_notes
        : null,

      users: {
        full_name: appointment.users.full_name,

        phone: canViewDetails ? appointment.users.phone : null,
      },
    };
  });

  return res.json({
    success: true,
    appointments: safeAppointments,
  });
});

// UPDATE CONSULTATION NOTES
router.patch("/:id/notes", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const data = notesSchema.parse(req.body);

  await prisma.$transaction(
    async (tx) => {
      const appointment = await getDoctorAppointment(tx, id, req.user.id);

      // Notes are allowed for confirmed or completed appointments
      if (!["CONFIRMED", "COMPLETED"].includes(appointment.status)) {
        fail(400, "Consultation notes cannot be added to this appointment.");
      }

      if (appointment.doctor_schedules.start_time > new Date()) {
        fail(
          400,
          "Consultation notes can only be added after the appointment starts.",
        );
      }

      await tx.appointments.update({
        where: {
          id: appointment.id,
        },

        data: {
          consultation_notes: data.consultation_notes || null,

          updated_at: new Date(),
        },
      });

      await createAuditLog(
        {
          actorId: req.user.id,
          clinicId: appointment.doctor_schedules.clinic_id,
          action: "CONSULTATION_NOTES_UPDATED",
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
    message: "Consultation notes saved successfully.",
  });
});

// COMPLETE OR MARK AS NO-SHOW
router.patch("/:id/status", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const { status } = statusSchema.parse(req.body);

  await transactionWithNotifications(
    async (tx, notify) => {
      const appointment = await getDoctorAppointment(tx, id, req.user.id);

      if (appointment.status !== "CONFIRMED") {
        fail(400, "Only confirmed appointments can be updated.");
      }

      const now = new Date();
      const schedule = appointment.doctor_schedules;

      if (status === "COMPLETED" && schedule.start_time > now) {
        fail(400, "The appointment has not started yet.");
      }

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

      if (status === "COMPLETED") {
        await notify(
          tx,
          appointment.patient_id,
          "Appointment Completed",
          "Your appointment has been marked as completed by your doctor.",
        );
      } else {
        await notify(
          tx,
          appointment.patient_id,
          "Appointment Status Updated",
          "Your appointment has been marked as a no-show.",
        );
      }

      // Record audit log
      await createAuditLog(
        {
          actorId: req.user.id,
          clinicId: schedule.clinic_id,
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
    message:
      status === "COMPLETED"
        ? "Appointment completed successfully."
        : "Appointment marked as no-show.",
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
      message:
        "The appointment was modified by another user. Refresh and try again.",
    });
  }

  console.error("Doctor appointment error:", error.code || error.name);

  return res.status(500).json({
    success: false,
    message: "Unable to complete appointment operation.",
  });
});

export default router;
