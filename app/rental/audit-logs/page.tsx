import { getAuditLogs } from "@/actions/audit-actions";
import { AuditLogsClient } from "./AuditLogsClient";

export default async function AuditLogsPage() {
  // Fetch data on the server
  const logsResult = await getAuditLogs({});

  // Handle errors and ensure proper serialization
  const logs = logsResult.success
    ? JSON.parse(JSON.stringify(logsResult.data || []))
    : [];

  const stats = {
    total: logs.length,
    critical: logs.filter((l: any) => l.severity === "critical").length,
    high: logs.filter((l: any) => l.severity === "high").length,
    deletions: logs.filter((l: any) => l.action === "delete").length,
  };

  // Pass data to client component
  return <AuditLogsClient logs={logs} stats={stats} />;
}
