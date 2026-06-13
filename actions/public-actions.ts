"use server";

import { connectToDatabase } from "@/lib/mongo";
import Tenant from "@/models/Tenant";
import Vehicle from "@/models/Vehicle";
import Booking from "@/models/Booking";
import Plan from "@/models/Plan";

/**
 * Get public statistics for landing page
 * No authentication required
 */
export async function getPublicStats() {
  try {
    await connectToDatabase();

    const [totalTenants, totalVehicles, totalBookings] = await Promise.all([
      Tenant.countDocuments({ isActive: true }),
      Vehicle.countDocuments({}),
      Booking.countDocuments({ status: "completed" }),
    ]);

    return {
      success: true,
      data: {
        totalTenants,
        totalVehicles,
        totalBookings,
        uptime: "99.9%", // This can be calculated from system health if needed
      },
    };
  } catch (error) {
    console.error("Get public stats error:", error);
    return {
      success: false,
      message: "فشل في جلب الإحصائيات",
    };
  }
}

/**
 * Get active pricing plans for landing page
 * No authentication required
 */
export async function getPublicPlans() {
  try {
    await connectToDatabase();

    const plans = await Plan.find({ isActive: true })
      .sort({ price: 1 })
      .lean();

    return {
      success: true,
      data: plans,
    };
  } catch (error) {
    console.error("Get public plans error:", error);
    return {
      success: false,
      message: "فشل في جلب الخطط",
    };
  }
}

