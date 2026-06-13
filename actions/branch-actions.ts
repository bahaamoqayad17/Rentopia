"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Branch from "@/models/Branch";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

interface BranchData {
  name: string;
  city?: string;
  address?: string;
  phone?: string;
  manager?: string;
}

/**
 * Create a new branch
 */
export async function createBranch(data: BranchData) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    if (!data.name) {
      return {
        success: false,
        message: "الرجاء إدخال اسم الفرع",
      };
    }

    // Check if branch name exists for this tenant
    const existing = await Branch.findOne({
      tenantId,
      name: data.name,
    });

    if (existing) {
      return {
        success: false,
        message: "اسم الفرع موجود بالفعل",
      };
    }

    const branch = await Branch.create({
      ...data,
      tenantId,
      manager: data.manager
        ? new mongoose.Types.ObjectId(data.manager)
        : undefined,
      vehiclesCount: 0,
    });

    await createAuditLog({
      action: "create",
      entity: "Branch",
      entityId: branch._id,
      changes: data,
    });

    // Fetch the created branch as a plain object with populated fields
    const branchDoc = await Branch.findById(branch._id)
      .populate("manager", "name email")
      .lean();

    revalidatePath("/rental/branches");

    return {
      success: true,
      message: "تم إضافة الفرع بنجاح",
      data: JSON.parse(JSON.stringify(branchDoc)),
    };
  } catch (error) {
    console.error("Create branch error:", error);
    return {
      success: false,
      message: "فشل في إضافة الفرع",
    };
  }
}

/**
 * Get all branches
 */
export async function getBranches() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const branches = await Branch.find({ tenantId })
      .populate("manager", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: branches,
    };
  } catch (error) {
    console.error("Get branches error:", error);
    return {
      success: false,
      message: "فشل في جلب الفروع",
    };
  }
}

/**
 * Get single branch by ID
 */
export async function getBranch(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const branch = await Branch.findOne({
      _id: id,
      tenantId,
    })
      .populate("manager", "name email phone")
      .lean();

    if (!branch) {
      return {
        success: false,
        message: "الفرع غير موجود",
      };
    }

    return {
      success: true,
      data: branch,
    };
  } catch (error) {
    console.error("Get branch error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات الفرع",
    };
  }
}

/**
 * Update branch
 */
export async function updateBranch(id: string, data: Partial<BranchData>) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const branch = await Branch.findOne({ _id: id, tenantId });

    if (!branch) {
      return {
        success: false,
        message: "الفرع غير موجود",
      };
    }

    // Check name uniqueness if changing
    if (data.name && data.name !== branch.name) {
      const existing = await Branch.findOne({
        tenantId,
        name: data.name,
        _id: { $ne: id },
      });
      if (existing) {
        return {
          success: false,
          message: "اسم الفرع موجود بالفعل",
        };
      }
    }

    const oldData = branch.toObject();
    Object.assign(branch, data);
    if (data.manager) {
      branch.manager = new mongoose.Types.ObjectId(data.manager);
    }
    await branch.save();

    await createAuditLog({
      action: "update",
      entity: "Branch",
      entityId: branch._id,
      changes: { old: oldData, new: branch.toObject() },
    });

    // Fetch the updated branch as a plain object with populated fields
    const branchDoc = await Branch.findById(branch._id)
      .populate("manager", "name email")
      .lean();

    revalidatePath("/rental/branches");

    return {
      success: true,
      message: "تم تحديث الفرع بنجاح",
      data: JSON.parse(JSON.stringify(branchDoc)),
    };
  } catch (error) {
    console.error("Update branch error:", error);
    return {
      success: false,
      message: "فشل في تحديث الفرع",
    };
  }
}

/**
 * Delete branch (soft delete)
 */
export async function deleteBranch(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const branch = await Branch.findOne({ _id: id, tenantId });

    if (!branch) {
      return {
        success: false,
        message: "الفرع غير موجود",
      };
    }

    // Check if branch has vehicles
    const Vehicle = (await import("@/models/Vehicle")).default;
    const vehicleCount = await Vehicle.countDocuments({
      tenantId,
      branchId: id,
    });

    if (vehicleCount > 0) {
      return {
        success: false,
        message: `لا يمكن حذف الفرع لوجود ${vehicleCount} سيارة به`,
      };
    }

    branch.isActive = false;
    await branch.save();

    await createAuditLog({
      action: "delete",
      entity: "Branch",
      entityId: branch._id,
    });

    revalidatePath("/rental/branches");

    return {
      success: true,
      message: "تم حذف الفرع بنجاح",
    };
  } catch (error) {
    console.error("Delete branch error:", error);
    return {
      success: false,
      message: "فشل في حذف الفرع",
    };
  }
}

/**
 * Restore branch (change isActive from false to true)
 */
export async function restoreBranch(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const branch = await Branch.findOne({ _id: id, tenantId });

    if (!branch) {
      return {
        success: false,
        message: "الفرع غير موجود",
      };
    }

    // Check if branch is already active
    if (branch.isActive) {
      return {
        success: false,
        message: "هذا الفرع نشط بالفعل",
      };
    }

    // Restore branch - change isActive to true
    branch.isActive = true;
    await branch.save();

    await createAuditLog({
      action: "restore",
      entity: "Branch",
      entityId: branch._id,
      changes: { isActive: "false -> true" },
    });

    // Fetch the updated branch as a plain object with populated fields
    const branchDoc = await Branch.findById(branch._id)
      .populate("manager", "name email")
      .lean();

    revalidatePath("/rental/branches");

    return {
      success: true,
      message: "تم استعادة الفرع بنجاح",
      data: JSON.parse(JSON.stringify(branchDoc)),
    };
  } catch (error) {
    console.error("Restore branch error:", error);
    return {
      success: false,
      message: "فشل في استعادة الفرع",
    };
  }
}

