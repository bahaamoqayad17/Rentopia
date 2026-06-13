"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant } from "@/lib/auth";
import Booking from "@/models/Booking";
import Vehicle from "@/models/Vehicle";
import Customer from "@/models/Customer";
import Expense from "@/models/Expense";
import Invoice from "@/models/Invoice";
import Maintenance from "@/models/Maintenance";
import Violation from "@/models/Violation";
import mongoose from "mongoose";

interface ReportFilters {
  startDate: Date;
  endDate: Date;
  branchId?: string;
}

/**
 * Generate comprehensive dashboard report
 */
export async function getDashboardReport(filters?: ReportFilters) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const startDate = filters?.startDate || new Date(new Date().setDate(1));
    const endDate = filters?.endDate || new Date();

    const matchQuery: any = {
      tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    };

    if (filters?.branchId) {
      matchQuery.branchId = new mongoose.Types.ObjectId(filters.branchId);
    }

    // Fleet stats
    const fleetStats = await Vehicle.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    // Booking stats
    const bookingStats = await Booking.aggregate([
      {
        $match: {
          ...matchQuery,
          status: "completed",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          count: { $sum: 1 },
          avgAmount: { $avg: "$totalAmount" },
        },
      },
    ]);

    // Revenue by month
    const revenueByMonth = await Booking.aggregate([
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
          _id: {
            year: { $year: "$checkinDate" },
            month: { $month: "$checkinDate" },
          },
          revenue: { $sum: "$totalAmount" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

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

    // Top performing vehicles
    const topVehicles = await Booking.aggregate([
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
          _id: "$vehicleId",
          revenue: { $sum: "$totalAmount" },
          bookings: { $sum: 1 },
        },
      },
      {
        $sort: { revenue: -1 },
      },
      {
        $limit: 10,
      },
      {
        $lookup: {
          from: "vehicles",
          localField: "_id",
          foreignField: "_id",
          as: "vehicle",
        },
      },
      {
        $unwind: "$vehicle",
      },
      {
        $project: {
          vehicleId: "$_id",
          vehicleName: {
            $concat: ["$vehicle.brand", " ", "$vehicle.model"],
          },
          revenue: 1,
          bookings: 1,
        },
      },
    ]);

    // Customer statistics
    const customerStats = await Customer.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          totalSpent: { $sum: "$totalSpent" },
          avgSpent: { $avg: "$totalSpent" },
        },
      },
    ]);

    return {
      success: true,
      data: {
        fleetStats,
        bookingStats: bookingStats[0] || {
          totalRevenue: 0,
          count: 0,
          avgAmount: 0,
        },
        revenueByMonth,
        expensesByCategory,
        topVehicles,
        customerStats: customerStats[0] || {
          total: 0,
          totalSpent: 0,
          avgSpent: 0,
        },
      },
    };
  } catch (error) {
    console.error("Get dashboard report error:", error);
    return {
      success: false,
      message: "فشل في توليد التقرير",
    };
  }
}

/**
 * Generate vehicle performance report
 */
export async function getVehiclePerformanceReport(vehicleId: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const vehicle = await Vehicle.findOne({
      _id: vehicleId,
      tenantId,
    }).lean();

    if (!vehicle) {
      return {
        success: false,
        message: "السيارة غير موجودة",
      };
    }

    // Booking statistics
    const bookingStats = await Booking.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          vehicleId: new mongoose.Types.ObjectId(vehicleId),
          status: "completed",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          totalBookings: { $sum: 1 },
          avgBookingAmount: { $avg: "$totalAmount" },
          totalDaysRented: {
            $sum: {
              $divide: [
                {
                  $subtract: ["$checkinDate", "$checkoutDate"],
                },
                86400000,
              ],
            },
          },
        },
      },
    ]);

    // Maintenance statistics
    const maintenanceStats = await Maintenance.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          vehicleId: new mongoose.Types.ObjectId(vehicleId),
        },
      },
      {
        $group: {
          _id: null,
          totalCost: { $sum: "$cost" },
          count: { $sum: 1 },
        },
      },
    ]);

    // Utilization rate
    const totalDays = Math.ceil(
      (new Date().getTime() - new Date(vehicle.createdAt).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    const utilizationRate =
      bookingStats[0]?.totalDaysRented > 0
        ? (bookingStats[0].totalDaysRented / totalDays) * 100
        : 0;

    return {
      success: true,
      data: {
        vehicle,
        bookingStats: bookingStats[0] || {
          totalRevenue: 0,
          totalBookings: 0,
          avgBookingAmount: 0,
          totalDaysRented: 0,
        },
        maintenanceStats: maintenanceStats[0] || {
          totalCost: 0,
          count: 0,
        },
        utilizationRate: Math.round(utilizationRate * 100) / 100,
      },
    };
  } catch (error) {
    console.error("Get vehicle performance report error:", error);
    return {
      success: false,
      message: "فشل في توليد تقرير أداء السيارة",
    };
  }
}

