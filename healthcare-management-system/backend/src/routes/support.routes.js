import express from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import {
  fail,
  notify,
  notifyClinicReceptionists,
} from "../utils/appointment.js";
import { createAuditLog } from "../utils/audit.js";

const router = express.Router();

router.use(authenticate, authorize("PATIENT", "RECEPTIONIST", "CLINIC_ADMIN"));

const idSchema = z.string().uuid();

const createSchema = z
  .object({
    clinic_id: z.string().uuid(),

    appointment_id: z.string().uuid().nullable().optional(),

    type: z.enum(["INQUIRY", "COMPLAINT", "FEEDBACK", "APPOINTMENT_REQUEST"]),

    subject: z.string().trim().min(3).max(200),

    message: z.string().trim().min(5).max(3000),
  })
  .strict();

const responseSchema = z
  .object({
    status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]),

    admin_response: z.string().trim().max(3000),
  })
  .strict();

const allowedTransitions = {
  OPEN: ["OPEN", "IN_PROGRESS", "RESOLVED"],

  IN_PROGRESS: ["IN_PROGRESS", "RESOLVED"],

  RESOLVED: ["RESOLVED", "CLOSED"],

  CLOSED: [],
};

// Support request information
const supportSelect = {
  id: true,
  clinic_id: true,
  appointment_id: true,
  type: true,
  subject: true,
  message: true,
  status: true,
  admin_response: true,
  created_at: true,
  updated_at: true,

  clinics: {
    select: {
      id: true,
      name: true,
      city: true,
    },
  },

  appointments: {
    select: {
      id: true,
      status: true,

      doctor_schedules: {
        select: {
          start_time: true,

          services: {
            select: {
              name: true,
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
    },
  },
};

// GET SUPPORT REQUESTS
router.get("/", async (req, res) => {
  const isPatient = req.user.role === "PATIENT";

  const scope = isPatient
    ? {
        patient_id: req.user.id,
      }
    : {
        clinic_id: req.user.clinic_id,
      };

  const requests = await prisma.support_requests.findMany({
    where: scope,

    select: {
      ...supportSelect,

      ...(!isPatient && {
        users_support_requests_patient_idTousers: {
          select: {
            full_name: true,
          },
        },
      }),
    },

    orderBy: {
      created_at: "desc",
    },
  });

  return res.json({
    success: true,
    requests,
  });
});

router.get(
  "/options",
  authorize("PATIENT"),

  async (req, res) => {
    const [activeClinics, appointments] = await Promise.all([
      prisma.clinics.findMany({
        where: {
          status: "ACTIVE",
        },

        select: {
          id: true,
          name: true,
          city: true,
          status: true,
        },

        orderBy: {
          name: "asc",
        },
      }),

      prisma.appointments.findMany({
        where: {
          patient_id: req.user.id,
        },

        select: {
          id: true,
          status: true,

          doctor_schedules: {
            select: {
              clinic_id: true,
              start_time: true,

              services: {
                select: {
                  name: true,
                },
              },

              doctor_clinics: {
                select: {
                  clinics: {
                    select: {
                      id: true,
                      name: true,
                      city: true,
                      status: true,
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
        },

        orderBy: {
          doctor_schedules: {
            start_time: "desc",
          },
        },
      }),
    ]);

    const clinicMap = new Map(
      activeClinics.map((clinic) => [clinic.id, clinic]),
    );

    for (const appointment of appointments) {
      const clinic = appointment.doctor_schedules.doctor_clinics.clinics;

      clinicMap.set(clinic.id, clinic);
    }

    return res.json({
      success: true,

      clinics: [...clinicMap.values()].sort((a, b) =>
        a.name.localeCompare(b.name),
      ),

      appointments,
    });
  },
);

// SUBMIT SUPPORT REQUEST
router.post(
  "/",
  authorize("PATIENT"),

  async (req, res) => {
    const data = createSchema.parse(req.body);

    const request = await prisma.$transaction(
      async (tx) => {
        const clinic = await tx.clinics.findUnique({
          where: {
            id: data.clinic_id,
          },

          select: {
            id: true,
            status: true,
          },
        });

        if (!clinic) {
          fail(404, "Clinic not found.");
        }

        if (data.appointment_id) {
          const appointment = await tx.appointments.findFirst({
            where: {
              id: data.appointment_id,

              patient_id: req.user.id,

              doctor_schedules: {
                clinic_id: clinic.id,
              },
            },

            select: {
              id: true,
            },
          });

          if (!appointment) {
            fail(
              400,
              "The selected appointment does not belong to you or the selected clinic.",
            );
          }
        }

        if (clinic.status !== "ACTIVE" && !data.appointment_id) {
          fail(
            400,
            "Select an existing appointment when contacting an inactive clinic.",
          );
        }

        const created = await tx.support_requests.create({
          data: {
            patient_id: req.user.id,
            clinic_id: clinic.id,

            appointment_id: data.appointment_id || null,

            type: data.type,
            subject: data.subject,
            message: data.message,
            status: "OPEN",
          },

          select: supportSelect,
        });

        // Notify clinic receptionists
        await notifyClinicReceptionists(
          tx,
          clinic.id,
          "New Support Request",
          "A patient has submitted a new support request. Please review Support Requests.",
        );

        // Record audit log
        await createAuditLog(
          {
            actorId: req.user.id,
            clinicId: clinic.id,
            action: "SUPPORT_REQUEST_CREATED",
            entityType: "SUPPORT_REQUEST",
            entityId: created.id,

            details: {
              type: data.type,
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
      message: "Support request submitted successfully.",
      request,
    });
  },
);

// RESPOND TO SUPPORT REQUEST
router.patch(
  "/:id",
  authorize("RECEPTIONIST", "CLINIC_ADMIN"),

  async (req, res) => {
    const id = idSchema.parse(req.params.id);

    const data = responseSchema.parse(req.body);

    await prisma.$transaction(
      async (tx) => {
        const request = await tx.support_requests.findFirst({
          where: {
            id,
            clinic_id: req.user.clinic_id,
          },
        });

        if (!request) {
          fail(404, "Support request not found at your clinic.");
        }

        if (!allowedTransitions[request.status]?.includes(data.status)) {
          fail(400, "Invalid support request status transition.");
        }

        if (
          ["RESOLVED", "CLOSED"].includes(data.status) &&
          !data.admin_response
        ) {
          fail(
            400,
            "A response is required before resolving or closing the request.",
          );
        }

        if (
          request.status === data.status &&
          (request.admin_response || "") === data.admin_response
        ) {
          fail(400, "No changes have been made.");
        }

        await tx.support_requests.update({
          where: {
            id: request.id,
          },

          data: {
            status: data.status,

            admin_response: data.admin_response || null,

            handled_by: req.user.id,
            updated_at: new Date(),
          },
        });

        // Notify the patient
        await notify(
          tx,
          request.patient_id,
          "Support Request Updated",
          `Your support request has been updated. Current status: ${data.status.replace("_", " ")}. Visit Support Requests for details.`,
        );

        // Record audit information
        await createAuditLog(
          {
            actorId: req.user.id,
            clinicId: req.user.clinic_id,
            action: "SUPPORT_REQUEST_UPDATED",
            entityType: "SUPPORT_REQUEST",
            entityId: request.id,

            details: {
              previous_status: request.status,
              new_status: data.status,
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
      message: "Support request updated successfully.",
    });
  },
);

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
      message: "A concurrent update occurred. Please refresh and try again.",
    });
  }

  console.error("Support request error:", error.code || error.name);

  return res.status(500).json({
    success: false,
    message: "Unable to complete support request operation.",
  });
});

export default router;
