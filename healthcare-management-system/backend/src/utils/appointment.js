import prisma from "../config/prisma.js";
import {
  sendAppointmentEmail,
  sendAppointmentConfirmationEmail,
} from "./email.js";

export const occupiedStatuses = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "NO_SHOW",
];

export const modifiableStatuses = ["PENDING", "CONFIRMED"];

export function fail(status, message) {
  const error = new Error(message);

  error.statusCode = status;

  throw error;
}
export function eligibleSlotConditions() {
  return {
    status: "AVAILABLE",

    start_time: {
      gt: new Date(),
    },

    services: {
      status: "ACTIVE",
    },

    doctor_clinics: {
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
    },
  };
}

// Check whether a slot is available for booking
export function availableSlotConditions() {
  return {
    ...eligibleSlotConditions(),

    appointments: {
      none: {
        status: {
          in: occupiedStatuses,
        },
      },
    },
  };
}

// Retrieve an available slot
export async function getAvailableSlot(db, scheduleId, clinicId = null) {
  const schedule = await db.doctor_schedules.findFirst({
    where: {
      id: scheduleId,

      ...(clinicId ? { clinic_id: clinicId } : {}),

      ...availableSlotConditions(),
    },
  });

  if (!schedule) {
    fail(409, "This appointment slot is no longer available.");
  }

  return schedule;
}

// Check whether an appointment can be modified
export function checkModifiable(appointment) {
  if (!modifiableStatuses.includes(appointment.status)) {
    fail(400, "This appointment cannot be modified.");
  }

  if (appointment.doctor_schedules.start_time <= new Date()) {
    fail(400, "Appointments cannot be modified after their start time.");
  }
}

export async function notify(db, userId, title, message) {
  return db.notifications.create({
    data: {
      user_id: userId,
      title,
      message,
    },
  });
}

// Send an appointment email to patient
async function deliverAppointmentEmail(userId, emailType) {
  try {
    const patient = await prisma.users.findFirst({
      where: {
        id: userId,
        role: "PATIENT",
        account_status: "ACTIVE",
        email_verified: true,
      },

      select: {
        email: true,
        full_name: true,
      },
    });

    if (!patient) return;

    if (emailType === "confirmation") {
      await sendAppointmentConfirmationEmail(patient.email, patient.full_name);
    } else {
      await sendAppointmentEmail(patient.email);
    }
  } catch (error) {
    console.error(
      "Appointment email delivery failed:",
      error.code || error.name,
    );
  }
}

export async function transactionWithNotifications(operation, options = {}) {
  const recipients = new Map();

  const result = await prisma.$transaction(async (tx) => {
    async function queuedNotify(
      db,
      userId,
      title,
      message,
      emailType = "update",
    ) {
      const notification = await notify(db, userId, title, message);

      if (!recipients.has(userId) || emailType === "confirmation") {
        recipients.set(userId, emailType);
      }

      return notification;
    }

    return operation(tx, queuedNotify);
  }, options);

  for (const [userId, emailType] of recipients) {
    void deliverAppointmentEmail(userId, emailType);
  }

  return result;
}

export async function notifyClinicReceptionists(db, clinicId, title, message) {
  const receptionists = await db.users.findMany({
    where: {
      clinic_id: clinicId,
      role: "RECEPTIONIST",
      account_status: "ACTIVE",
      email_verified: true,
    },

    select: {
      id: true,
    },
  });

  if (receptionists.length === 0) return;

  await db.notifications.createMany({
    data: receptionists.map((receptionist) => ({
      user_id: receptionist.id,
      title,
      message,
    })),
  });
}