/**
 * Generate performance report for all vehicles in tenant
 */
export async function getAllVehiclesPerformanceReport() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    // Get all vehicles
    const vehicles = await Vehicle.find({ tenantId }).lean();

    // Get all bookings for completed status
    const allBookings = await Booking.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          status: "completed",
        },
      },
      {
        $group: {
          _id: "$vehicleId",
          totalRevenue: { $sum: "$totalAmount" },
          bookingsCount: { $sum: 1 },
          totalDaysRented: {
            $sum: {
              $cond: {
                if: { $and: ["$checkoutDate", "$checkinDate"] },
                then: {
                  $divide: [
                    {
                      $subtract: ["$checkinDate", "$checkoutDate"],
                    },
                    86400000,
                  ],
                },
                else: 0,
              },
            },
          },
        },
      },
    ]);

    // Get all maintenance costs
    const allMaintenance = await Maintenance.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
        },
      },
      {
        $group: {
          _id: "$vehicleId",
          maintenanceCosts: { $sum: "$cost" },
        },
      },
    ]);

    // Create maps for quick lookup
    const bookingsMap = new Map();
    allBookings.forEach((b) => {
      bookingsMap.set(b._id.toString(), b);
    });

    const maintenanceMap = new Map();
    allMaintenance.forEach((m) => {
      maintenanceMap.set(m._id.toString(), m);
    });

    // Calculate performance for each vehicle
    const vehiclesPerformance = vehicles.map((vehicle) => {
      const vehicleId = vehicle._id.toString();
      const bookingStats = bookingsMap.get(vehicleId) || {
        totalRevenue: 0,
        bookingsCount: 0,
        totalDaysRented: 0,
      };
      const maintenanceStats = maintenanceMap.get(vehicleId) || {
        maintenanceCosts: 0,
      };

      const purchasePrice = vehicle.purchasePrice || 0;
      const totalRevenue = bookingStats.totalRevenue || 0;
      const maintenanceCosts = maintenanceStats.maintenanceCosts || 0;
      // Insurance and tax are not tracked per vehicle in the current model
      const insuranceCost = 0;
      const taxAmount = 0;
      const totalExpenses = maintenanceCosts + insuranceCost + taxAmount;
      const netProfit = totalRevenue - totalExpenses;
      const roi = purchasePrice > 0 ? (netProfit / purchasePrice) * 100 : 0;

      // Calculate utilization
      const totalDays = Math.ceil(
        (new Date().getTime() - new Date(vehicle.createdAt).getTime()) /
          (1000 * 60 * 60 * 24)
      );
      const utilizationDays = bookingStats.totalDaysRented || 0;
      const utilizationRate =
        totalDays > 0 ? (utilizationDays / totalDays) * 100 : 0;
      const averageDailyRevenue =
        utilizationDays > 0 ? totalRevenue / utilizationDays : 0;

      return {
        vehicleId: vehicleId,
        vehicleName: `${vehicle.brand || ""} ${vehicle.model || ""}`.trim(),
        plateNumber: vehicle.plateNumber || "",
        purchasePrice,
        totalRevenue,
        maintenanceCosts,
        insuranceCost,
        taxAmount,
        totalExpenses,
        netProfit,
        roi: Math.round(roi * 100) / 100,
        utilizationDays,
        totalDays,
        utilizationRate: Math.round(utilizationRate * 100) / 100,
        averageDailyRevenue: Math.round(averageDailyRevenue * 100) / 100,
        bookingsCount: bookingStats.bookingsCount || 0,
      };
    });

    return {
      success: true,
      data: vehiclesPerformance,
    };
  } catch (error) {
    console.error("Get all vehicles performance report error:", error);
    return {
      success: false,
      message: "فشل في توليد تقرير أداء السيارات",
    };
  }
}

/**
 * Generate financial report
 */
export async function getFinancialReport(filters?: ReportFilters) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const startDate = filters?.startDate || new Date(new Date().setDate(1));
    const endDate = filters?.endDate || new Date();

    // Revenue
    const revenue = await Booking.aggregate([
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

    // Expenses
    const expenses = await Expense.aggregate([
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

    // Invoices
    const invoices = await Invoice.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          issueDate: {
            $gte: startDate,
            $lte: endDate,
          },
        },
      },
      {
        $group: {
          _id: "$status",
          total: { $sum: "$total" },
          count: { $sum: 1 },
        },
      },
    ]);

    const totalRevenue = revenue[0]?.total || 0;
    const totalExpenses = expenses[0]?.total || 0;
    const netProfit = totalRevenue - totalExpenses;

    return {
      success: true,
      data: {
        revenue: totalRevenue,
        expenses: totalExpenses,
        netProfit,
        profitMargin:
          totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0,
        invoices,
      },
    };
  } catch (error) {
    console.error("Get financial report error:", error);
    return {
      success: false,
      message: "فشل في توليد التقرير المالي",
    };
  }
}

