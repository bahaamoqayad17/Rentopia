import { SystemClient } from "./SystemClient";

export default async function SystemPage() {
  // Mock system health data
  const systemHealth = [
    {
      service: "خادم التطبيق",
      status: "healthy",
      uptime: "99.9%",
      lastCheck: "منذ دقيقة",
    },
    {
      service: "قاعدة البيانات",
      status: "healthy",
      uptime: "99.8%",
      lastCheck: "منذ دقيقة",
    },
    {
      service: "خدمة التخزين",
      status: "healthy",
      uptime: "99.7%",
      lastCheck: "منذ دقيقتين",
    },
    {
      service: "خدمة الإشعارات",
      status: "warning",
      uptime: "98.5%",
      lastCheck: "منذ 5 دقائق",
    },
  ];

  return <SystemClient systemHealth={systemHealth} />;
}
