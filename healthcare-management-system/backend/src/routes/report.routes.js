import express from "express";
import { z } from "zod";
import { Prisma } from "@prisma/client";

import prisma from "../config/prisma.js";

import { authenticate, authorize } from "../middleware/auth.middleware.js";

import { fail } from "../utils/appointment.js";

const router = express.Router();

router.use(authenticate, authorize("CLINIC_ADMIN", "SUPER_ADMIN"));

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

const DAY_MS = 24 * 60 * 60 * 1000;

const MAX_REPORT_DAYS = 366;

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const reportSchema = z
  .object({
    start_date: dateSchema,
    end_date: dateSchema,

    clinic_id: z.string().uuid().optional(),
  })
  .strict();

function parseDate(value) {
  const date = new Date(`${value}T00:00:00Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    fail(400, "Invalid report date.");
  }

  return date;
}

function getDateRange(startDate, endDate) {
  const firstDay = parseDate(startDate);
  const lastDay = parseDate(endDate);

  if (firstDay > lastDay) {
    fail(400, "The start date cannot be after the end date.");
  }

  const numberOfDays = (lastDay.getTime() - firstDay.getTime()) / DAY_MS + 1;

  if (numberOfDays > MAX_REPORT_DAYS) {
    fail(400, "The reporting period cannot exceed 366 days.");
  }

  const start = new Date(`${startDate}T00:00:00+05:30`);

  const end = new Date(
    new Date(`${endDate}T00:00:00+05:30`).getTime() + DAY_MS,
  );

  return {
    start,
    end,
    firstDay,
    numberOfDays,
  };
}

function emptyStatistics() {
  return {
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    no_show: 0,
  };
}

function addStatistics(target, status, count) {
  target.total += count;

  const key = status.toLowerCase();

  if (
    ["pending", "confirmed", "completed", "cancelled", "no_show"].includes(key)
  ) {
    target[key] += count;
  }
}

function calculateCancellationRate(statistics) {
  if (statistics.total === 0) {
    return 0;
  }

  return Number(((statistics.cancelled / statistics.total) * 100).toFixed(2));
}

function updateGroup(groups, id, label, status, count) {
  if (!groups.has(id)) {
    groups.set(id, {
      id,
      name: label,
      ...emptyStatistics(),
    });
  }

  addStatistics(groups.get(id), status, count);
}

function prepareGroups(groups) {
  return [...groups.values()]
    .map((group) => ({
      ...group,

      cancellation_rate: calculateCancellationRate(group),
    }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}

// GENERATE REPORT
router.get("/", async (req, res) => {
  const data = reportSchema.parse(req.query);

  const isSuperAdmin = req.user.role === "SUPER_ADMIN";

  if (!isSuperAdmin && data.clinic_id) {
    fail(403, "You cannot generate reports for another clinic.");
  }

  if (!isSuperAdmin && !req.user.clinic_id) {
    fail(403, "No clinic has been assigned.");
  }

  const clinicId = isSuperAdmin ? data.clinic_id || null : req.user.clinic_id;

  const clinics = await prisma.clinics.findMany({
    where: isSuperAdmin ? {} : { id: req.user.clinic_id },

    select: {
      id: true,
      name: true,
      status: true,
    },

    orderBy: {
      name: "asc",
    },
  });

  const selectedClinic = clinicId
    ? clinics.find((clinic) => clinic.id === clinicId)
    : null;

  if (clinicId && !selectedClinic) {
    fail(404, "Selected clinic not found.");
  }

  const { start, end, firstDay, numberOfDays } = getDateRange(
    data.start_date,
    data.end_date,
  );

  const clinicCondition = clinicId
    ? Prisma.sql`
        AND ds.clinic_id = ${clinicId}::uuid
      `
    : Prisma.empty;

  const userActivityScope = clinicId ? { clinic_id: clinicId } : {};

  const [appointmentRows, registrations, successfulLogins] = await Promise.all([
    prisma.$queryRaw`
      SELECT
        TO_CHAR(
          ds.start_time AT TIME ZONE 'Asia/Colombo',
          'YYYY-MM-DD'
        ) AS day,

        c.id AS clinic_id,
        c.name AS clinic_name,

        s.id AS service_id,
        s.name AS service_name,

        d.id AS doctor_id,
        du.full_name AS doctor_name,

        a.status,

        COUNT(*)::int AS count

      FROM appointments a

      JOIN doctor_schedules ds
        ON a.schedule_id = ds.id

      JOIN doctor_clinics dc
        ON ds.doctor_clinic_id = dc.id

      JOIN doctors d
        ON dc.doctor_id = d.id

      JOIN users du
        ON d.user_id = du.id

      JOIN services s
        ON ds.service_id = s.id

      JOIN clinics c
        ON ds.clinic_id = c.id

      WHERE ds.start_time >= ${start}
        AND ds.start_time < ${end}

        ${clinicCondition}

      GROUP BY
        1, 2, 3, 4, 5, 6, 7, 8

      ORDER BY day ASC
    `,

    prisma.users.count({
      where: {
        ...userActivityScope,

        created_at: {
          gte: start,
          lt: end,
        },
      },
    }),

    prisma.audit_logs.count({
      where: {
        ...userActivityScope,

        action: "LOGIN",

        created_at: {
          gte: start,
          lt: end,
        },
      },
    }),
  ]);

  const summary = emptyStatistics();

  const dailyGroups = new Map();
  const serviceGroups = new Map();
  const doctorGroups = new Map();
  const clinicGroups = new Map();

  for (let i = 0; i < numberOfDays; i++) {
    const day = new Date(firstDay.getTime() + i * DAY_MS)
      .toISOString()
      .slice(0, 10);

    dailyGroups.set(day, {
      date: day,
      ...emptyStatistics(),
    });
  }

  for (const row of appointmentRows) {
    const count = Number(row.count);

    addStatistics(summary, row.status, count);

    addStatistics(dailyGroups.get(row.day), row.status, count);

    updateGroup(
      serviceGroups,
      row.service_id,
      `${row.service_name} — ${row.clinic_name}`,
      row.status,
      count,
    );

    updateGroup(
      doctorGroups,
      row.doctor_id,
      row.doctor_name,
      row.status,
      count,
    );

    updateGroup(
      clinicGroups,
      row.clinic_id,
      row.clinic_name,
      row.status,
      count,
    );
  }

  return res.json({
    success: true,

    period: {
      start_date: data.start_date,
      end_date: data.end_date,
      number_of_days: numberOfDays,
    },

    scope: {
      clinic_id: clinicId,

      clinic_name: selectedClinic?.name || "All Clinics",
    },

    clinics,

    summary: {
      ...summary,

      cancellation_rate: calculateCancellationRate(summary),

      registrations,

      successful_logins: successfulLogins,
    },

    dailyActivity: [...dailyGroups.values()],

    serviceDemand: prepareGroups(serviceGroups),

    doctorActivity: prepareGroups(doctorGroups),

    clinicActivity: prepareGroups(clinicGroups),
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

  console.error("Report generation error:", error.code || error.name);

  return res.status(500).json({
    success: false,
    message: "Unable to generate the requested report.",
  });
});

export default router;
