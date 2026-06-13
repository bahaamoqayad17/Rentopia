import { getTransactions } from "@/actions/transaction-actions";
import { FinanceClient } from "./client";
import { getTenants } from "@/actions/tenant-actions";

export default async function FinancePage() {
  // Fetch data on the server (include deleted transactions to show restore option)
  const [transactionsResult, tenantsResult] = await Promise.all([
    getTransactions({ includeDeleted: true }),
    getTenants(),
  ]);

  // Handle errors
  const transactions = transactionsResult.success
    ? transactionsResult.data || []
    : [];

  const tenants = tenantsResult.success
    ? JSON.parse(JSON.stringify(tenantsResult.data || []))
    : [];

  // Pass data to client component
  return (
    <FinanceClient
      transactions={JSON.parse(JSON.stringify(transactions))}
      tenants={tenants}
    />
  );
}
