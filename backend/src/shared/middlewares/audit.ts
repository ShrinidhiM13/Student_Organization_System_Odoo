import { prisma } from '../../config/prisma';

export async function logAudit({
  actorId,
  action,
  entityType,
  entityId,
  previousState,
  newState,
  ipAddress,
  reason,
}: {
  actorId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  previousState?: any;
  newState?: any;
  ipAddress?: string;
  reason?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId,
        action,
        entityType,
        entityId,
        previousState: previousState ? JSON.parse(JSON.stringify(previousState)) : undefined,
        newState: newState ? JSON.parse(JSON.stringify(newState)) : undefined,
        ipAddress,
        reason,
      },
    });
  } catch (err: any) {
    console.error('[Audit Log Error]: Failed to write audit log:', err.message);
  }
}
