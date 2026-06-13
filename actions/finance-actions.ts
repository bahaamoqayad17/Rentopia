"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Expense from "@/models/Expense";
import Booking from "@/models/Booking";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

interface ExpenseData {
  type?: string;
  description: string;
  amount: number;
  date?: Date;
  category:
    | "maintenance"
    | "salary"
    | "insurance"
    | "fuel"
    | "rent"
    | "subscription"
    | "utilities"
    | "other";
  expenseType?: "fixed" | "variable";
  recurring?: boolean;
  recurringFrequency?: "monthly" | "quarterly" | "yearly";
  employeeId?: string;
  branchId?: string;
  invoice?: string;
}

/**
 * Create a new expense
 */
export async function createExpense(data: ExpenseData) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    if (!data.description || data.amount === undefined || !data.category) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    const expense = await Expense.create({
      ...data,
      tenantId,
      date: data.date || new Date(),
      expenseType: data.expenseType || "variable",
      recurring: data.recurring || false,
      employeeId: data.employeeId
        ? new mongoose.Types.ObjectId(data.employeeId)
        : undefined,
      branchId: data.branchId
        ? new mongoose.Types.ObjectId(data.branchId)
        : undefined,
    });

    await createAuditLog({
      action: "create",
      entity: "Expense",
      entityId: expense._id,
      changes: data,
    });

    // Fetch the created expense as a plain object with populated fields
    const expenseDoc = await Expense.findById(expense._id)
      .populate("employeeId", "name")
      .populate("branchId", "name")
      .lean();

    revalidatePath("/rental/finance");

    return {
      success: true,
      message: "تم إضافة المصروف بنجاح",
      data: JSON.parse(JSON.stringify(expenseDoc)),
    };
  } catch (error) {
    console.error("Create expense error:", error);
    return {
      success: false,
      message: "فشل في إضافة المصروف",
    };
  }
}

/**
 * Get all expenses with filters
 */
export async function getExpenses(filters?: {
  category?: string;
  expenseType?: string;
  startDate?: Date;
  endDate?: Date;
  branchId?: string;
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

    if (filters?.category) {
      query.category = filters.category;
    }

    if (filters?.expenseType) {
      query.expenseType = filters.expenseType;
    }

    if (filters?.branchId) {
      query.branchId = new mongoose.Types.ObjectId(filters.branchId);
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

    const [expenses, total] = await Promise.all([
      Expense.find(query)
        .populate("employeeId", "name")
        .populate("branchId", "name")
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Expense.countDocuments(query),
    ]);

    return {
      success: true,
      data: expenses,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get expenses error:", error);
    return {
      success: false,
      message: "فشل في جلب المصروفات",
    };
  }
}

/**
 * Get single expense by ID
 */
export async function getExpense(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const expense = await Expense.findOne({
      _id: id,
      tenantId,
    })
      .populate("employeeId")
      .populate("branchId")
      .lean();

    if (!expense) {
      return {
        success: false,
        message: "المصروف غير موجود",
      };
    }

    return {
      success: true,
      data: expense,
    };
  } catch (error) {
    console.error("Get expense error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات المصروف",
    };
  }
}

/**
 * Update expense
 */
export async function updateExpense(id: string, data: Partial<ExpenseData>) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const expense = await Expense.findOne({ _id: id, tenantId });

    if (!expense) {
      return {
        success: false,
        message: "المصروف غير موجود",
      };
    }

    const oldData = expense.toObject();
    Object.assign(expense, data);
    if (data.employeeId) {
      expense.employeeId = new mongoose.Types.ObjectId(data.employeeId);
    }
    if (data.branchId) {
      expense.branchId = new mongoose.Types.ObjectId(data.branchId);
    }
    await expense.save();

    await createAuditLog({
      action: "update",
      entity: "Expense",
      entityId: expense._id,
      changes: { old: oldData, new: expense.toObject() },
    });

    // Fetch the updated expense as a plain object with populated fields
    const expenseDoc = await Expense.findById(expense._id)
      .populate("employeeId", "name")
      .populate("branchId", "name")
      .lean();

    revalidatePath("/rental/finance");

    return {
      success: true,
      message: "تم تحديث المصروف بنجاح",
      data: JSON.parse(JSON.stringify(expenseDoc)),
    };
  } catch (error) {
    console.error("Update expense error:", error);
    return {
      success: false,
      message: "فشل في تحديث المصروف",
    };
  }
}

