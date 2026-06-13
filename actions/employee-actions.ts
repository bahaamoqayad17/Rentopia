"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Employee from "@/models/Employee";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

interface EmployeeData {
  branchId: string;
  name: string;
  email?: string;
  phone?: string;
  position?: string;
  department: "operations" | "maintenance" | "sales" | "admin" | "finance";
  salary?: number;
  hireDate?: Date;
  idNumber?: string;
  address?: string;
  bankAccount?: string;
  documents?: {
    contract?: string;
    id_copy?: string;
  };
}

/**
 * Create a new employee
 */
export async function createEmployee(data: EmployeeData) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    if (!data.name || !data.branchId || !data.department) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    const employee = await Employee.create({
      ...data,
      tenantId,
      branchId: new mongoose.Types.ObjectId(data.branchId),
      hireDate: data.hireDate || new Date(),
      status: "active",
    });

    await createAuditLog({
      action: "create",
      entity: "Employee",
      entityId: employee._id,
      changes: data,
    });

    // Fetch the created employee as a plain object with populated fields
    const employeeDoc = await Employee.findById(employee._id)
      .populate("branchId", "name city")
      .lean();

    revalidatePath("/rental/employees");

    return {
      success: true,
      message: "تم إضافة الموظف بنجاح",
      data: JSON.parse(JSON.stringify(employeeDoc)),
    };
  } catch (error) {
    console.error("Create employee error:", error);
    return {
      success: false,
      message: "فشل في إضافة الموظف",
    };
  }
}

/**
 * Get all employees with filters
 */
export async function getEmployees(filters?: {
  branchId?: string;
  department?: string;
  status?: string;
  search?: string;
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

    if (filters?.branchId) {
      query.branchId = new mongoose.Types.ObjectId(filters.branchId);
    }

    if (filters?.department) {
      query.department = filters.department;
    }

    if (filters?.status) {
      query.status = filters.status;
    }

    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: "i" } },
        { email: { $regex: filters.search, $options: "i" } },
        { phone: { $regex: filters.search, $options: "i" } },
        { position: { $regex: filters.search, $options: "i" } },
      ];
    }

    const [employees, total] = await Promise.all([
      Employee.find(query)
        .populate("branchId", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Employee.countDocuments(query),
    ]);

    return {
      success: true,
      data: employees,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get employees error:", error);
    return {
      success: false,
      message: "فشل في جلب الموظفين",
    };
  }
}

/**
 * Get single employee by ID
 */
export async function getEmployee(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const employee = await Employee.findOne({
      _id: id,
      tenantId,
    })
      .populate("branchId", "name city")
      .lean();

    if (!employee) {
      return {
        success: false,
        message: "الموظف غير موجود",
      };
    }

    return {
      success: true,
      data: employee,
    };
  } catch (error) {
    console.error("Get employee error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات الموظف",
    };
  }
}

/**
 * Update employee
 */
export async function updateEmployee(id: string, data: Partial<EmployeeData>) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const employee = await Employee.findOne({ _id: id, tenantId });

    if (!employee) {
      return {
        success: false,
        message: "الموظف غير موجود",
      };
    }

    const oldData = employee.toObject();
    Object.assign(employee, data);
    if (data.branchId) {
      employee.branchId = new mongoose.Types.ObjectId(data.branchId);
    }
    await employee.save();

    await createAuditLog({
      action: "update",
      entity: "Employee",
      entityId: employee._id,
      changes: { old: oldData, new: employee.toObject() },
    });

    // Fetch the updated employee as a plain object with populated fields
    const employeeDoc = await Employee.findById(employee._id)
      .populate("branchId", "name city")
      .lean();

    revalidatePath("/rental/employees");

    return {
      success: true,
      message: "تم تحديث الموظف بنجاح",
      data: JSON.parse(JSON.stringify(employeeDoc)),
    };
  } catch (error) {
    console.error("Update employee error:", error);
    return {
      success: false,
      message: "فشل في تحديث الموظف",
    };
  }
}

/**
 * Update employee status
 */
export async function updateEmployeeStatus(
  id: string,
  status: "active" | "inactive" | "on_leave"
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const employee = await Employee.findOne({ _id: id, tenantId });

    if (!employee) {
      return {
        success: false,
        message: "الموظف غير موجود",
      };
    }

    employee.status = status;
    await employee.save();

    await createAuditLog({
      action: "update_status",
      entity: "Employee",
      entityId: employee._id,
      changes: { status },
    });

    // Fetch the updated employee as a plain object with populated fields
    const employeeDoc = await Employee.findById(employee._id)
      .populate("branchId", "name city")
      .lean();

    revalidatePath("/rental/employees");

    return {
      success: true,
      message: "تم تحديث حالة الموظف بنجاح",
      data: JSON.parse(JSON.stringify(employeeDoc)),
    };
  } catch (error) {
    console.error("Update employee status error:", error);
    return {
      success: false,
      message: "فشل في تحديث حالة الموظف",
    };
  }
}

/**
 * Delete employee
 */
export async function deleteEmployee(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const employee = await Employee.findOne({ _id: id, tenantId });

    if (!employee) {
      return {
        success: false,
        message: "الموظف غير موجود",
      };
    }

    await Employee.findByIdAndDelete(id);

    await createAuditLog({
      action: "delete",
      entity: "Employee",
      entityId: id,
    });

    revalidatePath("/rental/employees");

    return {
      success: true,
      message: "تم حذف الموظف بنجاح",
    };
  } catch (error) {
    console.error("Delete employee error:", error);
    return {
      success: false,
      message: "فشل في حذف الموظف",
    };
  }
}

/**
 * Get employee statistics
 */
export async function getEmployeeStats() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const [total, active, inactive, onLeave] = await Promise.all([
      Employee.countDocuments({ tenantId }),
      Employee.countDocuments({ tenantId, status: "active" }),
      Employee.countDocuments({ tenantId, status: "inactive" }),
      Employee.countDocuments({ tenantId, status: "on_leave" }),
    ]);

    // Calculate total salary
    const salaryResult = await Employee.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          status: "active",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$salary" },
        },
      },
    ]);

    const totalSalary = salaryResult[0]?.total || 0;

    // Count by department
    const byDepartment = await Employee.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
        },
      },
      {
        $group: {
          _id: "$department",
          count: { $sum: 1 },
        },
      },
    ]);

    return {
      success: true,
      data: {
        total,
        active,
        inactive,
        onLeave,
        totalSalary,
        byDepartment,
      },
    };
  } catch (error) {
    console.error("Get employee stats error:", error);
    return {
      success: false,
      message: "فشل في جلب الإحصائيات",
    };
  }
}
