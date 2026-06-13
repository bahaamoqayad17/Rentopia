"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant, getUserId } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Maintenance from "@/models/Maintenance";
import Vehicle from "@/models/Vehicle";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

interface MaintenanceData {
  vehicleId: string;
  type: "routine" | "repair" | "emergency";
  description?: string;
  cost: number;
  date?: Date;
  workshop?: string;
  nextServiceDate?: Date;
  mileage?: number;
  documents?: string[];
}

/**
 * Create a new maintenance record
 */
export async function createMaintenance(data: MaintenanceData) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    if (!data.vehicleId || !data.type || data.cost === undefined) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    // Verify vehicle exists and belongs to tenant
    const vehicle = await Vehicle.findOne({
      _id: data.vehicleId,
      tenantId,
    });

    if (!vehicle) {
      return {
        success: false,
        message: "السيارة غير موجودة",
      };
    }

    const maintenance = await Maintenance.create({
      ...data,
      tenantId,
      vehicleId: new mongoose.Types.ObjectId(data.vehicleId),
      date: data.date || new Date(),
      documents: data.documents || [],
    });

    // Update vehicle's last maintenance date
    vehicle.lastMaintenanceDate = maintenance.date;
    if (data.nextServiceDate) {
      vehicle.nextMaintenanceDate = data.nextServiceDate;
    }
    await vehicle.save();

    await createAuditLog({
      action: "create",
      entity: "Maintenance",
      entityId: maintenance._id,
      changes: data,
    });

    // Fetch the created maintenance record as a plain object with populated fields
    const maintenanceDoc = await Maintenance.findById(maintenance._id)
      .populate("vehicleId", "brand model plateNumber")
      .lean();

    revalidatePath("/rental/maintenance");

    return {
      success: true,
      message: "تم إضافة سجل الصيانة بنجاح",
      data: JSON.parse(JSON.stringify(maintenanceDoc)),
    };
  } catch (error) {
    console.error("Create maintenance error:", error);
    return {
      success: false,
      message: "فشل في إضافة سجل الصيانة",
    };
  }
}

/**
 * Get all maintenance records with filters
 */
export async function getMaintenanceRecords(filters?: {
  vehicleId?: string;
  type?: string;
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

    if (filters?.vehicleId) {
      query.vehicleId = new mongoose.Types.ObjectId(filters.vehicleId);
    }

    if (filters?.type) {
      query.type = filters.type;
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

    const [records, total] = await Promise.all([
      Maintenance.find(query)
        .populate("vehicleId", "brand model plateNumber")
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Maintenance.countDocuments(query),
    ]);

    return {
      success: true,
      data: records,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get maintenance records error:", error);
    return {
      success: false,
      message: "فشل في جلب سجلات الصيانة",
    };
  }
}

/**
 * Get single maintenance record by ID
 */
export async function getMaintenanceRecord(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const record = await Maintenance.findOne({
      _id: id,
      tenantId,
    })
      .populate("vehicleId")
      .lean();

    if (!record) {
      return {
        success: false,
        message: "سجل الصيانة غير موجود",
      };
    }

    return {
      success: true,
      data: record,
    };
  } catch (error) {
    console.error("Get maintenance record error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات سجل الصيانة",
    };
  }
}

/**
 * Update maintenance record
 */
export async function updateMaintenanceRecord(
  id: string,
  data: Partial<MaintenanceData>
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const record = await Maintenance.findOne({ _id: id, tenantId });

    if (!record) {
      return {
        success: false,
        message: "سجل الصيانة غير موجود",
      };
    }

    const oldData = record.toObject();
    Object.assign(record, data);
    if (data.vehicleId) {
      record.vehicleId = new mongoose.Types.ObjectId(data.vehicleId);
    }
    await record.save();

    // Update vehicle maintenance dates if changed
    if (data.nextServiceDate) {
      await Vehicle.findByIdAndUpdate(record.vehicleId, {
        nextMaintenanceDate: data.nextServiceDate,
      });
    }

    await createAuditLog({
      action: "update",
      entity: "Maintenance",
      entityId: record._id,
      changes: { old: oldData, new: record.toObject() },
    });

    // Fetch the updated maintenance record as a plain object with populated fields
    const maintenanceDoc = await Maintenance.findById(record._id)
      .populate("vehicleId", "brand model plateNumber")
      .lean();

    revalidatePath("/rental/maintenance");

    return {
      success: true,
      message: "تم تحديث سجل الصيانة بنجاح",
      data: JSON.parse(JSON.stringify(maintenanceDoc)),
    };
  } catch (error) {
    console.error("Update maintenance record error:", error);
    return {
      success: false,
      message: "فشل في تحديث سجل الصيانة",
    };
  }
}

/**
 * Delete maintenance record
 */
export async function deleteMaintenanceRecord(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const record = await Maintenance.findOne({ _id: id, tenantId });

    if (!record) {
      return {
        success: false,
        message: "سجل الصيانة غير موجود",
      };
    }

    await Maintenance.findByIdAndDelete(id);

    await createAuditLog({
      action: "delete",
      entity: "Maintenance",
      entityId: id,
    });

    revalidatePath("/rental/maintenance");

    return {
      success: true,
      message: "تم حذف سجل الصيانة بنجاح",
    };
  } catch (error) {
    console.error("Delete maintenance record error:", error);
    return {
      success: false,
      message: "فشل في حذف سجل الصيانة",
    };
  }
}

/**
 * Get vehicles needing maintenance
 */
export async function getVehiclesNeedingMaintenance(days?: number) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const daysThreshold = days || 7;
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);

    const vehicles = await Vehicle.find({
      tenantId,
      nextMaintenanceDate: { $lte: thresholdDate },
      status: { $ne: "maintenance" },
    })
      .select("brand model plateNumber nextMaintenanceDate")
      .sort({ nextMaintenanceDate: 1 })
      .lean();

    // Separate overdue and upcoming
    const now = new Date();
    const overdue = vehicles.filter(
      (v) => v.nextMaintenanceDate && new Date(v.nextMaintenanceDate) < now
    );
    const upcoming = vehicles.filter(
      (v) => v.nextMaintenanceDate && new Date(v.nextMaintenanceDate) >= now
    );

    return {
      success: true,
      data: {
        overdue,
        upcoming,
        total: vehicles.length,
      },
    };
  } catch (error) {
    console.error("Get vehicles needing maintenance error:", error);
    return {
      success: false,
      message: "فشل في جلب السيارات التي تحتاج صيانة",
    };
  }
}

/**
 * Get maintenance statistics
 */
export async function getMaintenanceStats() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const [total, routine, repair, emergency, totalCost] = await Promise.all([
      Maintenance.countDocuments({ tenantId }),
      Maintenance.countDocuments({ tenantId, type: "routine" }),
      Maintenance.countDocuments({ tenantId, type: "repair" }),
      Maintenance.countDocuments({ tenantId, type: "emergency" }),
      Maintenance.aggregate([
        {
          $match: {
            tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$cost" },
          },
        },
      ]),
    ]);

    // Get maintenance cost by month for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyCost = await Maintenance.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          date: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
          },
          total: { $sum: "$cost" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    return {
      success: true,
      data: {
        total,
        routine,
        repair,
        emergency,
        totalCost: totalCost[0]?.total || 0,
        monthlyCost,
      },
    };
  } catch (error) {
    console.error("Get maintenance stats error:", error);
    return {
      success: false,
      message: "فشل في جلب الإحصائيات",
    };
  }
}

