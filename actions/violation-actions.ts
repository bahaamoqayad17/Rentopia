"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Violation from "@/models/Violation";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

interface ViolationData {
  bookingId?: string;
  vehicleId: string;
  customerId: string;
  type: "traffic" | "parking" | "accident" | "other";
  violationNumber?: string;
  date?: Date;
  location?: string;
  fine: number;
  description?: string;
  documents?: string[];
}

/**
 * Create a new violation
 */
export async function createViolation(data: ViolationData) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    if (
      !data.vehicleId ||
      !data.customerId ||
      !data.type ||
      data.fine === undefined
    ) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    const violation = await Violation.create({
      ...data,
      tenantId,
      vehicleId: new mongoose.Types.ObjectId(data.vehicleId),
      customerId: new mongoose.Types.ObjectId(data.customerId),
      bookingId: data.bookingId
        ? new mongoose.Types.ObjectId(data.bookingId)
        : undefined,
      date: data.date || new Date(),
      status: "pending",
      documents: data.documents || [],
    });

    await createAuditLog({
      action: "create",
      entity: "Violation",
      entityId: violation._id,
      changes: data,
    });

    // Fetch the created violation as a plain object with populated fields
    const violationDoc = await Violation.findById(violation._id)
      .populate("vehicleId", "brand model plateNumber color category")
      .populate("customerId", "name phone licenseNumber")
      .populate("bookingId", "bookingNumber")
      .lean();

    revalidatePath("/rental/violations");

    return {
      success: true,
      message: "تم إضافة المخالفة بنجاح",
      data: JSON.parse(JSON.stringify(violationDoc)),
    };
  } catch (error) {
    console.error("Create violation error:", error);
    return {
      success: false,
      message: "فشل في إضافة المخالفة",
    };
  }
}

/**
 * Get all violations with filters
 */
export async function getViolations(filters?: {
  type?: string;
  status?: string;
  vehicleId?: string;
  customerId?: string;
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

    if (filters?.type) {
      query.type = filters.type;
    }

    if (filters?.status) {
      query.status = filters.status;
    }

    if (filters?.vehicleId) {
      query.vehicleId = new mongoose.Types.ObjectId(filters.vehicleId);
    }

    if (filters?.customerId) {
      query.customerId = new mongoose.Types.ObjectId(filters.customerId);
    }

    if (filters?.startDate || filters?.endDate) {
      query.date = {};
      if (filters.startDate) {
        query.date.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        query.date.$lte = new Date(filters.endDate);
      }
    }

    const [violations, total] = await Promise.all([
      Violation.find(query)
        .populate("vehicleId", "brand model plateNumber color category")
        .populate("customerId", "name phone licenseNumber")
        .populate("bookingId", "bookingNumber")
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Violation.countDocuments(query),
    ]);

    return {
      success: true,
      data: violations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get violations error:", error);
    return {
      success: false,
      message: "فشل في جلب المخالفات",
    };
  }
}

/**
 * Get single violation by ID
 */
export async function getViolation(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const violation = await Violation.findOne({
      _id: id,
      tenantId,
    })
      .populate("vehicleId", "brand model plateNumber color category")
      .populate("customerId", "name phone licenseNumber")
      .populate("bookingId")
      .lean();

    if (!violation) {
      return {
        success: false,
        message: "المخالفة غير موجودة",
      };
    }

    return {
      success: true,
      data: violation,
    };
  } catch (error) {
    console.error("Get violation error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات المخالفة",
    };
  }
}

/**
 * Update violation
 */
