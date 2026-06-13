/**
 * MongoDB Database Seeding Script
 *
 * This script populates the database with sample data for testing.
 *
 * Usage:
 *   pnpm seed
 *   or
 *   npx tsx scripts/seed-database.ts
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "../lib/mongo";

// Import all models
import Plan from "../models/Plan";
import Tenant from "../models/Tenant";
import User from "../models/User";
import Branch from "../models/Branch";
import Vehicle from "../models/Vehicle";
import Customer from "../models/Customer";
import Booking from "../models/Booking";
import Employee from "../models/Employee";
import Maintenance from "../models/Maintenance";
import Expense from "../models/Expense";
import Invoice from "../models/Invoice";
import Violation from "../models/Violation";
import MarketplaceRequest from "../models/MarketplaceRequest";
import MarketplaceOffer from "../models/MarketplaceOffer";
import Subscription from "../models/Subscription";
import AuditLog from "../models/AuditLog";
import Notification from "../models/Notification";

// Helper function to hash passwords
async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");
    await connectToDatabase();

    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log("🗑️  Clearing existing data...");
    await Promise.all([
      Plan.deleteMany({}),
      Tenant.deleteMany({}),
      User.deleteMany({}),
      Branch.deleteMany({}),
      Vehicle.deleteMany({}),
      Customer.deleteMany({}),
      Booking.deleteMany({}),
      Employee.deleteMany({}),
      Maintenance.deleteMany({}),
      Expense.deleteMany({}),
      Invoice.deleteMany({}),
      Violation.deleteMany({}),
      MarketplaceRequest.deleteMany({}),
      MarketplaceOffer.deleteMany({}),
      Subscription.deleteMany({}),
      AuditLog.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    // 1. Create Plans
    console.log("📦 Creating subscription plans...");
    const plans = await Plan.insertMany([
      {
        name: "تجريبي",
        description: "خطة تجريبية مجانية لمدة 30 يوم",
        price: 0,
        billingCycle: "monthly",
        maxVehicles: 10,
        maxUsers: 5,
        features: ["حتى 10 سيارات", "5 مستخدمين", "30 يوم مجاناً", "دعم أساسي"],
        isActive: true,
      },
      {
        name: "عادي",
        description: "خطة مناسبة للمكاتب الصغيرة",
        price: 1500,
        billingCycle: "monthly",
        maxVehicles: 50,
        maxUsers: 10,
        features: [
          "حتى 50 سيارة",
          "10 مستخدمين",
          "دعم فني",
          "تقارير متقدمة",
          "نسخ احتياطي يومي",
        ],
        isActive: true,
      },
      {
        name: "مميز",
        description: "خطة شاملة للمكاتب الكبيرة",
        price: 2500,
        billingCycle: "monthly",
        maxVehicles: 0, // Unlimited
        maxUsers: 0, // Unlimited
        features: [
          "سيارات غير محدودة",
          "مستخدمين غير محدودين",
          "دعم ذو أولوية",
          "تقارير مخصصة",
          "API متقدم",
          "مدير حساب مخصص",
        ],
        isActive: true,
      },
    ]);

    const trialPlan = plans[0];
    const standardPlan = plans[1];
    const premiumPlan = plans[2];

    // 2. Create Tenants
    console.log("🏢 Creating tenants...");
    const tenants = await Tenant.insertMany([
      {
        name: "مكتب الرياض للتأجير",
        email: "info@riyadh-rental.sa",
        commercial_number: "CR-1012345678",
        tax_number: "300000000000001",
        phone: "+966501234567",
        address: "الرياض، حي العليا، شارع الملك فهد",
        subscription_plan: premiumPlan._id,
        subscription_status: "active",
        subscription_start_date: new Date("2024-01-01"),
        subscription_end_date: new Date("2025-01-01"),
        max_vehicles: 0,
        max_users: 0,
        isActive: true,
      },
      {
        name: "مؤسسة جدة للسيارات",
        email: "info@jeddah-cars.sa",
        commercial_number: "CR-2012345678",
        tax_number: "300000000000002",
        phone: "+966502345678",
        address: "جدة، حي الزهراء، شارع التحلية",
        subscription_plan: standardPlan._id,
        subscription_status: "active",
        subscription_start_date: new Date("2024-02-01"),
        subscription_end_date: new Date("2025-02-01"),
        max_vehicles: 50,
        max_users: 10,
        isActive: true,
      },
      {
        name: "شركة الدمام للنقل",
        email: "info@dammam-transport.sa",
        commercial_number: "CR-3012345678",
        tax_number: "300000000000003",
        phone: "+966503456789",
        address: "الدمام، حي الفيصلية، طريق الكورنيش",
        subscription_plan: trialPlan._id,
        subscription_status: "active",
        subscription_start_date: new Date("2024-03-01"),
        subscription_end_date: new Date("2024-04-01"),
        max_vehicles: 10,
        max_users: 5,
        isActive: true,
      },
    ]);

    const tenant1 = tenants[0];
    const tenant2 = tenants[1];
    const tenant3 = tenants[2];

    // 3. Create Users
    console.log("👥 Creating users...");
    const adminPassword = await hashPassword("123456");
    const userPassword = await hashPassword("123456");

    const users = await User.insertMany([
      // Admin user (no tenantId)
      {
        name: "مدير النظام",
        email: "admin@rentopia.sa",
        mobile_number: "+966500000000",
        job_number: "ADMIN-001",
        job_title: "مدير النظام",
        role: "admin",
        password: adminPassword,
        isActive: true,
      },
      // Tenant 1 users
      {
        name: "أحمد محمد العلي",
        email: "ahmad@riyadh-rental.sa",
        mobile_number: "+966501111111",
        job_number: "EMP-001",
        job_title: "مدير المكتب",
        role: "owner",
        tenantId: tenant1._id,
        password: userPassword,
        isActive: true,
      },
      {
        name: "خالد عبدالله السالم",
        email: "khalid@riyadh-rental.sa",
        mobile_number: "+966501111112",
        job_number: "EMP-002",
        job_title: "مدير العمليات",
        role: "manager",
        tenantId: tenant1._id,
        password: userPassword,
        isActive: true,
      },
      {
        name: "فهد إبراهيم",
        email: "fahad@riyadh-rental.sa",
        mobile_number: "+966501111113",
        job_number: "EMP-003",
        job_title: "موظف مبيعات",
        role: "employee",
        tenantId: tenant1._id,
        password: userPassword,
        isActive: true,
      },
      // Tenant 2 users
      {
        name: "محمد علي الجهني",
        email: "mohammed@jeddah-cars.sa",
        mobile_number: "+966502222221",
        job_number: "EMP-004",
        job_title: "مدير المكتب",
        role: "owner",
        tenantId: tenant2._id,
        password: userPassword,
        isActive: true,
      },
      {
        name: "سارة أحمد",
        email: "sara@jeddah-cars.sa",
        mobile_number: "+966502222222",
        job_number: "EMP-005",
        job_title: "موظفة مالية",
        role: "finance",
        tenantId: tenant2._id,
        password: userPassword,
        isActive: true,
      },
      // Tenant 3 users
      {
        name: "عبدالرحمن صالح",
        email: "abdulrahman@dammam-transport.sa",
        mobile_number: "+966503333331",
        job_number: "EMP-006",
        job_title: "مدير المكتب",
        role: "owner",
        tenantId: tenant3._id,
        password: userPassword,
        isActive: true,
      },
    ]);

    const adminUser = users[0];
    const tenant1Owner = users[1];
    const tenant1Manager = users[2];
    const tenant2Owner = users[4];

    // 4. Create Branches
    console.log("🏪 Creating branches...");
    const branches = await Branch.insertMany([
      {
        tenantId: tenant1._id,
        name: "الفرع الرئيسي - الرياض",
        city: "الرياض",
        address: "الرياض، حي العليا، شارع الملك فهد",
        phone: "+966501234567",
        manager: tenant1Manager._id,
        vehiclesCount: 0,
        isActive: true,
      },
      {
        tenantId: tenant1._id,
        name: "فرع الخرج",
        city: "الخرج",
        address: "الخرج، حي النهضة",
        phone: "+966501234568",
        manager: tenant1Manager._id,
        vehiclesCount: 0,
        isActive: true,
      },
      {
        tenantId: tenant2._id,
        name: "الفرع الرئيسي - جدة",
        city: "جدة",
        address: "جدة، حي الزهراء، شارع التحلية",
        phone: "+966502345678",
        manager: tenant2Owner._id,
        vehiclesCount: 0,
        isActive: true,
      },
      {
        tenantId: tenant3._id,
        name: "الفرع الرئيسي - الدمام",
        city: "الدمام",
        address: "الدمام، حي الفيصلية",
        phone: "+966503456789",
        vehiclesCount: 0,
        isActive: true,
      },
    ]);

    const branch1 = branches[0];
    const branch2 = branches[1];
    const branch3 = branches[2];
    const branch4 = branches[3];

    // 5. Create Vehicles
    console.log("🚗 Creating vehicles...");
    const vehicles = await Vehicle.insertMany([
      // Tenant 1 vehicles
      {
        tenantId: tenant1._id,
        branchId: branch1._id,
        brand: "تويوتا",
        model: "كامري",
        year: 2024,
        color: "أبيض",
        plateNumber: "أ ب ج 1234",
        vin: "JTDBR32E123456789",
        status: "available",
        category: "سيدان",
        purchasePrice: 120000,
        dailyRate: 200,
        weeklyRate: 1200,
        monthlyRate: 4500,
        mileage: 15000,
        fuelLevel: 100,
        availableForSharing: true,
        lastMaintenanceDate: new Date("2024-02-15"),
        nextMaintenanceDate: new Date("2024-05-15"),
      },
      {
        tenantId: tenant1._id,
        branchId: branch1._id,
        brand: "هونداي",
        model: "سوناتا",
        year: 2023,
        color: "أسود",
        plateNumber: "د ه و 5678",
        vin: "5NPE34AF123456789",
        status: "rented",
        category: "سيدان",
        purchasePrice: 110000,
        dailyRate: 180,
        weeklyRate: 1100,
        monthlyRate: 4000,
        mileage: 25000,
        fuelLevel: 75,
        availableForSharing: false,
        lastMaintenanceDate: new Date("2024-01-20"),
        nextMaintenanceDate: new Date("2024-04-20"),
      },
      {
        tenantId: tenant1._id,
        branchId: branch1._id,
        brand: "نيسان",
        model: "ألتيما",
        year: 2024,
        color: "فضي",
        plateNumber: "ك ل م 9012",
        vin: "1N4BL4CV123456789",
        status: "maintenance",
        category: "سيدان",
        purchasePrice: 115000,
        dailyRate: 190,
        weeklyRate: 1150,
        monthlyRate: 4200,
        mileage: 8000,
        fuelLevel: 50,
        availableForSharing: true,
        lastMaintenanceDate: new Date("2024-03-01"),
        nextMaintenanceDate: new Date("2024-06-01"),
      },
      {
        tenantId: tenant1._id,
        branchId: branch2._id,
        brand: "شيفروليه",
        model: "ماليبو",
        year: 2023,
        color: "أزرق",
        plateNumber: "ن س ع 3456",
        vin: "1G1ZD5ST123456789",
        status: "available",
        category: "سيدان",
        purchasePrice: 105000,
        dailyRate: 170,
        weeklyRate: 1000,
        monthlyRate: 3800,
        mileage: 20000,
        fuelLevel: 90,
        availableForSharing: true,
      },
      {
        tenantId: tenant1._id,
        branchId: branch1._id,
        brand: "كيا",
        model: "أوبتيما",
        year: 2024,
        color: "أبيض",
        plateNumber: "ص ض ط 7890",
        vin: "5XXGT4L123456789",
        status: "available",
        category: "سيدان",
        purchasePrice: 100000,
        dailyRate: 160,
        weeklyRate: 950,
        monthlyRate: 3500,
        mileage: 5000,
        fuelLevel: 100,
        availableForSharing: true,
      },
      // Tenant 2 vehicles
      {
        tenantId: tenant2._id,
        branchId: branch3._id,
        brand: "تويوتا",
        model: "كورولا",
        year: 2023,
        color: "أحمر",
        plateNumber: "ق ر ش 1111",
        vin: "JTDBR32E987654321",
        status: "available",
        category: "سيدان",
        purchasePrice: 85000,
        dailyRate: 120,
        weeklyRate: 750,
        monthlyRate: 2800,
        mileage: 30000,
        fuelLevel: 80,
        availableForSharing: true,
      },
      {
        tenantId: tenant2._id,
        branchId: branch3._id,
        brand: "هونداي",
        model: "إلنترا",
        year: 2024,
        color: "أبيض",
        plateNumber: "ت ث ج 2222",
        vin: "5NPE34AF987654321",
        status: "rented",
        category: "سيدان",
        purchasePrice: 90000,
        dailyRate: 130,
        weeklyRate: 800,
        monthlyRate: 3000,
        mileage: 12000,
        fuelLevel: 60,
        availableForSharing: false,
      },
      // Tenant 3 vehicles
      {
        tenantId: tenant3._id,
        branchId: branch4._id,
        brand: "نيسان",
        model: "سنترا",
        year: 2023,
        color: "أسود",
        plateNumber: "ح خ د 3333",
        vin: "1N4BL4CV987654321",
        status: "available",
        category: "سيدان",
        purchasePrice: 80000,
        dailyRate: 110,
        weeklyRate: 700,
        monthlyRate: 2500,
        mileage: 35000,
        fuelLevel: 70,
        availableForSharing: true,
      },
    ]);

    const vehicle1 = vehicles[0];
    const vehicle2 = vehicles[1];
    const vehicle3 = vehicles[2];
    const vehicle6 = vehicles[5];
    const vehicle7 = vehicles[6];

    // Update branch vehicle counts
    await Branch.updateOne(
      { _id: branch1._id },
      { $set: { vehiclesCount: 4 } }
    );
    await Branch.updateOne(
      { _id: branch2._id },
      { $set: { vehiclesCount: 1 } }
    );
    await Branch.updateOne(
      { _id: branch3._id },
      { $set: { vehiclesCount: 2 } }
    );
    await Branch.updateOne(
      { _id: branch4._id },
      { $set: { vehiclesCount: 1 } }
    );

    // 6. Create Customers
    console.log("👤 Creating customers...");
    const customers = await Customer.insertMany([
      {
        tenantId: tenant1._id,
        name: "عبدالله محمد الأحمد",
        email: "abdullah.ahmad@example.com",
        phone: "+966501111111",
        idNumber: "1012345678",
        licenseNumber: "DL-123456",
        address: "الرياض، حي النرجس",
        blacklisted: false,
        totalContracts: 5,
        totalSpent: 15000,
        registrationDate: new Date("2023-06-01"),
      },
      {
        tenantId: tenant1._id,
        name: "فاطمة علي السعيد",
        email: "fatima.saeed@example.com",
        phone: "+966501111112",
        idNumber: "1012345679",
        licenseNumber: "DL-123457",
        address: "الرياض، حي العليا",
        blacklisted: false,
        totalContracts: 3,
        totalSpent: 8500,
        registrationDate: new Date("2023-08-15"),
      },
      {
        tenantId: tenant1._id,
        name: "محمد خالد الزهراني",
        email: "mohammed.zahrani@example.com",
        phone: "+966501111113",
        idNumber: "1012345680",
        licenseNumber: "DL-123458",
        address: "الرياض، حي الملقا",
        blacklisted: true,
        blacklistReason: "عدم دفع المستحقات",
        totalContracts: 2,
        totalSpent: 5000,
        registrationDate: new Date("2023-09-20"),
      },
      {
        tenantId: tenant2._id,
        name: "سعد عبدالرحمن",
        email: "saad.abdulrahman@example.com",
        phone: "+966502222221",
        idNumber: "2012345678",
        licenseNumber: "DL-223456",
        address: "جدة، حي الزهراء",
        blacklisted: false,
        totalContracts: 8,
        totalSpent: 24000,
        registrationDate: new Date("2023-05-10"),
      },
      {
        tenantId: tenant2._id,
        name: "نورة أحمد",
        email: "nora.ahmad@example.com",
        phone: "+966502222222",
        idNumber: "2012345679",
        licenseNumber: "DL-223457",
        address: "جدة، حي الصفا",
        blacklisted: false,
        totalContracts: 4,
        totalSpent: 12000,
        registrationDate: new Date("2023-10-01"),
      },
      {
        tenantId: tenant3._id,
        name: "يوسف صالح المطيري",
        email: "youssef.mutairi@example.com",
        phone: "+966503333331",
        idNumber: "3012345678",
        licenseNumber: "DL-323456",
        address: "الدمام، حي الفيصلية",
        blacklisted: false,
        totalContracts: 2,
        totalSpent: 5500,
        registrationDate: new Date("2024-01-15"),
      },
    ]);

    const customer1 = customers[0];
    const customer2 = customers[1];
    const customer4 = customers[3];
    const customer5 = customers[4];

    // 7. Create Bookings
    console.log("📅 Creating bookings...");
    const bookings = await Booking.insertMany([
      {
        tenantId: tenant1._id,
        bookingNumber: "BK20240001",
        vehicleId: vehicle2._id,
        customerId: customer1._id,
        startDate: new Date("2024-03-10"),
        endDate: new Date("2024-03-20"),
        status: "active",
        totalAmount: 1800,
        deposit: 500,
        startMileage: 24000,
        startFuel: 100,
        checkoutDate: new Date("2024-03-10"),
        checkoutBy: tenant1Manager._id,
      },
      {
        tenantId: tenant1._id,
        bookingNumber: "BK20240002",
        vehicleId: vehicle1._id,
        customerId: customer2._id,
        startDate: new Date("2024-03-15"),
        endDate: new Date("2024-03-25"),
        status: "pending",
        totalAmount: 2000,
        deposit: 600,
      },
      {
        tenantId: tenant1._id,
        bookingNumber: "BK20240003",
        vehicleId: vehicle3._id,
        customerId: customer1._id,
        startDate: new Date("2024-02-01"),
        endDate: new Date("2024-02-10"),
        status: "completed",
        totalAmount: 1710,
        deposit: 500,
        startMileage: 7500,
        endMileage: 8200,
        startFuel: 100,
        endFuel: 80,
        checkoutDate: new Date("2024-02-01"),
        checkinDate: new Date("2024-02-10"),
        checkoutBy: tenant1Manager._id,
        checkinBy: tenant1Manager._id,
      },
      {
        tenantId: tenant2._id,
        bookingNumber: "BK20240004",
        vehicleId: vehicle7._id,
        customerId: customer4._id,
        startDate: new Date("2024-03-12"),
        endDate: new Date("2024-03-19"),
        status: "active",
        totalAmount: 910,
        deposit: 300,
        startMileage: 11000,
        startFuel: 100,
        checkoutDate: new Date("2024-03-12"),
        checkoutBy: tenant2Owner._id,
      },
      {
        tenantId: tenant2._id,
        bookingNumber: "BK20240005",
        vehicleId: vehicle6._id,
        customerId: customer5._id,
        startDate: new Date("2024-02-15"),
        endDate: new Date("2024-02-22"),
        status: "completed",
        totalAmount: 840,
        deposit: 250,
        startMileage: 28000,
        endMileage: 28840,
        startFuel: 100,
        endFuel: 70,
        checkoutDate: new Date("2024-02-15"),
        checkinDate: new Date("2024-02-22"),
        checkoutBy: tenant2Owner._id,
        checkinBy: tenant2Owner._id,
      },
    ]);

    const booking1 = bookings[0];
    const booking3 = bookings[2];
    const booking5 = bookings[4];

    // 8. Create Employees
    console.log("👷 Creating employees...");
    const employees = await Employee.insertMany([
      {
        tenantId: tenant1._id,
        branchId: branch1._id,
        name: "عمر حسن",
        email: "omar.hassan@riyadh-rental.sa",
        phone: "+966501111114",
        idNumber: "1012345681",
        position: "موظف استقبال",
        hireDate: new Date("2023-07-01"),
        salary: 5000,
        status: "active",
      },
      {
        tenantId: tenant1._id,
        branchId: branch1._id,
        name: "ليلى محمد",
        email: "layla.mohammed@riyadh-rental.sa",
        phone: "+966501111115",
        idNumber: "1012345682",
        position: "موظفة مبيعات",
        hireDate: new Date("2023-09-15"),
        salary: 5500,
        status: "active",
      },
      {
        tenantId: tenant1._id,
        branchId: branch2._id,
        name: "طارق علي",
        email: "tariq.ali@riyadh-rental.sa",
        phone: "+966501111116",
        idNumber: "1012345683",
        position: "مدير فرع",
        hireDate: new Date("2023-05-01"),
        salary: 8000,
        status: "active",
      },
      {
        tenantId: tenant2._id,
        branchId: branch3._id,
        name: "ريم عبدالله",
        email: "reem.abdullah@jeddah-cars.sa",
        phone: "+966502222223",
        idNumber: "2012345680",
        position: "موظفة مالية",
        hireDate: new Date("2023-08-01"),
        salary: 6000,
        status: "active",
      },
    ]);

    const employee1 = employees[0];
    const employee2 = employees[1];

    // 9. Create Maintenance Records
    console.log("🔧 Creating maintenance records...");
    const maintenanceRecords = await Maintenance.insertMany([
      {
        tenantId: tenant1._id,
        vehicleId: vehicle3._id,
        type: "routine",
        date: new Date("2024-03-05"),
        mileage: 8000,
        cost: 500,
        description: "صيانة دورية - تغيير زيت وفلتر",
        workshop: "مركز الصيانة المتخصص",
        nextServiceDate: new Date("2024-06-05"),
      },
      {
        tenantId: tenant1._id,
        vehicleId: vehicle1._id,
        type: "repair",
        date: new Date("2024-02-20"),
        mileage: 14000,
        cost: 1200,
        description: "إصلاح نظام الفرامل",
        workshop: "ورشة الإصلاح السريع",
      },
      {
        tenantId: tenant1._id,
        vehicleId: vehicle2._id,
        type: "routine",
        date: new Date("2024-01-20"),
        mileage: 23000,
        cost: 600,
        description: "صيانة دورية",
        workshop: "مركز الصيانة المتخصص",
        nextServiceDate: new Date("2024-04-20"),
      },
      {
        tenantId: tenant2._id,
        vehicleId: vehicle6._id,
        type: "routine",
        date: new Date("2024-02-10"),
        mileage: 29000,
        cost: 450,
        description: "صيانة دورية",
        workshop: "مركز الصيانة جدة",
        nextServiceDate: new Date("2024-05-10"),
      },
    ]);

    // 10. Create Expenses
    console.log("💰 Creating expenses...");
    const expenses = await Expense.insertMany([
      {
        tenantId: tenant1._id,
        branchId: branch1._id,
        employeeId: employee1._id,
        category: "maintenance",
        expenseType: "variable",
        amount: 500,
        date: new Date("2024-03-05"),
        description: "صيانة سيارة - تغيير زيت",
      },
      {
        tenantId: tenant1._id,
        branchId: branch1._id,
        category: "fuel",
        expenseType: "variable",
        amount: 300,
        date: new Date("2024-03-10"),
        description: "تعبئة وقود للسيارات",
      },
      {
        tenantId: tenant1._id,
        branchId: branch1._id,
        employeeId: employee2._id,
        category: "salary",
        expenseType: "fixed",
        amount: 5000,
        date: new Date("2024-03-01"),
        description: "راتب موظف - مارس",
        recurring: true,
        recurringFrequency: "monthly",
      },
      {
        tenantId: tenant1._id,
        branchId: branch1._id,
        category: "rent",
        expenseType: "fixed",
        amount: 15000,
        date: new Date("2024-03-01"),
        description: "إيجار الفرع الرئيسي - مارس",
        recurring: true,
        recurringFrequency: "monthly",
      },
      {
        tenantId: tenant2._id,
        branchId: branch3._id,
        category: "maintenance",
        expenseType: "variable",
        amount: 450,
        date: new Date("2024-02-10"),
        description: "صيانة دورية",
      },
    ]);

    // 11. Create Invoices
    console.log("🧾 Creating invoices...");
    const invoices = await Invoice.insertMany([
      {
        tenantId: tenant1._id,
        bookingId: booking3._id,
        customerId: customer1._id,
        invoiceNumber: "INV-2024-001",
        issueDate: new Date("2024-02-01"),
        dueDate: new Date("2024-02-15"),
        subtotal: 1710,
        tax: 256.5,
        total: 1966.5,
        status: "paid",
        paymentMethod: "card",
        paidDate: new Date("2024-02-01"),
      },
      {
        tenantId: tenant1._id,
        bookingId: booking1._id,
        customerId: customer1._id,
        invoiceNumber: "INV-2024-002",
        issueDate: new Date("2024-03-10"),
        dueDate: new Date("2024-03-24"),
        subtotal: 1800,
        tax: 270,
        total: 2070,
        status: "sent",
      },
      {
        tenantId: tenant2._id,
        bookingId: booking5._id,
        customerId: customer5._id,
        invoiceNumber: "INV-2024-003",
        issueDate: new Date("2024-02-15"),
        dueDate: new Date("2024-03-01"),
        subtotal: 840,
        tax: 126,
        total: 966,
        status: "paid",
        paymentMethod: "cash",
        paidDate: new Date("2024-02-15"),
      },
    ]);

    // 12. Create Violations
    console.log("⚠️  Creating violations...");
    const violations = await Violation.insertMany([
      {
        tenantId: tenant1._id,
        bookingId: booking3._id,
        vehicleId: vehicle3._id,
        customerId: customer1._id,
        type: "traffic",
        violationNumber: "VIO-2024-001",
        description: "مخالفة سرعة - 120 كم/س في منطقة 80",
        fine: 300,
        status: "pending",
        date: new Date("2024-02-05"),
        location: "طريق الملك فهد",
      },
      {
        tenantId: tenant1._id,
        bookingId: booking3._id,
        vehicleId: vehicle3._id,
        customerId: customer1._id,
        type: "accident",
        violationNumber: "VIO-2024-002",
        description: "حادث بسيط - خدش في الباب الأمامي",
        fine: 0,
        status: "paid",
        date: new Date("2024-02-08"),
        location: "الرياض، حي العليا",
      },
    ]);

    // 13. Create Marketplace Requests
    console.log("🛒 Creating marketplace requests...");
    const marketplaceRequests = await MarketplaceRequest.insertMany([
      {
        requestingTenantId: tenant1._id,
        requestingTenantName: "مكتب الرياض للتأجير",
        vehicleCategory: "سيدان",
        startDate: new Date("2024-04-01"),
        endDate: new Date("2024-04-15"),
        proposedPrice: 2000,
        status: "pending",
      },
      {
        requestingTenantId: tenant2._id,
        requestingTenantName: "مؤسسة جدة للسيارات",
        vehicleCategory: "SUV",
        startDate: new Date("2024-04-10"),
        endDate: new Date("2024-04-20"),
        proposedPrice: 3000,
        status: "pending",
      },
    ]);

    const request1 = marketplaceRequests[0];
    const request2 = marketplaceRequests[1];

    // 14. Create Marketplace Offers
    console.log("💼 Creating marketplace offers...");
    await MarketplaceOffer.insertMany([
      {
        requestId: request1._id,
        offeringTenantId: tenant2._id,
        offeringTenantName: "مؤسسة جدة للسيارات",
        vehicleId: vehicle6._id,
        proposedPrice: 1900,
        status: "pending",
        message: "متاح للاستئجار",
      },
      {
        requestId: request2._id,
        offeringTenantId: tenant1._id,
        offeringTenantName: "مكتب الرياض للتأجير",
        vehicleId: vehicle1._id,
        proposedPrice: 2800,
        status: "pending",
        message: "سيارة متاحة",
      },
    ]);

    // 15. Create Subscriptions
    console.log("📋 Creating subscriptions...");
    await Subscription.insertMany([
      {
        tenantId: tenant1._id,
        planId: premiumPlan._id,
        status: "active",
        startDate: new Date("2024-01-01"),
        endDate: new Date("2025-01-01"),
        nextBillingDate: new Date("2024-04-01"),
        amount: 2500,
        paymentMethod: "bank_transfer",
        autoRenew: true,
      },
      {
        tenantId: tenant2._id,
        planId: standardPlan._id,
        status: "active",
        startDate: new Date("2024-02-01"),
        endDate: new Date("2025-02-01"),
        nextBillingDate: new Date("2024-05-01"),
        amount: 1500,
        paymentMethod: "bank_transfer",
        autoRenew: true,
      },
      {
        tenantId: tenant3._id,
        planId: trialPlan._id,
        status: "active",
        startDate: new Date("2024-03-01"),
        endDate: new Date("2024-04-01"),
        nextBillingDate: new Date("2024-04-01"),
        amount: 0,
        paymentMethod: "none",
        autoRenew: false,
      },
    ]);

    // 16. Create Audit Logs
    console.log("📝 Creating audit logs...");
    await AuditLog.insertMany([
      {
        tenantId: tenant1._id,
        userId: tenant1Owner._id,
        action: "create",
        entity: "Vehicle",
        entityId: vehicle1._id,
        details: "تم إضافة سيارة جديدة: تويوتا كامري 2024",
        ipAddress: "192.168.1.100",
        severity: "low",
      },
      {
        tenantId: tenant1._id,
        userId: tenant1Manager._id,
        action: "create",
        entity: "Booking",
        entityId: booking1._id,
        details: "تم إنشاء حجز جديد: BK20240001",
        ipAddress: "192.168.1.101",
        severity: "low",
      },
      {
        tenantId: tenant1._id,
        userId: tenant1Manager._id,
        action: "update",
        entity: "Vehicle",
        entityId: vehicle2._id,
        details: "تغيير حالة السيارة إلى: مؤجرة",
        ipAddress: "192.168.1.101",
        severity: "medium",
      },
      {
        tenantId: tenant1._id,
        userId: tenant1Owner._id,
        action: "delete",
        entity: "Customer",
        entityId: customers[2]._id,
        details: "تم حذف عميل: محمد خالد الزهراني",
        ipAddress: "192.168.1.100",
        severity: "high",
      },
    ]);

    // 17. Create Notifications
    console.log("🔔 Creating notifications...");
    await Notification.insertMany([
      {
        tenantId: tenant1._id,
        userId: tenant1Owner._id,
        title: "حجز جديد",
        message: "تم إنشاء حجز جديد رقم BK20240002",
        type: "info",
        read: false,
        link: "/rental/bookings",
      },
      {
        tenantId: tenant1._id,
        userId: tenant1Manager._id,
        title: "صيانة مستحقة",
        message: "سيارة تويوتا كامري تحتاج صيانة دورية",
        type: "warning",
        read: false,
        link: "/rental/maintenance",
      },
      {
        tenantId: tenant1._id,
        userId: tenant1Owner._id,
        title: "فاتورة جديدة",
        message: "تم إنشاء فاتورة رقم INV-2024-002",
        type: "success",
        read: true,
        link: "/rental/invoices",
      },
      {
        tenantId: tenant2._id,
        userId: tenant2Owner._id,
        title: "عرض جديد في السوق",
        message: "تم استلام عرض جديد على طلبك",
        type: "info",
        read: false,
        link: "/rental/marketplace",
      },
    ]);

    console.log("✅ Database seeding completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`   - Plans: ${plans.length}`);
    console.log(`   - Tenants: ${tenants.length}`);
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Branches: ${branches.length}`);
    console.log(`   - Vehicles: ${vehicles.length}`);
    console.log(`   - Customers: ${customers.length}`);
    console.log(`   - Bookings: ${bookings.length}`);
    console.log(`   - Employees: ${employees.length}`);
    console.log(`   - Maintenance Records: ${maintenanceRecords.length}`);
    console.log(`   - Expenses: ${expenses.length}`);
    console.log(`   - Invoices: ${invoices.length}`);
    console.log(`   - Violations: ${violations.length}`);
    console.log(`   - Marketplace Requests: ${marketplaceRequests.length}`);
    console.log(`   - Subscriptions: 3`);
    console.log(`   - Audit Logs: 4`);
    console.log(`   - Notifications: 4`);

    console.log("\n🔑 Test Credentials:");
    console.log("   Admin:");
    console.log("     Email: admin@rentopia.sa");
    console.log("     Password: admin123");
    console.log("\n   Tenant 1 (Riyadh Rental):");
    console.log("     Email: ahmad@riyadh-rental.sa");
    console.log("     Password: password123");
    console.log("\n   Tenant 2 (Jeddah Cars):");
    console.log("     Email: mohammed@jeddah-cars.sa");
    console.log("     Password: password123");
    console.log("\n   Tenant 3 (Dammam Transport):");
    console.log("     Email: abdulrahman@dammam-transport.sa");
    console.log("     Password: password123");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

// Run the seeding function
seedDatabase();
