"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant } from "@/lib/auth";
import AuditLog from "@/models/AuditLog";
import User from "@/models/User";

/**
 * Get audit logs with filters
 */
export async function getAuditLogs(filters?: {
  action?: string;
  entity?: string;
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const page = filters?.page || 1;
    const limit = filters?.limit || 50;
    const skip = (page - 1) * limit;

    const query: any = { tenantId };

    if (filters?.action) {
      query.action = filters.action;
    }

    if (filters?.entity) {
      query.entity = filters.entity;
    }

    if (filters?.userId) {
      query.userId = filters.userId;
    }

    if (filters?.startDate || filters?.endDate) {
      query.createdAt = {};
      if (filters.startDate) {
        query.createdAt.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        query.createdAt.$lte = new Date(filters.endDate);
      }
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate("userId", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(query),
    ]);

    // Format logs with user names and ensure proper serialization
    const formattedLogs = logs.map((log: any) => ({
      _id: log._id?.toString() || log._id,
      tenantId: log.tenantId?.toString() || log.tenantId,
      userId: log.userId?._id?.toString() || log.userId?._id || log.userId,
      userName: log.userId?.name || "غير معروف",
      userEmail: log.userId?.email || null,
      action: log.action,
      entity: log.entity,
      entityId: log.entityId?.toString() || log.entityId,
      details: log.details,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      severity: log.severity,
      timestamp: log.createdAt
        ? new Date(log.createdAt).toISOString()
        : new Date().toISOString(),
      createdAt: log.createdAt
        ? new Date(log.createdAt).toISOString()
        : new Date().toISOString(),
      updatedAt: log.updatedAt ? new Date(log.updatedAt).toISOString() : null,
    }));

    // Ensure proper serialization by converting to JSON and back
    const serializedLogs = JSON.parse(JSON.stringify(formattedLogs));

    return {
      success: true,
      data: serializedLogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get audit logs error:", error);
    return {
      success: false,
      message: "فشل في جلب سجلات التدقيق",
    };
  }
}

/**
 * Get single audit log by ID
 */
export async function getAuditLog(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const log = await AuditLog.findOne({ _id: id, tenantId })
      .populate("userId", "name email")
      .lean();

    if (!log) {
      return {
        success: false,
        message: "سجل التدقيق غير موجود",
      };
    }

    const formattedLog = {
      _id: log._id?.toString() || log._id,
      tenantId: log.tenantId?.toString() || log.tenantId,
      userId: (log.userId as any)?._id?.toString() || log.userId,
      userName: (log.userId as any)?.name || "غير معروف",
      userEmail: (log.userId as any)?.email || null,
      action: log.action,
      entity: log.entity,
      entityId: log.entityId?.toString() || log.entityId,
      changes: log.changes,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      createdAt: log.createdAt
        ? new Date(log.createdAt).toISOString()
        : new Date().toISOString(),
      updatedAt: log.updatedAt ? new Date(log.updatedAt).toISOString() : null,
    };

    return {
      success: true,
      data: JSON.parse(JSON.stringify(formattedLog)),
    };
  } catch (error) {
    console.error("Get audit log error:", error);
    return {
      success: false,
      message: "فشل في جلب سجل التدقيق",
    };
  }
}
