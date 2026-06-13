"use server";

import { connectToDatabase } from "@/lib/mongo";
import { checkRole } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Transaction from "@/models/Transaction";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

interface TransactionData {
  name: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  date: Date | string;
  description?: string;
  tenantId?: string;
}

/**
 * Create a new transaction (Admin only)
 */
export async function createTransaction(data: TransactionData) {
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

    // Validation
    if (
      !data.name ||
      !data.type ||
      !data.category ||
      !data.amount ||
      !data.date
    ) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    const transaction = await Transaction.create({
      ...data,
      date: new Date(data.date),
      tenantId: data.tenantId
        ? new mongoose.Types.ObjectId(data.tenantId)
        : undefined,
    });

    await createAuditLog({
      action: "create",
      entity: "Transaction",
      entityId: transaction._id,
      changes: data,
    });

    // Fetch the created transaction as a plain object
    const transactionDoc = await Transaction.findById(transaction._id)
      .populate("tenantId", "name")
      .lean();

    revalidatePath("/admin/finance");

    return {
      success: true,
      message: "تم إنشاء المعاملة بنجاح",
      data: JSON.parse(JSON.stringify(transactionDoc)),
    };
  } catch (error) {
    console.error("Create transaction error:", error);
    return {
      success: false,
      message: "فشل في إنشاء المعاملة",
    };
  }
}

/**
 * Get all transactions (Admin only)
 */
export async function getTransactions(filters?: {
  type?: "income" | "expense";
  category?: string;
  tenantId?: string;
  startDate?: Date | string;
  endDate?: Date | string;
  includeDeleted?: boolean;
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

    // Only filter by isActive if includeDeleted is not true
    if (!filters?.includeDeleted) {
      query.isActive = true;
    }

    if (filters?.type) {
      query.type = filters.type;
    }

    if (filters?.category) {
      query.category = filters.category;
    }

    if (filters?.tenantId) {
      query.tenantId = new mongoose.Types.ObjectId(filters.tenantId);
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

    const [transactions, total] = await Promise.all([
      Transaction.find(query)
        .populate("tenantId", "name")
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Transaction.countDocuments(query),
    ]);

    return {
      success: true,
      data: transactions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get transactions error:", error);
    return {
      success: false,
      message: "فشل في جلب المعاملات",
    };
  }
}

/**
 * Get single transaction (Admin only)
 */
export async function getTransaction(id: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const transaction = await Transaction.findById(id)
      .populate("tenantId", "name")
      .lean();

    if (!transaction) {
      return {
        success: false,
        message: "المعاملة غير موجودة",
      };
    }

    return {
      success: true,
      data: transaction,
    };
  } catch (error) {
    console.error("Get transaction error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات المعاملة",
    };
  }
}

/**
 * Update transaction (Admin only)
 */
export async function updateTransaction(
  id: string,
  data: Partial<TransactionData>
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

    const transaction = await Transaction.findById(id);

    if (!transaction) {
      return {
        success: false,
        message: "المعاملة غير موجودة",
      };
    }

    const oldData = transaction.toObject();

    // Update fields
    if (data.name) transaction.name = data.name;
    if (data.type) transaction.type = data.type;
    if (data.category) transaction.category = data.category;
    if (data.amount !== undefined) transaction.amount = data.amount;
    if (data.date) transaction.date = new Date(data.date);
    if (data.description !== undefined)
      transaction.description = data.description;
    if (data.tenantId !== undefined) {
      transaction.tenantId = data.tenantId
        ? new mongoose.Types.ObjectId(data.tenantId)
        : undefined;
    }

    await transaction.save();

    await createAuditLog({
      action: "update",
      entity: "Transaction",
      entityId: transaction._id,
      changes: { old: oldData, new: transaction.toObject() },
    });

    // Fetch the updated transaction as a plain object
    const transactionDoc = await Transaction.findById(transaction._id)
      .populate("tenantId", "name")
      .lean();

    revalidatePath("/admin/finance");

    return {
      success: true,
      message: "تم تحديث المعاملة بنجاح",
      data: JSON.parse(JSON.stringify(transactionDoc)),
    };
  } catch (error) {
    console.error("Update transaction error:", error);
    return {
      success: false,
      message: "فشل في تحديث المعاملة",
    };
  }
}

/**
 * Delete transaction (Admin only) - Soft delete
 */
export async function deleteTransaction(id: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const transaction = await Transaction.findById(id);

    if (!transaction) {
      return {
        success: false,
        message: "المعاملة غير موجودة",
      };
    }

    // Soft delete
    transaction.isActive = false;
    await transaction.save();

    await createAuditLog({
      action: "delete",
      entity: "Transaction",
      entityId: id,
    });

    revalidatePath("/admin/finance");

    return {
      success: true,
      message: "تم حذف المعاملة بنجاح",
    };
  } catch (error) {
    console.error("Delete transaction error:", error);
    return {
      success: false,
      message: "فشل في حذف المعاملة",
    };
  }
}

/**
 * Restore transaction (Admin only)
 */
export async function restoreTransaction(id: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const transaction = await Transaction.findById(id);

    if (!transaction) {
      return {
        success: false,
        message: "المعاملة غير موجودة",
      };
    }

    if (transaction.isActive) {
      return {
        success: false,
        message: "هذه المعاملة نشطة بالفعل",
      };
    }

    // Restore transaction
    transaction.isActive = true;
    await transaction.save();

    await createAuditLog({
      action: "restore",
      entity: "Transaction",
      entityId: transaction._id,
      changes: { isActive: "false -> true" },
    });

    // Fetch the restored transaction as a plain object
    const transactionDoc = await Transaction.findById(transaction._id)
      .populate("tenantId", "name")
      .lean();

    revalidatePath("/admin/finance");

    return {
      success: true,
      message: "تم استعادة المعاملة بنجاح",
      data: JSON.parse(JSON.stringify(transactionDoc)),
    };
  } catch (error) {
    console.error("Restore transaction error:", error);
    return {
      success: false,
      message: "فشل في استعادة المعاملة",
    };
  }
}
