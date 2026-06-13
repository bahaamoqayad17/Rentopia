"use server";

import { connectToDatabase } from "@/lib/mongo";
import { checkRole, getTenantId } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Tenant from "@/models/Tenant";
import User from "@/models/User";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import Vehicle from "@/models/Vehicle";

interface TenantData {
  name: string;
  email: string;
  commercial_number: string;
  tax_number?: string;
  id_number?: string;
  bank_iban?: string;
  bank_name?: string;
  subscription_plan?: string;
  max_vehicles?: number;
  max_users?: number;
  documents?: string[];
}

/**
 * Create a new tenant (Admin only)
 */
export async function createTenant(data: TenantData) {
  try {
    await connectToDatabase();

    // Check if user is admin
    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    if (!data.name || !data.email || !data.commercial_number) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    // Check if commercial number already exists
    const existing = await Tenant.findOne({
      commercial_number: data.commercial_number,
    });

    if (existing) {
      return {
        success: false,
        message: "الرقم التجاري موجود بالفعل",
      };
    }

    const tenant = await Tenant.create({
      ...data,
      subscription_status: "active",
      subscription_start_date: new Date(),
      max_vehicles: data.max_vehicles || 0,
      max_users: data.max_users || 0,
      documents: data.documents || [],
    });

    await createAuditLog({
      action: "create",
      entity: "Tenant",
      entityId: tenant._id,
      changes: data,
    });

    // Fetch the created tenant as a plain object
    const tenantDoc = await Tenant.findById(tenant._id).lean();

    revalidatePath("/admin/tenants");

    return {
      success: true,
      message: "تم إنشاء المكتب بنجاح",
      data: JSON.parse(JSON.stringify(tenantDoc)),
    };
  } catch (error) {
    console.error("Create tenant error:", error);
    return {
      success: false,
      message: "فشل في إنشاء المكتب",
    };
  }
}

/**
 * Get all tenants (Admin only)
 */
export async function getTenants(filters?: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 50;
    const skip = (page - 1) * limit;

    const query: any = {};

    if (filters?.status) {
      query.subscription_status = filters.status;
    }

    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: "i" } },
        { email: { $regex: filters.search, $options: "i" } },
        { commercial_number: { $regex: filters.search, $options: "i" } },
      ];
    }

    const [tenants, total] = await Promise.all([
      Tenant.find(query)
        .populate("subscription_plan", "name price")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Tenant.countDocuments(query),
    ]);

    // Get user and vehicle counts for each tenant
    const tenantIds = tenants.map((t) => t._id);
    const [userCounts, vehicleCounts] = await Promise.all([
      User.aggregate([
        {
          $match: {
            tenantId: { $in: tenantIds },
          },
        },
        {
          $group: {
            _id: "$tenantId",
            count: { $sum: 1 },
          },
        },
      ]),
      Vehicle.aggregate([
        {
          $match: {
            tenantId: { $in: tenantIds },
          },
        },
        {
          $group: {
            _id: "$tenantId",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const userCountMap = new Map(
      userCounts.map((uc) => [uc._id.toString(), uc.count])
    );
    const vehicleCountMap = new Map(
      vehicleCounts.map((vc) => [vc._id.toString(), vc.count])
    );

    const tenantsWithCounts = tenants.map((tenant: any) => ({
      ...tenant,
      _id: tenant._id.toString(),
      currentUsers: userCountMap.get(tenant._id.toString()) || 0,
      currentVehicles: vehicleCountMap.get(tenant._id.toString()) || 0,
    }));

    // Serialize to plain objects to ensure compatibility with Next.js client components
    const serializedTenants = JSON.parse(JSON.stringify(tenantsWithCounts));

    return {
      success: true,
      data: serializedTenants,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get tenants error:", error);
    return {
      success: false,
      message: "فشل في جلب المكاتب",
    };
  }
}

/**
 * Get single tenant (Admin only)
 */
export async function getTenant(id: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const tenant = await Tenant.findById(id)
      .populate("subscription_plan")
      .lean();

    if (!tenant) {
      return {
        success: false,
        message: "المكتب غير موجود",
      };
    }

    // Get statistics
    const Vehicle = (await import("@/models/Vehicle")).default;
    const Booking = (await import("@/models/Booking")).default;

    const [userCount, vehicleCount, bookingCount] = await Promise.all([
      User.countDocuments({ tenantId: id }),
      Vehicle.countDocuments({ tenantId: id }),
      Booking.countDocuments({ tenantId: id }),
    ]);

    const tenantWithStats = {
      ...tenant,
      _id: (tenant as any)._id.toString(),
      currentUsers: userCount,
      currentVehicles: vehicleCount,
      totalBookings: bookingCount,
    };

    // Serialize to plain objects
    const serializedTenant = JSON.parse(JSON.stringify(tenantWithStats));

    return {
      success: true,
      data: serializedTenant,
    };
  } catch (error) {
    console.error("Get tenant error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات المكتب",
    };
  }
}

/**
 * Update tenant (Admin only)
 */
export async function updateTenant(id: string, data: Partial<TenantData>) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const tenant = await Tenant.findById(id);

    if (!tenant) {
      return {
        success: false,
        message: "المكتب غير موجود",
      };
    }

    // Check commercial number uniqueness if changing
    if (
      data.commercial_number &&
      data.commercial_number !== tenant.commercial_number
    ) {
      const existing = await Tenant.findOne({
        commercial_number: data.commercial_number,
        _id: { $ne: id },
      });
      if (existing) {
        return {
          success: false,
          message: "الرقم التجاري موجود بالفعل",
        };
      }
    }

    const oldData = tenant.toObject();
    Object.assign(tenant, data);
    if (data.subscription_plan) {
      tenant.subscription_plan = new mongoose.Types.ObjectId(
        data.subscription_plan
      );
    }
    await tenant.save();

    await createAuditLog({
      action: "update",
      entity: "Tenant",
      entityId: tenant._id,
      changes: { old: oldData, new: tenant.toObject() },
    });

    // Fetch the updated tenant as a plain object
    const tenantDoc = await Tenant.findById(tenant._id).lean();

    revalidatePath("/admin/tenants");

    return {
      success: true,
      message: "تم تحديث المكتب بنجاح",
      data: JSON.parse(JSON.stringify(tenantDoc)),
    };
  } catch (error) {
    console.error("Update tenant error:", error);
    return {
      success: false,
      message: "فشل في تحديث المكتب",
    };
  }
}

/**
 * Update tenant subscription status (Admin only)
 */
export async function updateTenantStatus(
  id: string,
  status: "active" | "suspended" | "cancelled"
) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const tenant = await Tenant.findById(id);

    if (!tenant) {
      return {
        success: false,
        message: "المكتب غير موجود",
      };
    }

    tenant.subscription_status = status;
    tenant.isActive = status === "active";
    await tenant.save();

    await createAuditLog({
      action: "update_status",
      entity: "Tenant",
      entityId: tenant._id,
      changes: { status },
    });

    // Fetch the updated tenant as a plain object
    const tenantDoc = await Tenant.findById(tenant._id).lean();

    revalidatePath("/admin/tenants");

    return {
      success: true,
      message: "تم تحديث حالة المكتب بنجاح",
      data: JSON.parse(JSON.stringify(tenantDoc)),
    };
  } catch (error) {
    console.error("Update tenant status error:", error);
    return {
      success: false,
      message: "فشل في تحديث حالة المكتب",
    };
  }
}

