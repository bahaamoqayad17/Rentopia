import {
  getMaintenanceRecords,
  getMaintenanceStats,
  getVehiclesNeedingMaintenance,
} from "@/actions/maintenance-actions";
import { getVehicles } from "@/actions/vehicle-actions";
import { MaintenanceClient } from "./MaintenanceClient";

export default async function MaintenancePage() {
  // Fetch data on the server
  const [recordsResult, statsResult, vehiclesResult, allVehiclesResult] =
    await Promise.all([
      getMaintenanceRecords(),
      getMaintenanceStats(),
      getVehiclesNeedingMaintenance(30),
      getVehicles(),
    ]);

  // Handle errors
  if (!recordsResult.success || !recordsResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة الصيانة</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  // Serialize data to avoid hydration errors
  const records = JSON.parse(JSON.stringify(recordsResult.data));
  
  const stats = statsResult.success
    ? statsResult.data || {
        total: 0,
        routine: 0,
        repair: 0,
        emergency: 0,
        totalCost: 0,
      }
    : {
        total: records.length,
        routine: records.filter((r: any) => r.type === "routine").length,
        repair: records.filter((r: any) => r.type === "repair").length,
        emergency: records.filter((r: any) => r.type === "emergency").length,
        totalCost: records.reduce((sum: number, r: any) => sum + (r.cost || 0), 0),
      };

  const vehiclesNeedingMaintenance = vehiclesResult.success
    ? JSON.parse(JSON.stringify(vehiclesResult.data)) || { overdue: [], upcoming: [] }
    : { overdue: [], upcoming: [] };

  const vehicles =
    allVehiclesResult.success && allVehiclesResult.data
      ? JSON.parse(JSON.stringify(allVehiclesResult.data)).map((v: any) => ({
          _id: v._id?.toString() || v._id,
          brand: v.brand,
          model: v.model,
          plateNumber: v.plateNumber,
        }))
      : [];

  // Pass data to client component
  return (
    <MaintenanceClient
      records={records}
      stats={stats}
      vehiclesNeedingMaintenance={vehiclesNeedingMaintenance}
      vehicles={vehicles}
    />
  );
}
