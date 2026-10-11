import { queueService } from '../services/queue.service';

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
  await queueService.enqueueAuditLog({
    actorId,
    action,
    entityType,
    entityId,
    previousState,
    newState,
    ipAddress,
    reason,
  });
}
