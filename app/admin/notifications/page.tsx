import Notification from "@/models/Notification";
import { connectToDatabase } from "@/lib/mongo";
import { NotificationsClient } from "./NotificationsClient";

export default async function NotificationsPage() {
  await connectToDatabase();

  // Fetch recent notifications
  const notifications = await Notification.find({})
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  const recentNotifications = notifications.map((notif: any) => ({
    title: notif.title,
    message: notif.message,
    time: "منذ ساعة",
    type: notif.type || "system",
  }));

  return <NotificationsClient recentNotifications={recentNotifications} />;
}
