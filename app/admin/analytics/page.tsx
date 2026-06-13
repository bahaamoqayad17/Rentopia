import { getTenants } from "@/actions/tenant-actions";
import { getBookings } from "@/actions/booking-actions";
import { AnalyticsClient } from "./AnalyticsClient";

export default async function AnalyticsPage() {
  // Fetch data on the server
  const [tenantsResult, bookingsResult] = await Promise.all([
    getTenants(),
    getBookings(),
  ]);

  // Calculate analytics
  const dailyActiveUsers = tenantsResult.success
    ? tenantsResult.data?.length || 0
    : 0;
  const monthlyBookings = bookingsResult.success
    ? bookingsResult.data?.length || 0
    : 0;

  const analytics = {
    dailyActiveUsers,
    monthlyBookings,
    avgSessionTime: "12.5 دقيقة",
    bounceRate: "23%",
    topMetrics: [
      {
        metric: "معدل استخدام المركبات",
        value: "78%",
        trend: "+5%",
        status: "up",
      },
      {
        metric: "معدل رضا العملاء",
        value: "4.6/5",
        trend: "+0.3",
        status: "up",
      },
      {
        metric: "متوسط مدة الحجز",
        value: "5.2 أيام",
        trend: "+0.5",
        status: "up",
      },
      {
        metric: "معدل تجديد الاشتراك",
        value: "85%",
        trend: "-2%",
        status: "down",
      },
    ],
  };

  return <AnalyticsClient analytics={analytics} />;
}
