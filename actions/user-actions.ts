"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant, checkRole } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import User from "@/models/User";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

interface UserData {
  name: string;
  email: string;
  password?: string;
  mobile_number?: string;
  job_number?: string;
  location?: string;
  job_title?: string;
  avatar?: string;
  role?: string;
  tenantId?: string;
  isActive?: boolean;
}

/**
 * Create a new user (Admin or Manager)
 */
export async function createUser(data: UserData) {
  try {
    await connectToDatabase();
    const isAdmin = await checkRole("admin");
    const tenantId = isAdmin ? null : await requireTenant();

    if (!data.name || !data.email || !data.password) {
      return {
        success: false,
        message: "الرجاء إدخال الاسم والبريد الإلكتروني وكلمة المرور",
      };
    }

    if (data.password.length < 6) {
      return {
        success: false,
        message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
      };
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: data.email.toLowerCase() });
    if (existingUser) {
      return {
        success: false,
        message: "البريد الإلكتروني مستخدم من قبل",
      };
    }

    // Check if job_number already exists (if provided)
    if (data.job_number) {
      const existingJobNumber = await User.findOne({ job_number: data.job_number });
      if (existingJobNumber) {
        return {
          success: false,
          message: "رقم الوظيفة مستخدم من قبل",
        };
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(data.password, salt);

    // Prepare user data
    const userData: any = {
      name: data.name,
      email: data.email.toLowerCase(),
      password: hashedPassword,
      mobile_number: data.mobile_number,
      job_number: data.job_number,
      location: data.location,
      job_title: data.job_title,
      avatar: data.avatar,
      role: data.role || "user",
      isActive: data.isActive !== undefined ? data.isActive : true,
    };

    // Set tenantId based on role and permissions
    if (isAdmin) {
      // Admin can create users for any tenant or admin users
      if (data.tenantId) {
        userData.tenantId = new mongoose.Types.ObjectId(data.tenantId);
      }
      // If no tenantId provided and role is not admin, require tenantId
      if (!data.tenantId && data.role !== "admin") {
        return {
          success: false,
          message: "يجب تحديد المكتب للمستخدمين غير الإداريين",
        };
      }
    } else {
      // Non-admin users create users for their own tenant only
      userData.tenantId = tenantId;
    }

    const user = await User.create(userData);

    await createAuditLog({
      action: "create",
      entity: "User",
      entityId: user._id,
      changes: { ...userData, password: "***" },
    });

    // Fetch created user without password
    const userDoc = await User.findById(user._id)
      .select("-password")
      .populate("tenantId", "name")
      .lean();

    revalidatePath("/admin/users");
    revalidatePath("/rental/users");

    return {
      success: true,
      message: "تم إنشاء المستخدم بنجاح",
      data: JSON.parse(JSON.stringify(userDoc)),
    };
  } catch (error) {
    console.error("Create user error:", error);
    return {
      success: false,
      message: "فشل في إنشاء المستخدم",
    };
  }
}

/**
 * Get all users (filtered by tenant for rental users, all for admin)
 */
export async function getUsers(filters?: {
  role?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  try {
    await connectToDatabase();
    const isAdmin = await checkRole("admin");
    const tenantId = isAdmin ? null : await requireTenant();

    const page = filters?.page || 1;
    const limit = filters?.limit || 50;
    const skip = (page - 1) * limit;

    const query: any = {};

    // Admin can see all users, rental users only see their tenant's users
    if (!isAdmin) {
      query.tenantId = tenantId;
    }

    if (filters?.role) {
      query.role = filters.role;
    }

    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: "i" } },
        { email: { $regex: filters.search, $options: "i" } },
        { mobile_number: { $regex: filters.search, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select("-password")
        .populate("tenantId", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    return {
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get users error:", error);
    return {
      success: false,
      message: "فشل في جلب المستخدمين",
    };
  }
}

/**
 * Get single user by ID
 */
export async function getUser(id: string) {
  try {
    await connectToDatabase();
    const isAdmin = await checkRole("admin");
    const tenantId = isAdmin ? null : await requireTenant();

    const query: any = { _id: id };
    if (!isAdmin) {
      query.tenantId = tenantId;
    }

    const user = await User.findOne(query)
      .select("-password")
      .populate("tenantId", "name")
      .lean();

    if (!user) {
      return {
        success: false,
        message: "المستخدم غير موجود",
      };
    }

    return {
      success: true,
      data: user,
    };
  } catch (error) {
    console.error("Get user error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات المستخدم",
    };
  }
}

/**
 * Update user
 */
export async function updateUser(id: string, data: Partial<UserData>) {
  try {
    await connectToDatabase();
    const isAdmin = await checkRole("admin");
    const tenantId = isAdmin ? null : await requireTenant();

    const query: any = { _id: id };
    if (!isAdmin) {
      query.tenantId = tenantId;
    }

    const user = await User.findOne(query);

    if (!user) {
      return {
        success: false,
        message: "المستخدم غير موجود",
      };
    }

    // Check email uniqueness if changing
    if (data.email && data.email !== user.email) {
      const existing = await User.findOne({
        email: data.email,
        _id: { $ne: id },
      });
      if (existing) {
        return {
          success: false,
          message: "البريد الإلكتروني مستخدم من قبل",
        };
      }
    }

    const oldData = user.toObject();
    Object.assign(user, data);
    if (data.tenantId && isAdmin) {
      user.tenantId = new mongoose.Types.ObjectId(data.tenantId);
    }
    await user.save();

    await createAuditLog({
      action: "update",
      entity: "User",
      entityId: user._id,
      changes: { old: oldData, new: user.toObject() },
    });

    // Fetch the updated user as a plain object with populated fields
    const userDoc = await User.findById(user._id)
      .populate("tenantId", "name")
      .lean();

    revalidatePath("/rental/users");

    return {
      success: true,
      message: "تم تحديث المستخدم بنجاح",
      data: JSON.parse(JSON.stringify(userDoc)),
    };
  } catch (error) {
    console.error("Update user error:", error);
    return {
      success: false,
      message: "فشل في تحديث المستخدم",
    };
  }
}

/**
 * Update user status
 */
export async function updateUserStatus(id: string, isActive: boolean) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const user = await User.findOne({ _id: id, tenantId });

    if (!user) {
      return {
        success: false,
        message: "المستخدم غير موجود",
      };
    }

    user.isActive = isActive;
    await user.save();

    await createAuditLog({
      action: "update_status",
      entity: "User",
      entityId: user._id,
      changes: { isActive },
    });

    // Fetch the updated user as a plain object with populated fields
    const userDoc = await User.findById(user._id)
      .populate("tenantId", "name")
      .lean();

    revalidatePath("/rental/users");

    return {
      success: true,
      message: `تم ${isActive ? "تفعيل" : "إلغاء تفعيل"} المستخدم بنجاح`,
      data: JSON.parse(JSON.stringify(userDoc)),
    };
  } catch (error) {
    console.error("Update user status error:", error);
    return {
      success: false,
      message: "فشل في تحديث حالة المستخدم",
    };
  }
}

/**
 * Restore user (change isActive from false to true)
 */
export async function restoreUser(id: string) {
  try {
    await connectToDatabase();
    const isAdmin = await checkRole("admin");
    const tenantId = isAdmin ? null : await requireTenant();

    const query: any = { _id: id };
    if (!isAdmin) {
      query.tenantId = tenantId;
    }

    const user = await User.findOne(query);

    if (!user) {
      return {
        success: false,
        message: "المستخدم غير موجود",
      };
    }

    // Check if user is already active
    if (user.isActive) {
      return {
        success: false,
        message: "هذا المستخدم نشط بالفعل",
      };
    }

    // Restore user - change isActive to true
    user.isActive = true;
    await user.save();

    await createAuditLog({
      action: "restore",
      entity: "User",
      entityId: user._id,
      changes: { isActive: "false -> true" },
    });

    // Fetch the updated user as a plain object with populated fields
    const userDoc = await User.findById(user._id)
      .populate("tenantId", "name")
      .lean();

    revalidatePath("/admin/users");
    revalidatePath("/rental/users");

    return {
      success: true,
      message: "تم استعادة المستخدم بنجاح",
      data: JSON.parse(JSON.stringify(userDoc)),
    };
  } catch (error) {
    console.error("Restore user error:", error);
    return {
      success: false,
      message: "فشل في استعادة المستخدم",
    };
  }
}

/**
 * Get current logged-in user data
 */
export async function getCurrentUserData() {
  try {
    await connectToDatabase();
    const { getCurrentUser } = await import("@/lib/auth");
    const sessionUser = await getCurrentUser();

    if (!sessionUser?.id) {
      return {
        success: false,
        message: "المستخدم غير مسجل الدخول",
        data: null,
      };
    }

    const user = await User.findById(sessionUser.id)
      .select("name email role job_title avatar mobile_number")
      .lean();

    if (!user) {
      return {
        success: false,
        message: "المستخدم غير موجود",
        data: null,
      };
    }

    return {
      success: true,
      message: "تم جلب البيانات بنجاح",
      data: JSON.parse(JSON.stringify(user)),
    };
  } catch (error) {
    console.error("Get current user data error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات المستخدم",
      data: null,
    };
  }
}

/**
 * Update current user profile
 */
export async function updateCurrentUserProfile(data: {
  name?: string;
  email?: string;
  mobile_number?: string;
  currentPassword?: string;
  newPassword?: string;
}) {
  try {
    await connectToDatabase();
    const { getCurrentUser } = await import("@/lib/auth");
    const sessionUser = await getCurrentUser();

    if (!sessionUser?.id) {
      return {
        success: false,
        message: "المستخدم غير مسجل الدخول",
      };
    }

    const user = await User.findById(sessionUser.id);

    if (!user) {
      return {
        success: false,
        message: "المستخدم غير موجود",
      };
    }

    // Update basic info
    if (data.name) user.name = data.name;
    if (data.mobile_number !== undefined) user.mobile_number = data.mobile_number;

    // Update email if changed
    if (data.email && data.email !== user.email) {
      const existingUser = await User.findOne({ 
        email: data.email.toLowerCase(),
        _id: { $ne: user._id }
      });
      if (existingUser) {
        return {
          success: false,
          message: "البريد الإلكتروني مستخدم بالفعل",
        };
      }
      user.email = data.email.toLowerCase();
    }

    // Update password if provided
    if (data.currentPassword && data.newPassword) {
      const isValidPassword = await bcrypt.compare(data.currentPassword, user.password);
      if (!isValidPassword) {
        return {
          success: false,
          message: "كلمة المرور الحالية غير صحيحة",
        };
      }
      if (data.newPassword.length < 6) {
        return {
          success: false,
          message: "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل",
        };
      }
      user.password = await bcrypt.hash(data.newPassword, 12);
    }

    await user.save();

    await createAuditLog({
      action: "update",
      entity: "User",
      entityId: user._id.toString(),
      description: "تم تحديث الملف الشخصي",
    });

    return {
      success: true,
      message: "تم تحديث البيانات بنجاح",
      data: {
        name: user.name,
        email: user.email,
        mobile_number: user.mobile_number,
      },
    };
  } catch (error) {
    console.error("Update profile error:", error);
    return {
      success: false,
      message: "فشل في تحديث البيانات",
    };
  }
}
