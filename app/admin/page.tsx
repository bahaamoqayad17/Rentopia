import {
  getAdminDashboardStats,
  getTopPerformingTenants,
  getRecentActivities,
} from "@/actions/admin-actions";
import Client from "./client";

export default async function AdminPage() {
  // Fetch data on the server
  const [statsResult, topTenantsResult, activitiesResult] = await Promise.all([
    getAdminDashboardStats(),
    getTopPerformingTenants(5),
    getRecentActivities(10),
  ]);

  // Handle errors
  const stats =
    statsResult.success && statsResult.data ? statsResult.data : null;
  const topTenants = topTenantsResult.success
    ? ((topTenantsResult.data || []) as any[])
    : [];
  const activities = activitiesResult.success
    ? ((activitiesResult.data || []) as any[])
    : [];

  // Pass data to client component
  return (
    <Client
      stats={stats as any}
      topTenants={topTenants}
      activities={activities}
    />
  );
}
