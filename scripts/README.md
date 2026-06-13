# Database Seeding Script

This script populates the MongoDB database with comprehensive sample data for testing the Rentopia platform.

## Prerequisites

- Node.js installed
- MongoDB connection string configured in `.env` file
- All dependencies installed (`npm install`)

## Usage

### Option 1: Using tsx (Recommended)

```bash
npx tsx scripts/seed-database.ts
```

### Option 2: Using ts-node

```bash
npx ts-node scripts/seed-database.ts
```

### Option 3: Compile and Run

```bash
# Compile TypeScript
npx tsc scripts/seed-database.ts --outDir dist --esModuleInterop --moduleResolution node

# Run compiled JavaScript
node dist/seed-database.js
```

## What Gets Created

The script creates:

1. **3 Subscription Plans** (Trial, Standard, Premium)
2. **3 Tenants** (Rental offices in Riyadh, Jeddah, Dammam)
3. **7 Users** (1 Admin + 6 Tenant users with different roles)
4. **4 Branches** (Across different cities)
5. **8 Vehicles** (Various brands and models)
6. **6 Customers** (Including one blacklisted)
7. **5 Bookings** (Various statuses: pending, active, completed)
8. **4 Employees** (Different positions)
9. **4 Maintenance Records** (Scheduled and repair types)
10. **5 Expenses** (Different categories)
11. **3 Invoices** (Paid and issued statuses)
12. **2 Violations** (Traffic and accident)
13. **2 Marketplace Requests** (Open status)
14. **2 Marketplace Offers** (Pending status)
15. **3 Subscriptions** (One for each tenant)
16. **4 Audit Logs** (Various actions)
17. **4 Notifications** (Different types)

## Test Credentials

### Admin Account
- **Email:** admin@rentopia.sa
- **Password:** admin123

### Tenant 1 - مكتب الرياض للتأجير
- **Email:** ahmad@riyadh-rental.sa
- **Password:** password123
- **Role:** Owner

### Tenant 2 - مؤسسة جدة للسيارات
- **Email:** mohammed@jeddah-cars.sa
- **Password:** password123
- **Role:** Owner

### Tenant 3 - شركة الدمام للنقل
- **Email:** abdulrahman@dammam-transport.sa
- **Password:** password123
- **Role:** Owner

## Important Notes

⚠️ **Warning:** The script will **DELETE ALL EXISTING DATA** before seeding. If you want to keep existing data, comment out the deletion section in the script.

## Data Relationships

- All data is properly linked with ObjectId references
- Tenant isolation is maintained (each tenant only sees their own data)
- Realistic dates and amounts are used
- Arabic text is used for all user-facing content

## Troubleshooting

If you encounter errors:

1. **Connection Error:** Check your MongoDB connection string in `.env`
2. **Model Import Error:** Ensure all models are properly exported
3. **Duplicate Key Error:** The script deletes existing data first, but if it fails, manually clear collections
4. **Type Errors:** Ensure TypeScript is properly configured

## Customization

You can modify the script to:
- Add more sample data
- Change test credentials
- Adjust dates and amounts
- Add more tenants or vehicles

