import prisma from "../config/prisma.js";

import {
  eligibleSlotConditions,
  transactionWithNotifications,
} from "../utils/appointment.js";

import { createAuditLog } from "../utils/audit.js";

const REMINDER_ACTION = "APPOINTMENT_REMINDER_SENT";

const REMINDER_WINDOW = 24 * 60 * 60 * 1000;

const CHECK_INTERVAL = 60 * 1000;

let running = false;
let timer = null;

function reminderConditions(now, cutoff) {
  return {
    status: "CONFIRMED",

    users: {
      account_status: "ACTIVE",
    },

    doctor_schedules: {
      AND: [
        eligibleSlotConditions(),

        {
          start_time: {
            gt: now,
            lte: cutoff,
          },
        },
      ],
    },
  };
}

// Format appointment time in Sri Lankan time
function formatDate(value) {
  return new Date(value).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  });
}

// Generate reminder for an individual appointment
async function generateReminder(appointmentId) {
  return transactionWithNotifications(
    async (tx, notify) => {
      const now = new Date();

      const cutoff = new Date(now.getTime() + REMINDER_WINDOW);

      const appointment = await tx.appointments.findFirst({
        where: {
          id: appointmentId,
          ...reminderConditions(now, cutoff),
        },

        select: {
          id: true,
          patient_id: true,

          doctor_schedules: {
            select: {
              clinic_id: true,
              start_time: true,
            },
          },
        },
      });

      if (!appointment) return false;

      const existingReminder = await tx.audit_logs.findFirst({
        where: {
          action: REMINDER_ACTION,
          entity_type: "APPOINTMENT",
          entity_id: appointment.id,
        },

        select: {
          id: true,
        },
      });

      if (existingReminder) return false;

      const schedule = appointment.doctor_schedules;

      // Create patient reminder
      await notify(
        tx,
        appointment.patient_id,
        "Appointment Reminder",
        `You have a confirmed appointment on ${formatDate(
          schedule.start_time,
        )}. Please remember to attend your scheduled consultation.`,
      );

      await createAuditLog(
        {
          actorId: null,
          clinicId: schedule.clinic_id,
          action: REMINDER_ACTION,
          entityType: "APPOINTMENT",
          entityId: appointment.id,
        },
        tx,
      );

      return true;
    },

    {
      isolationLevel: "Serializable",
    },
  );
}

export async function checkAppointmentReminders() {
  if (running) return;

  running = true;

  try {
    const now = new Date();

    const cutoff = new Date(now.getTime() + REMINDER_WINDOW);

    const appointments = await prisma.appointments.findMany({
      where: reminderConditions(now, cutoff),

      select: {
        id: true,
      },
    });

    if (appointments.length === 0) return;

    const reminders = await prisma.audit_logs.findMany({
      where: {
        action: REMINDER_ACTION,
        entity_type: "APPOINTMENT",

        entity_id: {
          in: appointments.map((item) => item.id),
        },
      },

      select: {
        entity_id: true,
      },
    });

    const remindedIds = new Set(reminders.map((item) => item.entity_id));

    for (const appointment of appointments) {
      if (remindedIds.has(appointment.id)) {
        continue;
      }

      try {
        const generated = await generateReminder(appointment.id);

        if (generated) {
          console.log("Appointment reminder generated.");
        }
      } catch (error) {
        if (error.code !== "P2034") {
          console.error(
            "Reminder generation failed:",
            error.code || error.name,
          );
        }
      }
    }
  } catch (error) {
    console.error(
      "Appointment reminder check failed:",
      error.code || error.name,
    );
  } finally {
    running = false;
  }
}

// Start automatic reminder checks
export function startAppointmentReminders() {
  if (timer !== null) return;

  console.log("Appointment reminder service started.");

  void checkAppointmentReminders();

  timer = setInterval(() => {
    void checkAppointmentReminders();
  }, CHECK_INTERVAL);
}

// Stop automatic reminder checks
export function stopAppointmentReminders() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}