/**
 * Delete tenant (Admin only)
 */
export async function deleteTenant(id: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const tenant = await Tenant.findById(id);

    if (!tenant) {
      return {
        success: false,
        message: "المكتب غير موجود",
      };
    }

    // Check if tenant has users or vehicles
    const [userCount, vehicleCount] = await Promise.all([
      User.countDocuments({ tenantId: id }),
      Vehicle.countDocuments({ tenantId: id }),
    ]);

    if (userCount > 0 || vehicleCount > 0) {
      return {
        success: false,
        message: `لا يمكن حذف المكتب لوجود ${userCount} مستخدم و ${vehicleCount} سيارة`,
      };
    }

    // Soft delete
    tenant.isActive = false;
    tenant.subscription_status = "cancelled";
    await tenant.save();

    await createAuditLog({
      action: "delete",
      entity: "Tenant",
      entityId: id,
    });

    revalidatePath("/admin/tenants");

    return {
      success: true,
      message: "تم حذف المكتب بنجاح",
    };
  } catch (error) {
    console.error("Delete tenant error:", error);
    return {
      success: false,
      message: "فشل في حذف المكتب",
    };
  }
}

/**
 * Restore tenant (change isActive from false to true)
 */
export async function restoreTenant(id: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const tenant = await Tenant.findById(id);

    if (!tenant) {
      return {
        success: false,
        message: "المكتب غير موجود",
      };
    }

    // Check if tenant is already active
    if (tenant.isActive) {
      return {
        success: false,
        message: "هذا المكتب نشط بالفعل",
      };
    }

    // Restore tenant - change isActive to true
    tenant.isActive = true;
    // Keep subscription_status as is (don't auto-restore subscription)
    await tenant.save();

    await createAuditLog({
      action: "restore",
      entity: "Tenant",
      entityId: tenant._id,
      changes: { isActive: "false -> true" },
    });

    revalidatePath("/admin/tenants");

    return {
      success: true,
      message: "تم استعادة المكتب بنجاح",
      data: JSON.parse(JSON.stringify(tenant)),
    };
  } catch (error) {
    console.error("Restore tenant error:", error);
    return {
      success: false,
      message: "فشل في استعادة المكتب",
    };
  }
}

/**
 * Update tenant settings (for rental users - their own tenant)
 */
export async function updateTenantSettings(
  id: string,
  data: Partial<{
    name: string;
    email: string;
    phone?: string;
    address?: string;
    commercial_number?: string;
    tax_number?: string;
  }>
) {
  try {
    await connectToDatabase();
    const tenantId = await getTenantId();

    if (!tenantId || tenantId.toString() !== id) {
      return {
        success: false,
        message: "ليس لديك صلاحية لتعديل هذا المكتب",
      };
    }

    const tenant = await Tenant.findById(id);

    if (!tenant) {
      return {
        success: false,
        message: "المكتب غير موجود",
      };
    }

    // Only allow updating specific fields
    if (data.name) tenant.name = data.name;
    if (data.email) tenant.email = data.email;
    if (data.phone !== undefined) tenant.phone = data.phone;
    if (data.address !== undefined) tenant.address = data.address;
    if (data.commercial_number !== undefined)
      tenant.commercial_number = data.commercial_number;
    if (data.tax_number !== undefined) tenant.tax_number = data.tax_number;

    await tenant.save();

    await createAuditLog({
      action: "update",
      entity: "Tenant",
      entityId: tenant._id,
      changes: data,
    });

    // Fetch the updated tenant as a plain object
    const tenantDoc = await Tenant.findById(tenant._id).lean();

    revalidatePath("/rental/settings");

    return {
      success: true,
      message: "تم تحديث الإعدادات بنجاح",
      data: JSON.parse(JSON.stringify(tenantDoc)),
    };
  } catch (error) {
    console.error("Update tenant settings error:", error);
    return {
      success: false,
      message: "فشل في تحديث الإعدادات",
    };
  }
}
