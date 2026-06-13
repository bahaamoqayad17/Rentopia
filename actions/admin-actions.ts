"use server";

import { connectToDatabase } from "@/lib/mongo";
import { checkRole } from "@/lib/auth";
import Tenant from "@/models/Tenant";
import User from "@/models/User";
import Vehicle from "@/models/Vehicle";
import Booking from "@/models/Booking";
import AuditLog from "@/models/AuditLog";
import mongoose from "mongoose";

/**
 * Get admin dashboard statistics
 */
export async function getAdminDashboardStats() {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Get total counts
    const [totalTenants, totalUsers, totalVehicles, activeBookings] =
      await Promise.all([
        Tenant.countDocuments({}),
        User.countDocuments({}),
        Vehicle.countDocuments({}),
        Booking.countDocuments({ status: "active" }),
      ]);

    // Get revenue for current month
    const currentMonthRevenue = await Booking.aggregate([
      {
        $match: {
          status: "completed",
          checkinDate: {
            $gte: startOfMonth,
            $lte: now,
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

    // Get revenue for last month
    const lastMonthRevenue = await Booking.aggregate([
      {
        $match: {
          status: "completed",
          checkinDate: {
            $gte: startOfLastMonth,
            $lte: endOfLastMonth,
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

    const currentRevenue = currentMonthRevenue[0]?.total || 0;
    const lastRevenue = lastMonthRevenue[0]?.total || 0;
    const monthlyGrowth =
      lastRevenue > 0
        ? Math.round(((currentRevenue - lastRevenue) / lastRevenue) * 100)
        : 0;

    // Get tenants count change (last month vs this month)
    const tenantsThisMonth = await Tenant.countDocuments({
      createdAt: { $gte: startOfMonth },
    });
    const tenantsLastMonth = await Tenant.countDocuments({
      createdAt: {
        $gte: startOfLastMonth,
        $lte: endOfLastMonth,
      },
    });

    // Get users count change
    const usersThisMonth = await User.countDocuments({
      createdAt: { $gte: startOfMonth },
    });
    const usersLastMonth = await User.countDocuments({
      createdAt: {
        $gte: startOfLastMonth,
        $lte: endOfLastMonth,
      },
    });

    // Get vehicles count change
    const vehiclesThisMonth = await Vehicle.countDocuments({
      createdAt: { $gte: startOfMonth },
    });
    const vehiclesLastMonth = await Vehicle.countDocuments({
      createdAt: {
        $gte: startOfLastMonth,
        $lte: endOfLastMonth,
      },
    });

    return {
      success: true,
      data: {
        totalTenants,
        totalUsers,
        totalVehicles,
        totalRevenue: currentRevenue,
        activeBookings,
        monthlyGrowth,
        tenantsChange: tenantsThisMonth - tenantsLastMonth,
        usersChange: usersThisMonth - usersLastMonth,
        vehiclesChange: vehiclesThisMonth - vehiclesLastMonth,
      },
    };
  } catch (error) {
    console.error("Get admin dashboard stats error:", error);
    return {
      success: false,
      message: "فشل في جلب إحصائيات لوحة التحكم",
    };
  }
}

/**
 * Get top performing tenants by revenue
 */
export async function getTopPerformingTenants(limit: number = 5) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get revenue by tenant for current month
    const tenantRevenue = await Booking.aggregate([
      {
        $match: {
          status: "completed",
          checkinDate: {
            $gte: startOfMonth,
            $lte: now,
          },
        },
      },
      {
        $group: {
          _id: "$tenantId",
          revenue: { $sum: "$totalAmount" },
          bookings: { $sum: 1 },
        },
      },
      {
        $sort: { revenue: -1 },
      },
      {
        $limit: limit,
      },
      {
        $lookup: {
          from: "tenants",
          localField: "_id",
          foreignField: "_id",
          as: "tenant",
        },
      },
      {
        $unwind: "$tenant",
      },
      {
        $project: {
          name: "$tenant.name",
          revenue: 1,
          bookings: 1,
        },
      },
    ]);

    // Calculate growth for each tenant (compare with last month)
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const tenantIds = tenantRevenue.map((tr) => tr._id);

    const lastMonthRevenue = await Booking.aggregate([
      {
        $match: {
          tenantId: { $in: tenantIds },
          status: "completed",
          checkinDate: {
            $gte: startOfLastMonth,
            $lte: endOfLastMonth,
          },
        },
      },
      {
        $group: {
          _id: "$tenantId",
          revenue: { $sum: "$totalAmount" },
        },
      },
    ]);

    const lastMonthMap = new Map(
      lastMonthRevenue.map((r) => [r._id.toString(), r.revenue])
    );

    const tenantsWithGrowth = tenantRevenue.map((tenant) => {
      const lastRevenue = lastMonthMap.get(tenant._id.toString()) || 0;
      const growth =
        lastRevenue > 0
          ? Math.round(((tenant.revenue - lastRevenue) / lastRevenue) * 100)
          : 0;
      return {
        name: tenant.name,
        revenue: tenant.revenue,
        growth,
      };
    });

    return {
      success: true,
      data: tenantsWithGrowth,
    };
  } catch (error) {
    console.error("Get top performing tenants error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات المكاتب",
    };
  }
}

/**
 * Get admin marketplace statistics
 */
export async function getAdminMarketplaceStats() {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Get all marketplace requests
    const MarketplaceRequest = (await import("@/models/MarketplaceRequest"))
      .default;
    const MarketplaceOffer = (await import("@/models/MarketplaceOffer"))
      .default;

    const [
      totalRequests,
      activeOffers,
      completedDeals,
      totalValue,
      requestsThisMonth,
      requestsLastMonth,
    ] = await Promise.all([
      MarketplaceRequest.countDocuments({}),
      MarketplaceOffer.countDocuments({ status: "pending" }),
      MarketplaceRequest.countDocuments({ status: "accepted" }),
      MarketplaceRequest.aggregate([
        {
          $match: {
            status: "accepted",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$proposedPrice" },
          },
        },
      ]),
      MarketplaceRequest.countDocuments({
        createdAt: { $gte: startOfMonth },
      }),
      MarketplaceRequest.countDocuments({
        createdAt: {
          $gte: startOfLastMonth,
          $lte: endOfLastMonth,
        },
      }),
    ]);

    const monthlyGrowth =
      requestsLastMonth > 0
        ? Math.round(
            ((requestsThisMonth - requestsLastMonth) / requestsLastMonth) * 100
          )
        : 0;

    return {
      success: true,
      data: {
        totalRequests,
        activeOffers,
        completedDeals,
        totalValue: totalValue[0]?.total || 0,
        monthlyGrowth,
        requestsChange: requestsThisMonth - requestsLastMonth,
      },
    };
  } catch (error) {
    console.error("Get admin marketplace stats error:", error);
    return {
      success: false,
      message: "فشل في جلب إحصائيات السوق المشترك",
    };
  }
}

/**
 * Get top offices by marketplace activity
 */
export async function getTopMarketplaceOffices(limit: number = 5) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const MarketplaceRequest = (await import("@/models/MarketplaceRequest"))
      .default;
    const MarketplaceOffer = (await import("@/models/MarketplaceOffer"))
      .default;

    // Get tenant activity stats
    const requestStats = await MarketplaceRequest.aggregate([
      {
        $group: {
          _id: "$requestingTenantId",
          requests: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] },
          },
        },
      },
      {
        $sort: { requests: -1 },
      },
      {
        $limit: limit,
      },
      {
        $lookup: {
          from: "tenants",
          localField: "_id",
          foreignField: "_id",
          as: "tenant",
        },
      },
      {
        $unwind: "$tenant",
      },
      {
        $project: {
          name: "$tenant.name",
          requests: 1,
          completed: 1,
        },
      },
    ]);

    // Calculate success rate for each office
    const officesWithStats = requestStats.map((office) => {
      const successRate =
        office.requests > 0
          ? Math.round((office.completed / office.requests) * 100)
          : 0;
      return {
        name: office.name,
        requests: office.requests,
        deals: office.completed,
        success: successRate,
      };
    });

    return {
      success: true,
      data: officesWithStats,
    };
  } catch (error) {
    console.error("Get top marketplace offices error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات المكاتب",
    };
  }
}

/**
 * Get recent marketplace requests for admin
 */
export async function getAdminMarketplaceRequests(limit: number = 10) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const MarketplaceRequest = (await import("@/models/MarketplaceRequest"))
      .default;

    const requests = await MarketplaceRequest.find({})
      .populate("requestingTenantId", "name")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    // Format requests
    const formattedRequests = requests.map((request: any) => {
      const requestingTenant =
        request.requestingTenantId &&
        typeof request.requestingTenantId === "object"
          ? request.requestingTenantId.name
          : request.requestingTenantName || "مكتب";

      return {
        id: request._id.toString(),
        fromOffice: requestingTenant,
        toOffice: "مكتب آخر", // This would need to be determined from offers
        vehicle: request.vehicleCategory || "غير محدد",
        status: request.status,
        value: request.proposedPrice || 0,
        date: request.createdAt
          ? new Date(request.createdAt).toLocaleDateString("en-US")
          : "",
      };
    });

    return {
      success: true,
      data: formattedRequests,
    };
  } catch (error) {
    console.error("Get admin marketplace requests error:", error);
    return {
      success: false,
      message: "فشل في جلب الطلبات",
    };
  }
}

