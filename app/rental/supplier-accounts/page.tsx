import { SupplierAccountsClient } from "./SupplierAccountsClient";

export default async function SupplierAccountsPage() {
  // TODO: Implement supplier accounts actions
  // For now, return empty data
  const suppliers: any[] = [];
  const transactions: any[] = [];

  return (
    <SupplierAccountsClient suppliers={suppliers} transactions={transactions} />
  );
}