/**
 * Delete expense
 */
export async function deleteExpense(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const expense = await Expense.findOne({ _id: id, tenantId });

    if (!expense) {
      return {
        success: false,
        message: "المصروف غير موجود",
      };
    }

    await Expense.findByIdAndDelete(id);

    await createAuditLog({
      action: "delete",
      entity: "Expense",
      entityId: id,
    });

    revalidatePath("/rental/finance");

    return {
      success: true,
      message: "تم حذف المصروف بنجاح",
    };
  } catch (error) {
    console.error("Delete expense error:", error);
    return {
      success: false,
      message: "فشل في حذف المصروف",
    };
  }
}

/**
 * Get financial statistics
 */
export async function getFinancialStats(period?: {
  startDate?: Date;
  endDate?: Date;
}) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const startDate = period?.startDate || new Date(new Date().setDate(1)); // Start of month
    const endDate = period?.endDate || new Date();

    // Calculate revenue from completed bookings
    const revenueResult = await Booking.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          status: "completed",
          checkinDate: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalAmount" },
        },
      },
    ]);

    const revenue = revenueResult[0]?.total || 0;

    // Calculate expenses
    const expenseResult = await Expense.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          date: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    const expenses = expenseResult[0]?.total || 0;

    // Expenses by category
    const expensesByCategory = await Expense.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          date: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    // Fixed vs Variable expenses
    const expensesByType = await Expense.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          date: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },
      {
        $group: {
          _id: "$expenseType",
          total: { $sum: "$amount" },
        },
      },
    ]);

    const netProfit = revenue - expenses;
    const profitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;

    return {
      success: true,
      data: {
        revenue,
        expenses,
        netProfit,
        profitMargin: Math.round(profitMargin * 100) / 100,
        expensesByCategory,
        expensesByType,
      },
    };
  } catch (error) {
    console.error("Get financial stats error:", error);
    return {
      success: false,
      message: "فشل في جلب الإحصائيات المالية",
    };
  }
}

/**
 * Get completed bookings (revenue/income)
 */
export async function getCompletedBookings(filters?: {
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

    const query: any = {
      tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
      status: "completed",
    };

    if (filters?.startDate || filters?.endDate) {
      query.checkinDate = {};
      if (filters.startDate) {
        query.checkinDate.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        query.checkinDate.$lte = new Date(filters.endDate);
      }
    }

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate("vehicleId", "brand model plateNumber")
        .populate("customerId", "name phone")
        .sort({ checkinDate: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(query),
    ]);

    return {
      success: true,
      data: bookings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get completed bookings error:", error);
    return {
      success: false,
      message: "فشل في جلب الإيرادات",
    };
  }
}

/**
 * Get revenue trends
 */
export async function getRevenueTrends(
  period: "daily" | "weekly" | "monthly" = "monthly"
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    let groupFormat: any;
    const matchDate: any = {};

    if (period === "daily") {
      groupFormat = {
        year: { $year: "$checkinDate" },
        month: { $month: "$checkinDate" },
        day: { $dayOfMonth: "$checkinDate" },
      };
      matchDate.$gte = new Date();
      matchDate.$setDate = matchDate.$getDate() - 30;
    } else if (period === "weekly") {
      groupFormat = {
        year: { $year: "$checkinDate" },
        week: { $week: "$checkinDate" },
      };
      matchDate.$gte = new Date();
      matchDate.$setDate = matchDate.$getDate() - 84; // 12 weeks
    } else {
      groupFormat = {
        year: { $year: "$checkinDate" },
        month: { $month: "$checkinDate" },
      };
      matchDate.$gte = new Date();
      matchDate.$setMonth = matchDate.$getMonth() - 12;
    }

    const trends = await Booking.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          status: "completed",
          checkinDate: matchDate,
        },
      },
      {
        $group: {
          _id: groupFormat,
          revenue: { $sum: "$totalAmount" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1, "_id.week": 1 },
      },
    ]);

    return {
      success: true,
      data: trends,
    };
  } catch (error) {
    console.error("Get revenue trends error:", error);
    return {
      success: false,
      message: "فشل في جلب اتجاهات الإيرادات",
    };
  }
}
