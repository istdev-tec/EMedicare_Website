import { z } from "zod";
import prisma from "../config/prisma.js";

const idSchema = z.string().uuid();

export async function resolveClinicScope(req, res, next) {
  const { role, clinic_id } = req.user;

  const selectedClinicId = req.params.clinicId;

  if (role === "SUPER_ADMIN") {
    const validation = idSchema.safeParse(selectedClinicId);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid clinic.",
      });
    }

    const clinic = await prisma.clinics.findUnique({
      where: {
        id: validation.data,
      },

      select: {
        id: true,
      },
    });

    if (!clinic) {
      return res.status(404).json({
        success: false,
        message: "Selected clinic not found.",
      });
    }

    req.managementClinicId = clinic.id;

    return next();
  }

  if (selectedClinicId !== undefined) {
    return res.status(403).json({
      success: false,
      message: "You cannot select another clinic.",
    });
  }

  if (role === "CLINIC_ADMIN") {
    if (!clinic_id) {
      return res.status(403).json({
        success: false,
        message: "No clinic has been assigned to your account.",
      });
    }

    req.managementClinicId = clinic_id;

    return next();
  }

  if (role === "DOCTOR") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "You do not have management permissions.",
  });
}
