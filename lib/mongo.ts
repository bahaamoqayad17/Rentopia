import mongoose from "mongoose";
// Auth & User Models
import "../models/User";
import "../models/PasswordReset";
// Core Business Models
import "../models/Tenant";
import "../models/Branch";
import "../models/Vehicle";
import "../models/Customer";
import "../models/Booking";
import "../models/Employee";
import "../models/Maintenance";
import "../models/Expense";
import "../models/Invoice";
import "../models/Violation";
import "../models/MarketplaceRequest";
import "../models/MarketplaceOffer";
import "../models/Transaction";
// System Models
import "../models/Notification";
import "../models/AuditLog";
import "../models/Plan";
import "../models/Subscription";
import "../models/Contact";

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

export async function connectToDatabase() {
  try {
    mongoose.connect(MONGODB_URI).then((mongoose) => {
      console.log("✅ MongoDB Connected Successfully");
      console.log(`📊 Database: ${mongoose.connection.name}`);
      return mongoose;
    });
  } catch (error) {
    console.error("❌ Error connecting to MongoDB:", error);
    throw error;
  }
}
