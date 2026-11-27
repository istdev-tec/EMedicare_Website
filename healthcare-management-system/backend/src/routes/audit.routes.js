import express from "express";
import { z } from "zod";

import prisma from "../config/prisma.js";

import { authenticate, authorize } from "../middleware/auth.middleware.js";

import { fail } from "../utils/appointment.js";

const router = express.Router();

router.use(authenticate, authorize("SUPER_ADMIN"));

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// VALIDATION
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const querySchema = z
  .object({
    search: z.string().trim().max(150).optional(),

    action: z.string().trim().max(80).optional(),

    entity_type: z.string().trim().max(80).optional(),

    clinic_id: z.string().uuid().optional(),

    start_date: dateSchema.optional(),
    end_date: dateSchema.optional(),

    page: z.coerce.number().int().min(1).max(100000).default(1),

    limit: z.coerce
      .number()
      .int()
      .refine((value) => [10, 25, 50, 100].includes(value))
      .default(25),
  })
  .strict();

function parseDate(value) {
  const date = new Date(`${value}T00:00:00Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    fail(400, "Invalid audit log date.");
  }

  return new Date(`${value}T00:00:00+05:30`);
}

// SAFE AUDIT DETAILS
const allowedDetailFields = [
  "role",
  "type",
  "changed_fields",
  "previous_status",
  "new_status",
  "doctor_id",
  "user_id",
  "service_id",
  "schedule_id",
  "previous_schedule_id",
  "new_schedule_id",
  "previous_appointment_id",
  "new_clinic_id",
  "slot_count",
  "start_time",
  "end_time",
  "previous_start_time",
  "previous_end_time",
];

function safeDetails(details) {
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(details).filter(([key]) =>
      allowedDetailFields.includes(key),
    ),
  );
}

// GET AUDIT LOGS
router.get("/", async (req, res) => {
  const filters = querySchema.parse(req.query);

  const where = {};

  if (filters.action) {
    where.action = filters.action;
  }

  if (filters.entity_type) {
    where.entity_type = filters.entity_type;
  }

  if (filters.clinic_id) {
    where.clinic_id = filters.clinic_id;
  }

  if (filters.start_date || filters.end_date) {
    const start = filters.start_date ? parseDate(filters.start_date) : null;

    const end = filters.end_date ? parseDate(filters.end_date) : null;

    if (start && end && start > end) {
      fail(400, "Start date cannot be after end date.");
    }

    where.created_at = {
      ...(start ? { gte: start } : {}),

      ...(end
        ? {
            lt: new Date(end.getTime() + 24 * 60 * 60 * 1000),
          }
        : {}),
    };
  }

  if (filters.search) {
    const search = filters.search;

    where.OR = [
      {
        action: {
          contains: search,
          mode: "insensitive",
        },
      },

      {
        entity_type: {
          contains: search,
          mode: "insensitive",
        },
      },

      {
        users: {
          is: {
            full_name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },

      {
        clinics: {
          is: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      },
    ];

    if (z.string().uuid().safeParse(search).success) {
      where.OR.push({ entity_id: search }, { actor_user_id: search });
    }
  }

  const [total, logs] = await prisma.$transaction(
    [
      prisma.audit_logs.count({
        where,
      }),

      prisma.audit_logs.findMany({
        where,

        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,

        orderBy: [{ created_at: "desc" }, { id: "desc" }],

        select: {
          id: true,
          actor_user_id: true,
          clinic_id: true,
          action: true,
          entity_type: true,
          entity_id: true,
          details: true,
          created_at: true,

          users: {
            select: {
              full_name: true,
              role: true,
            },
          },

          clinics: {
            select: {
              name: true,
            },
          },
        },
      }),
    ],

    {
      isolationLevel: "RepeatableRead",
    },
  );

  return res.json({
    success: true,

    logs: logs.map((log) => ({
      ...log,
      details: safeDetails(log.details),
    })),

    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    },
  });
});

// GET FILTER OPTIONS
router.get("/options", async (req, res) => {
  const [actions, entityTypes, clinics] = await Promise.all([
    prisma.audit_logs.groupBy({
      by: ["action"],

      orderBy: {
        action: "asc",
      },
    }),

    prisma.audit_logs.groupBy({
      by: ["entity_type"],

      orderBy: {
        entity_type: "asc",
      },
    }),

    prisma.clinics.findMany({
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

    actions: actions.map((item) => item.action),

    entityTypes: entityTypes.map((item) => item.entity_type),

    clinics,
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

  console.error("Audit log retrieval error:", error.code || error.name);

  return res.status(500).json({
    success: false,
    message: "Unable to retrieve audit logs.",
  });
});

export default router;