export async function updateViolation(
  id: string,
  data: Partial<ViolationData>
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const violation = await Violation.findOne({ _id: id, tenantId });

    if (!violation) {
      return {
        success: false,
        message: "المخالفة غير موجودة",
      };
    }

    const oldData = violation.toObject();
    Object.assign(violation, data);
    if (data.vehicleId) {
      violation.vehicleId = new mongoose.Types.ObjectId(data.vehicleId);
    }
    if (data.customerId) {
      violation.customerId = new mongoose.Types.ObjectId(data.customerId);
    }
    if (data.bookingId) {
      violation.bookingId = new mongoose.Types.ObjectId(data.bookingId);
    }
    await violation.save();

    await createAuditLog({
      action: "update",
      entity: "Violation",
      entityId: violation._id,
      changes: { old: oldData, new: violation.toObject() },
    });

    // Fetch the updated violation as a plain object with populated fields
    const violationDoc = await Violation.findById(violation._id)
      .populate("vehicleId", "brand model plateNumber color category")
      .populate("customerId", "name phone licenseNumber")
      .populate("bookingId", "bookingNumber")
      .lean();

    revalidatePath("/rental/violations");

    return {
      success: true,
      message: "تم تحديث المخالفة بنجاح",
      data: JSON.parse(JSON.stringify(violationDoc)),
    };
  } catch (error) {
    console.error("Update violation error:", error);
    return {
      success: false,
      message: "فشل في تحديث المخالفة",
    };
  }
}

/**
 * Update violation status
 */
export async function updateViolationStatus(
  id: string,
  status: "pending" | "paid" | "disputed"
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const violation = await Violation.findOne({ _id: id, tenantId });

    if (!violation) {
      return {
        success: false,
        message: "المخالفة غير موجودة",
      };
    }

    violation.status = status;
    await violation.save();

    await createAuditLog({
      action: "update_status",
      entity: "Violation",
      entityId: violation._id,
      changes: { status },
    });

    // Fetch the updated violation as a plain object with populated fields
    const violationDoc = await Violation.findById(violation._id)
      .populate("vehicleId", "brand model plateNumber color category")
      .populate("customerId", "name phone licenseNumber")
      .populate("bookingId", "bookingNumber")
      .lean();

    revalidatePath("/rental/violations");

    return {
      success: true,
      message: "تم تحديث حالة المخالفة بنجاح",
      data: JSON.parse(JSON.stringify(violationDoc)),
    };
  } catch (error) {
    console.error("Update violation status error:", error);
    return {
      success: false,
      message: "فشل في تحديث حالة المخالفة",
    };
  }
}

/**
 * Delete violation
 */
export async function deleteViolation(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const violation = await Violation.findOne({ _id: id, tenantId });

    if (!violation) {
      return {
        success: false,
        message: "المخالفة غير موجودة",
      };
    }

    await Violation.findByIdAndDelete(id);

    await createAuditLog({
      action: "delete",
      entity: "Violation",
      entityId: id,
    });

    revalidatePath("/rental/violations");

    return {
      success: true,
      message: "تم حذف المخالفة بنجاح",
    };
  } catch (error) {
    console.error("Delete violation error:", error);
    return {
      success: false,
      message: "فشل في حذف المخالفة",
    };
  }
}

/**
 * Get violation statistics
 */
export async function getViolationStats() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const [total, pending, paid, disputed] = await Promise.all([
      Violation.countDocuments({ tenantId }),
      Violation.countDocuments({ tenantId, status: "pending" }),
      Violation.countDocuments({ tenantId, status: "paid" }),
      Violation.countDocuments({ tenantId, status: "disputed" }),
    ]);

    // Calculate total fines
    const finesResult = await Violation.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$fine" },
          paid: {
            $sum: {
              $cond: [{ $eq: ["$status", "paid"] }, "$fine", 0],
            },
          },
          pending: {
            $sum: {
              $cond: [{ $eq: ["$status", "pending"] }, "$fine", 0],
            },
          },
        },
      },
    ]);

    // Count by type
    const byType = await Violation.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
        },
      },
      {
        $group: {
          _id: "$type",
          count: { $sum: 1 },
          totalFine: { $sum: "$fine" },
        },
      },
    ]);

    return {
      success: true,
      data: {
        total,
        pending,
        paid,
        disputed,
        totalFines: finesResult[0]?.total || 0,
        paidFines: finesResult[0]?.paid || 0,
        pendingFines: finesResult[0]?.pending || 0,
        byType,
      },
    };
  } catch (error) {
    console.error("Get violation stats error:", error);
    return {
      success: false,
      message: "فشل في جلب الإحصائيات",
    };
  }
}
