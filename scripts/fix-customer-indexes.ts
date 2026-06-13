/**
 * Script to fix customer indexes in MongoDB
 * Run this script to remove old unique indexes and create proper compound indexes
 * 
 * Usage: npx ts-node scripts/fix-customer-indexes.ts
 */

import mongoose from "mongoose";
import * as fs from "fs";
import * as path from "path";

// Load .env file manually
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const [key, ...valueParts] = line.split("=");
    if (key && valueParts.length > 0) {
      const value = valueParts.join("=").trim();
      process.env[key.trim()] = value;
    }
  });
}

async function fixCustomerIndexes() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error("MONGODB_URI not found in environment variables");
    }

    console.log("🔗 Connecting to MongoDB...");
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to MongoDB");

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("Database connection not established");
    }

    const customersCollection = db.collection("customers");

    // Get current indexes
    console.log("\n📋 Current indexes:");
    const currentIndexes = await customersCollection.indexes();
    currentIndexes.forEach((index) => {
      console.log(`  - ${index.name}: ${JSON.stringify(index.key)}${index.unique ? " (UNIQUE)" : ""}`);
    });

    // Drop ALL existing indexes except _id
    const indexesToDrop = [
      "phone_1", 
      "idNumber_1", 
      "email_1",
      "tenantId_1",
      "tenantId_1_phone_1",
      "tenantId_1_email_1", 
      "tenantId_1_blacklisted_1",
      "tenantId_1_idNumber_1"
    ];
    
    console.log("\n🗑️  Dropping old indexes...");
    for (const indexName of indexesToDrop) {
      try {
        await customersCollection.dropIndex(indexName);
        console.log(`   ✓ Dropped: ${indexName}`);
      } catch (error: any) {
        if (error.code !== 27) { // 27 = index not found
          console.log(`   ⚠️ Could not drop ${indexName}: ${error.message}`);
        }
      }
    }

    // Create proper compound indexes
    console.log("\n🔧 Creating proper compound indexes...");

    // tenantId index for query performance
    await customersCollection.createIndex(
      { tenantId: 1 },
      { name: "tenantId_1" }
    );
    console.log("✅ Created: tenantId_1");

    // Phone unique per tenant
    await customersCollection.createIndex(
      { tenantId: 1, phone: 1 },
      { unique: true, name: "tenantId_1_phone_1_unique" }
    );
    console.log("✅ Created: tenantId_1_phone_1_unique (UNIQUE)");

    // Email per tenant (not unique - optional field)
    await customersCollection.createIndex(
      { tenantId: 1, email: 1 },
      { name: "tenantId_1_email_1" }
    );
    console.log("✅ Created: tenantId_1_email_1");

    // Blacklist per tenant
    await customersCollection.createIndex(
      { tenantId: 1, blacklisted: 1 },
      { name: "tenantId_1_blacklisted_1" }
    );
    console.log("✅ Created: tenantId_1_blacklisted_1");

    // idNumber index (NOT unique - for search performance only)
    // Note: idNumber uniqueness is enforced in application code, not database
    // This is because some test data may have duplicate idNumbers
    await customersCollection.createIndex(
      { tenantId: 1, idNumber: 1 },
      { name: "tenantId_1_idNumber_1" }
    );
    console.log("✅ Created: tenantId_1_idNumber_1 (for search)");

    // Show final indexes
    console.log("\n📋 Final indexes:");
    const finalIndexes = await customersCollection.indexes();
    finalIndexes.forEach((index) => {
      console.log(`  - ${index.name}: ${JSON.stringify(index.key)}${index.unique ? " (UNIQUE)" : ""}`);
    });

    console.log("\n🎉 Done! Customer indexes have been fixed.");
    console.log("Now customers can have the same phone/idNumber in different tenants.");

  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 Disconnected from MongoDB");
  }
}

fixCustomerIndexes();

