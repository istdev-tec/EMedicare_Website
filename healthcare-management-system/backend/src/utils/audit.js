import prisma from "../config/prisma.js";

export async function createAuditLog(
  {
    actorId,
    clinicId = null,
    action,
    entityType,
    entityId = null,
    details = {},
  },
  db = prisma,
) {
  return db.audit_logs.create({
    data: {
      actor_user_id: actorId,
      clinic_id: clinicId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
    },
  });
}

export async function auditedWrite(req, operation, describe) {
  return prisma.$transaction(async (tx) => {
    const result = await operation(tx);

    if (result?.count === 0) {
      return result;
    }

    const audit = describe(result);

    await createAuditLog(
      {
        ...audit,
        actorId: req.user.id,
      },
      tx,
    );

    return result;
  });
}
