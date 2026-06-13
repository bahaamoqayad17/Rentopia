"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant } from "@/lib/auth";
import Vehicle from "@/models/Vehicle";
import Booking from "@/models/Booking";
import Customer from "@/models/Customer";
import Expense from "@/models/Expense";
import Maintenance from "@/models/Maintenance";
import Invoice from "@/models/Invoice";
import Violation from "@/models/Violation";
import mongoose from "mongoose";

/**
 * Get dashboard statistics for rental office
 */
export async function getDashboardStats() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Fleet metrics
    const [
      totalVehicles,
      availableVehicles,
      rentedVehicles,
      maintenanceVehicles,
    ] = await Promise.all([
      Vehicle.countDocuments({ tenantId }),
      Vehicle.countDocuments({ tenantId, status: "available" }),
      Vehicle.countDocuments({ tenantId, status: "rented" }),
      Vehicle.countDocuments({ tenantId, status: "maintenance" }),
    ]);

    const utilizationRate =
      totalVehicles > 0
        ? Math.round((rentedVehicles / totalVehicles) * 100)
        : 0;

    // Booking metrics
    const [activeBookings, pendingBookings, completedBookings] =
      await Promise.all([
        Booking.countDocuments({
          tenantId,
          status: "active",
        }),
        Booking.countDocuments({
          tenantId,
          status: "pending",
        }),
        Booking.countDocuments({
          tenantId,
          status: "completed",
          checkinDate: {
            $gte: startOfMonth,
            $lte: endOfMonth,
          },
        }),
      ]);

    // Customer metrics
    const [totalCustomers, activeCustomers] = await Promise.all([
      Customer.countDocuments({ tenantId }),
      Customer.countDocuments({ tenantId, blacklisted: false }),
    ]);

    // Financial metrics
    const [monthlyRevenueResult, monthlyExpensesResult] = await Promise.all([
      Booking.aggregate([
        {
          $match: {
            tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
            status: "completed",
            checkinDate: {
              $gte: startOfMonth,
              $lte: endOfMonth,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" },
          },
        },
      ]),
      Expense.aggregate([
        {
          $match: {
            tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
            date: {
              $gte: startOfMonth,
              $lte: endOfMonth,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),
    ]);

    const monthlyRevenue = monthlyRevenueResult[0]?.total || 0;
    const monthlyExpenses = monthlyExpensesResult[0]?.total || 0;
    const netProfit = monthlyRevenue - monthlyExpenses;

    // Operational metrics
    const [overdueMaintenance, pendingViolations, overdueInvoices] =
      await Promise.all([
        Vehicle.countDocuments({
          tenantId,
          nextMaintenanceDate: { $lt: now },
          status: { $ne: "maintenance" },
        }),
        Violation.countDocuments({
          tenantId,
          status: "pending",
        }),
        Invoice.countDocuments({
          tenantId,
          status: "overdue",
        }),
      ]);

    // Upcoming maintenance (within 7 days)
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    const upcomingMaintenance = await Vehicle.countDocuments({
      tenantId,
      nextMaintenanceDate: {
        $gte: now,
        $lte: sevenDaysFromNow,
      },
      status: { $ne: "maintenance" },
    });

    return {
      success: true,
      data: {
        fleet: {
          total: totalVehicles,
          available: availableVehicles,
          rented: rentedVehicles,
          maintenance: maintenanceVehicles,
          utilizationRate,
        },
        bookings: {
          active: activeBookings,
          pending: pendingBookings,
          completed: completedBookings,
        },
        customers: {
          total: totalCustomers,
          active: activeCustomers,
        },
        financial: {
          monthlyRevenue,
          monthlyExpenses,
          netProfit,
        },
        operational: {
          overdueMaintenance,
          upcomingMaintenance,
          pendingViolations,
          overdueInvoices,
        },
      },
    };
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    return {
      success: false,
      message: "فشل في جلب إحصائيات لوحة التحكم",
    };
  }
}

