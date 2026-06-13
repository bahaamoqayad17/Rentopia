import { getEmployees, getEmployeeStats } from "@/actions/employee-actions";
import { getBranches } from "@/actions/branch-actions";
import { EmployeesClient } from "./EmployeesClient";

export default async function EmployeesPage() {
  // Fetch data on the server
  const [employeesResult, statsResult, branchesResult] = await Promise.all([
    getEmployees(),
    getEmployeeStats(),
    getBranches(),
  ]);

  // Handle errors
  if (!employeesResult.success || !employeesResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة الموظفين</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  const employees = employeesResult.data;
  const stats = statsResult.success
    ? statsResult.data || {
        total: 0,
        active: 0,
        inactive: 0,
        onLeave: 0,
        totalSalary: 0,
      }
    : {
        total: employees.length,
        active: employees.filter((e: any) => e.status === "active").length,
        inactive: employees.filter((e: any) => e.status === "inactive").length,
        onLeave: employees.filter((e: any) => e.status === "on_leave").length,
        totalSalary: employees.reduce(
          (sum: number, e: any) => sum + (e.salary || 0),
          0
        ),
      };

  const branches =
    branchesResult.success && branchesResult.data
      ? branchesResult.data.map((branch: any) => ({
          _id: branch._id?.toString() || branch._id,
          name: branch.name,
          city: branch.city,
          address: branch.address,
        }))
      : [];

  // Pass data to client component
  return (
    <EmployeesClient employees={employees} stats={stats} branches={branches} />
  );
}
