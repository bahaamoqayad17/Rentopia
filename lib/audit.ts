"use server";

import { headers } from "next/headers";
import AuditLog from "@/models/AuditLog";
import { getTenantId, getUserId } from "@/lib/auth";

interface AuditLogData {
  action: string;
  entity: string;
  entityId: string | any;
  changes?: any;
}

/**
 * Create an audit log entry
 */
export async function createAuditLog(data: AuditLogData) {
  try {
    const tenantId = await getTenantId();
    const userId = await getUserId();

    if (!userId) {
      console.warn("Cannot create audit log: No user ID");
      return;
    }

    const headersList = await headers();
    const ipAddress =
      headersList.get("x-forwarded-for") ||
      headersList.get("x-real-ip") ||
      "unknown";
    const userAgent = headersList.get("user-agent") || "unknown";

    await AuditLog.create({
      tenantId: tenantId || undefined,
      userId,
      action: data.action,
      entity: data.entity,
      entityId: data.entityId,
      changes: data.changes || {},
      ipAddress,
      userAgent,
    });
  } catch (error) {
    console.error("Error creating audit log:", error);
    // Don't throw - audit logging should not break the main operation
  }
}
