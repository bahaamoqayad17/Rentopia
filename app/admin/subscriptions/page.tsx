import {
  getSubscriptions,
  getSubscriptionStats,
} from "@/actions/subscription-actions";
import { SubscriptionsClient } from "./SubscriptionsClient";

export default async function SubscriptionsPage() {
  // Fetch data on the server
  const [subscriptionsResult, statsResult] = await Promise.all([
    getSubscriptions(),
    getSubscriptionStats(),
  ]);

  // Handle errors
  const subscriptions = subscriptionsResult.success
    ? subscriptionsResult.data || []
    : [];
  const stats = statsResult.success
    ? statsResult.data || {
        total: 0,
        active: 0,
        suspended: 0,
        cancelled: 0,
        expired: 0,
        monthlyRevenue: 0,
      }
    : {
        total: subscriptions.length,
        active: subscriptions.filter((s: any) => s.status === "active").length,
        suspended: subscriptions.filter((s: any) => s.status === "suspended")
          .length,
        cancelled: subscriptions.filter((s: any) => s.status === "cancelled")
          .length,
        expired: subscriptions.filter((s: any) => s.status === "expired")
          .length,
        monthlyRevenue: subscriptions.reduce(
          (sum: number, s: any) => sum + (s.amount || 0),
          0
        ),
      };

  // Pass data to client component
  return <SubscriptionsClient subscriptions={subscriptions} stats={stats} />;
}
