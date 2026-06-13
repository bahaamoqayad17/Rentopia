import {
  getExpenses,
  getFinancialStats,
  getCompletedBookings,
} from "@/actions/finance-actions";
import { getEmployees } from "@/actions/employee-actions";
import { getBranches } from "@/actions/branch-actions";
import { FinanceClient } from "./FinanceClient";

export default async function FinancePage() {
  // Fetch data on the server
  const [
    expensesResult,
    statsResult,
    bookingsResult,
    employeesResult,
    branchesResult,
  ] = await Promise.all([
    getExpenses(),
    getFinancialStats(),
    getCompletedBookings(),
    getEmployees(),
    getBranches(),
  ]);

  // Handle errors
  if (!expensesResult.success || !expensesResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة المالية</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  const expenses = (expensesResult.data || []) as any[];
  const completedBookings = (
    bookingsResult.success && bookingsResult.data ? bookingsResult.data : []
  ) as any[];
  const financialStats = statsResult.success
    ? statsResult.data || {
        revenue: 0,
        expenses: 0,
        netProfit: 0,
        profitMargin: 0,
        expensesByCategory: [],
        expensesByType: [],
      }
    : {
        revenue: 0,
        expenses: expenses.reduce(
          (sum: number, e: any) => sum + (e.amount || 0),
          0
        ),
        netProfit: 0,
        profitMargin: 0,
        expensesByCategory: [],
        expensesByType: [],
      };

  const employees =
    employeesResult.success && employeesResult.data
      ? employeesResult.data.map((e: any) => ({
          _id: e._id?.toString() || e._id,
          name: e.name,
          position: e.position,
        }))
      : [];

  const branches =
    branchesResult.success && branchesResult.data
      ? branchesResult.data.map((b: any) => ({
          _id: b._id?.toString() || b._id,
          name: b.name,
          city: b.city,
        }))
      : [];

  // Pass data to client component
  return (
    <FinanceClient
      expenses={expenses as any}
      completedBookings={completedBookings as any}
      financialStats={financialStats}
      employees={employees}
      branches={branches}
    />
  );
}
