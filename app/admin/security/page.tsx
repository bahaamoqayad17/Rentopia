import AuditLog from "@/models/AuditLog";
import { connectToDatabase } from "@/lib/mongo";
import { SecurityClient } from "./SecurityClient";

export default async function SecurityPage() {
  await connectToDatabase();

  // Fetch recent security logs
  const logs = await AuditLog.find({})
    .sort({ createdAt: -1 })
    .populate("userId")
    .limit(10)
    .lean();

  const securityLogs = logs.map((log: any) => ({
    event: log.action || "حدث",
    user: log.userId?.name?.toString() || "غير معروف",
    time: "منذ ساعة",
    status:
      log.action?.includes("delete") || log.action?.includes("failed")
        ? "danger"
        : log.action?.includes("create") || log.action?.includes("update")
        ? "success"
        : "info",
  }));

  return <SecurityClient securityLogs={securityLogs} />;
}
