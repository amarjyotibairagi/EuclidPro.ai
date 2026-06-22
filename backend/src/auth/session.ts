import { IncomingMessage, ServerResponse } from "http";
import { sendError } from "../http/responses.js";

export interface UserSession {
  tenantId: string | null;
  userId: string | null;
  role: string | null;
}

export function getSession(req: IncomingMessage): UserSession {
  const tenantId = (req.headers["x-tenant-id"] as string) || null;
  const userId = (req.headers["x-user-id"] as string) || null;
  const role = (req.headers["x-user-role"] as string) || null;

  return {
    tenantId,
    userId,
    role,
  };
}

export function requireTenant(res: ServerResponse, session: UserSession): string | null {
  if (!session.tenantId) {
    sendError(res, "TENANT_REQUIRED", "Access denied: Missing tenant context", 401);
    return null;
  }
  return session.tenantId;
}

export function requireRole(
  res: ServerResponse,
  session: UserSession,
  allowedRoles: string[]
): boolean {
  if (!session.role || !allowedRoles.includes(session.role)) {
    sendError(res, "FORBIDDEN", "Access denied: Insufficient privileges", 403);
    return false;
  }
  return true;
}
