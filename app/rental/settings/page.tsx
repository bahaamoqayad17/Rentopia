import { SettingsClient } from "./SettingsClient";
import { getTenantId } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongo";
import Tenant from "@/models/Tenant";
import User from "@/models/User";
import Subscription from "@/models/Subscription";

export default async function SettingsPage() {
  // Fetch tenant data on the server
  const tenantId = await getTenantId();
  
  if (!tenantId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">الإعدادات</h1>
          <p className="text-muted-foreground">غير مصرح بالوصول</p>
        </div>
      </div>
    );
  }

  await connectToDatabase();
  
  // Fetch all data in parallel
  const [tenant, users, subscription] = await Promise.all([
    Tenant.findById(tenantId).lean(),
    User.find({ tenantId, isActive: { $ne: false } })
      .select("name email role job_title mobile_number isActive createdAt")
      .sort({ createdAt: -1 })
      .lean(),
    Subscription.findOne({ tenantId, status: "active" })
      .populate("planId", "name price features maxVehicles maxUsers")
      .lean(),
  ]);

  // Pass data to client component
  return (
    <SettingsClient 
      tenant={tenant as any} 
      users={JSON.parse(JSON.stringify(users || []))}
      subscription={subscription ? JSON.parse(JSON.stringify(subscription)) : null}
    />
  );
}