/**
 * Get recent activities from audit logs
 */
export async function getRecentActivities(limit: number = 10) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const activities = await AuditLog.find({})
      .populate("tenantId", "name")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    // Format activities
    const formattedActivities = activities.map((activity: any) => {
      const tenantName =
        activity.tenantId && typeof activity.tenantId === "object"
          ? activity.tenantId.name
          : "نظام";

      // Get action label in Arabic
      const actionLabels: Record<string, string> = {
        create: "إنشاء",
        update: "تحديث",
        delete: "حذف",
        login: "تسجيل دخول",
        logout: "تسجيل خروج",
      };

      const actionLabel = actionLabels[activity.action] || activity.action;

      // Get entity label in Arabic
      const entityLabels: Record<string, string> = {
        Tenant: "مكتب",
        User: "مستخدم",
        Vehicle: "سيارة",
        Booking: "حجز",
        Customer: "عميل",
        Employee: "موظف",
        Invoice: "فاتورة",
        Expense: "مصروف",
        Maintenance: "صيانة",
        Violation: "مخالفة",
        Subscription: "اشتراك",
        Plan: "خطة",
      };

      const entityLabel = entityLabels[activity.entity] || activity.entity;

      // Calculate time ago
      const createdAt = new Date(activity.createdAt);
      const now = new Date();
      const diffMs = now.getTime() - createdAt.getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffHours / 24);

      let timeAgo = "";
      if (diffHours < 1) {
        const diffMins = Math.floor(diffMs / (1000 * 60));
        timeAgo = `منذ ${diffMins} دقيقة`;
      } else if (diffHours < 24) {
        timeAgo = `منذ ${diffHours} ساعة`;
      } else {
        timeAgo = `منذ ${diffDays} يوم`;
      }

      return {
        action: `${actionLabel} ${entityLabel}`,
        office: tenantName,
        time: timeAgo,
      };
    });

    return {
      success: true,
      data: formattedActivities,
    };
  } catch (error) {
    console.error("Get recent activities error:", error);
    return {
      success: false,
      message: "فشل في جلب الأنشطة الأخيرة",
    };
  }
}
