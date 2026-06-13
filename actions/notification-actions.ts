"use server";

import { connectToDatabase } from "@/lib/mongo";
import { getUserId, getTenantId } from "@/lib/auth";
import Notification from "@/models/Notification";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

interface NotificationData {
  userId: string;
  title: string;
  message: string;
  type?: "info" | "warning" | "error" | "success";
  link?: string;
}

/**
 * Create a new notification
 */
export async function createNotification(data: NotificationData) {
  try {
    await connectToDatabase();
    const tenantId = await getTenantId();

    if (!data.userId || !data.title || !data.message) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    const notification = await Notification.create({
      tenantId,
      userId: new mongoose.Types.ObjectId(data.userId),
      title: data.title,
      message: data.message,
      type: data.type || "info",
      link: data.link,
      read: false,
    });

    revalidatePath("/rental/notifications");

    return {
      success: true,
      message: "تم إنشاء الإشعار بنجاح",
      data: JSON.parse(JSON.stringify(notification)),
    };
  } catch (error) {
    console.error("Create notification error:", error);
    return {
      success: false,
      message: "فشل في إنشاء الإشعار",
    };
  }
}

/**
 * Get notifications for current user
 */
export async function getMyNotifications(filters?: {
  read?: boolean;
  type?: string;
  page?: number;
  limit?: number;
}) {
  try {
    await connectToDatabase();
    const userId = await getUserId();

    if (!userId) {
      return {
        success: false,
        message: "غير مصرح",
      };
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 50;
    const skip = (page - 1) * limit;

    const query: any = { userId };

    if (filters?.read !== undefined) {
      query.read = filters.read;
    }

    if (filters?.type) {
      query.type = filters.type;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(query),
      Notification.countDocuments({ userId, read: false }),
    ]);

    return {
      success: true,
      data: notifications,
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get notifications error:", error);
    return {
      success: false,
      message: "فشل في جلب الإشعارات",
    };
  }
}

/**
 * Get all notifications (for admin or tenant manager)
 */
export async function getNotifications(filters?: {
  userId?: string;
  read?: boolean;
  type?: string;
  page?: number;
  limit?: number;
}) {
  try {
    await connectToDatabase();
    const tenantId = await getTenantId();

    const page = filters?.page || 1;
    const limit = filters?.limit || 50;
    const skip = (page - 1) * limit;

    const query: any = {};

    if (tenantId) {
      query.tenantId = tenantId;
    }

    if (filters?.userId) {
      query.userId = new mongoose.Types.ObjectId(filters.userId);
    }

    if (filters?.read !== undefined) {
      query.read = filters.read;
    }

    if (filters?.type) {
      query.type = filters.type;
    }

    const [notifications, total] = await Promise.all([
      Notification.find(query)
        .populate("userId", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(query),
    ]);

    return {
      success: true,
      data: notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get notifications error:", error);
    return {
      success: false,
      message: "فشل في جلب الإشعارات",
    };
  }
}

/**
 * Get single notification by ID
 */
export async function getNotification(id: string) {
  try {
    await connectToDatabase();
    const userId = await getUserId();

    if (!userId) {
      return {
        success: false,
        message: "غير مصرح",
      };
    }

    const notification = await Notification.findOne({
      _id: id,
      userId,
    }).lean();

    if (!notification) {
      return {
        success: false,
        message: "الإشعار غير موجود",
      };
    }

    return {
      success: true,
      data: notification,
    };
  } catch (error) {
    console.error("Get notification error:", error);
    return {
      success: false,
      message: "فشل في جلب الإشعار",
    };
  }
}

/**
 * Mark notification as read
 */
export async function markNotificationRead(id: string) {
  try {
    await connectToDatabase();
    const userId = await getUserId();

    if (!userId) {
      return {
        success: false,
        message: "غير مصرح",
      };
    }

    const notification = await Notification.findOne({
      _id: id,
      userId,
    });

    if (!notification) {
      return {
        success: false,
        message: "الإشعار غير موجود",
      };
    }

    notification.read = true;
    await notification.save();

    revalidatePath("/rental/notifications");

    return {
      success: true,
      message: "تم تعليم الإشعار كمقروء",
      data: JSON.parse(JSON.stringify(notification)),
    };
  } catch (error) {
    console.error("Mark notification read error:", error);
    return {
      success: false,
      message: "فشل في تحديث الإشعار",
    };
  }
}

/**
 * Mark all notifications as read for current user
 */
export async function markAllNotificationsRead() {
  try {
    await connectToDatabase();
    const userId = await getUserId();

    if (!userId) {
      return {
        success: false,
        message: "غير مصرح",
      };
    }

    await Notification.updateMany(
      { userId, read: false },
      { $set: { read: true } }
    );

    revalidatePath("/rental/notifications");

    return {
      success: true,
      message: "تم تعليم جميع الإشعارات كمقروءة",
    };
  } catch (error) {
    console.error("Mark all notifications read error:", error);
    return {
      success: false,
      message: "فشل في تحديث الإشعارات",
    };
  }
}

/**
 * Delete notification
 */
export async function deleteNotification(id: string) {
  try {
    await connectToDatabase();
    const userId = await getUserId();

    if (!userId) {
      return {
        success: false,
        message: "غير مصرح",
      };
    }

    const notification = await Notification.findOne({
      _id: id,
      userId,
    });

    if (!notification) {
      return {
        success: false,
        message: "الإشعار غير موجود",
      };
    }

    await Notification.deleteOne({ _id: id });

    revalidatePath("/rental/notifications");

    return {
      success: true,
      message: "تم حذف الإشعار بنجاح",
    };
  } catch (error) {
    console.error("Delete notification error:", error);
    return {
      success: false,
      message: "فشل في حذف الإشعار",
    };
  }
}

/**
 * Delete all read notifications for current user
 */
export async function deleteReadNotifications() {
  try {
    await connectToDatabase();
    const userId = await getUserId();

    if (!userId) {
      return {
        success: false,
        message: "غير مصرح",
      };
    }

    const result = await Notification.deleteMany({
      userId,
      read: true,
    });

    revalidatePath("/rental/notifications");

    return {
      success: true,
      message: `تم حذف ${result.deletedCount} إشعار`,
    };
  } catch (error) {
    console.error("Delete read notifications error:", error);
    return {
      success: false,
      message: "فشل في حذف الإشعارات",
    };
  }
}

/**
 * Get unread notification count for current user
 */
export async function getUnreadNotificationCount() {
  try {
    await connectToDatabase();
    const userId = await getUserId();

    if (!userId) {
      return {
        success: false,
        message: "غير مصرح",
      };
    }

    const count = await Notification.countDocuments({
      userId,
      read: false,
    });

    return {
      success: true,
      data: { count },
    };
  } catch (error) {
    console.error("Get unread count error:", error);
    return {
      success: false,
      message: "فشل في جلب عدد الإشعارات",
    };
  }
}

// ============================================
// Helper functions for automatic notifications
// ============================================

/**
 * Send notification to all users of a tenant
 */
export async function notifyTenantUsers(
  tenantId: string,
  notification: {
    title: string;
    message: string;
    type?: "info" | "warning" | "error" | "success";
    link?: string;
  }
) {
  try {
    await connectToDatabase();
    const User = (await import("@/models/User")).default;

    // Get all active users of the tenant
    const users = await User.find({ 
      tenantId, 
      isActive: { $ne: false } 
    }).select("_id");

    // Create notifications for all users
    const notifications = users.map((user: any) => ({
      tenantId: new mongoose.Types.ObjectId(tenantId),
      userId: user._id,
      title: notification.title,
      message: notification.message,
      type: notification.type || "info",
      link: notification.link,
      read: false,
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    return { success: true, count: notifications.length };
  } catch (error) {
    console.error("Notify tenant users error:", error);
    return { success: false, error };
  }
}

/**
 * Notification for new booking
 */
export async function notifyNewBooking(
  tenantId: string,
  bookingNumber: string,
  customerName: string,
  vehicleName: string
) {
  return notifyTenantUsers(tenantId, {
    title: "حجز جديد",
    message: `تم إنشاء حجز جديد #${bookingNumber} للعميل ${customerName} - ${vehicleName}`,
    type: "success",
    link: "/rental/bookings",
  });
}

/**
 * Notification for booking status change
 */
export async function notifyBookingStatusChange(
  tenantId: string,
  bookingNumber: string,
  newStatus: string
) {
  const statusLabels: Record<string, string> = {
    pending: "معلق",
    active: "نشط",
    completed: "مكتمل",
    cancelled: "ملغي",
  };

  return notifyTenantUsers(tenantId, {
    title: "تغيير حالة الحجز",
    message: `تم تغيير حالة الحجز #${bookingNumber} إلى ${statusLabels[newStatus] || newStatus}`,
    type: newStatus === "cancelled" ? "warning" : "info",
    link: "/rental/bookings",
  });
}

/**
 * Notification for new invoice
 */
export async function notifyNewInvoice(
  tenantId: string,
  invoiceNumber: string,
  customerName: string,
  amount: number
) {
  return notifyTenantUsers(tenantId, {
    title: "فاتورة جديدة",
    message: `تم إنشاء فاتورة جديدة #${invoiceNumber} للعميل ${customerName} بمبلغ ${amount.toLocaleString()} ريال`,
    type: "info",
    link: "/rental/invoices",
  });
}

/**
 * Notification for invoice payment
 */
export async function notifyInvoicePaid(
  tenantId: string,
  invoiceNumber: string,
  amount: number
) {
  return notifyTenantUsers(tenantId, {
    title: "تم دفع الفاتورة",
    message: `تم دفع الفاتورة #${invoiceNumber} بمبلغ ${amount.toLocaleString()} ريال`,
    type: "success",
    link: "/rental/invoices",
  });
}

/**
 * Notification for maintenance due
 */
export async function notifyMaintenanceDue(
  tenantId: string,
  vehicleName: string,
  maintenanceType: string
) {
  return notifyTenantUsers(tenantId, {
    title: "صيانة مطلوبة",
    message: `السيارة ${vehicleName} تحتاج إلى ${maintenanceType}`,
    type: "warning",
    link: "/rental/maintenance",
  });
}

/**
 * Notification for new violation
 */
export async function notifyNewViolation(
  tenantId: string,
  vehiclePlate: string,
  violationType: string,
  amount: number
) {
  return notifyTenantUsers(tenantId, {
    title: "مخالفة جديدة",
    message: `مخالفة ${violationType} على السيارة ${vehiclePlate} بمبلغ ${amount.toLocaleString()} ريال`,
    type: "error",
    link: "/rental/violations",
  });
}

/**
 * Notification for booking ending soon
 */
export async function notifyBookingEndingSoon(
  tenantId: string,
  bookingNumber: string,
  customerName: string,
  endDate: string
) {
  return notifyTenantUsers(tenantId, {
    title: "موعد انتهاء الحجز قريب",
    message: `الحجز #${bookingNumber} للعميل ${customerName} سينتهي في ${endDate}`,
    type: "warning",
    link: "/rental/bookings",
  });
}

/**
 * Notification for new customer
 */
export async function notifyNewCustomer(
  tenantId: string,
  customerName: string
) {
  return notifyTenantUsers(tenantId, {
    title: "عميل جديد",
    message: `تم تسجيل عميل جديد: ${customerName}`,
    type: "success",
    link: "/rental/customers",
  });
}

/**
 * Notification for marketplace request
 */
export async function notifyMarketplaceRequest(
  tenantId: string,
  requesterName: string,
  vehicleName: string
) {
  return notifyTenantUsers(tenantId, {
    title: "طلب سوق مشترك",
    message: `طلب جديد من ${requesterName} لاستئجار ${vehicleName}`,
    type: "info",
    link: "/rental/marketplace",
  });
}

