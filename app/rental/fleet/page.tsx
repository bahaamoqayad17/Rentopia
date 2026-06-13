import { getVehicles, getVehicleStats } from "@/actions/vehicle-actions";
import { getBranches } from "@/actions/branch-actions";
import { FleetClient } from "./FleetClient";
import brands from "@/data/vehicle-models.json";

export default async function FleetPage() {
  // Fetch data on the server
  const [vehiclesResult, statsResult, branchesResult] = await Promise.all([
    getVehicles(),
    getVehicleStats(),
    getBranches(),
  ]);

  // Handle errors
  if (!vehiclesResult.success || !vehiclesResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة الأسطول</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  // Serialize data to avoid hydration errors
  const vehicles = JSON.parse(JSON.stringify(vehiclesResult.data));

  const stats = statsResult.success
    ? statsResult.data || {
        total: 0,
        available: 0,
        rented: 0,
        maintenance: 0,
      }
    : {
        total: vehicles.length,
        available: vehicles.filter((v: any) => v.status === "available").length,
        rented: vehicles.filter((v: any) => v.status === "rented").length,
        maintenance: vehicles.filter((v: any) => v.status === "maintenance")
          .length,
      };

  const branches =
    branchesResult.success && branchesResult.data
      ? JSON.parse(JSON.stringify(branchesResult.data)).map((branch: any) => ({
          _id: branch._id?.toString() || branch._id,
          name: branch.name,
          city: branch.city,
          address: branch.address,
        }))
      : [];

  // Pass data to client component
  return (
    <FleetClient
      vehicles={vehicles}
      stats={stats}
      branches={branches}
      brands={brands}
    />
  );
}
