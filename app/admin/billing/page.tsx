import { getSubscriptions } from "@/actions/subscription-actions";
import { getInvoices } from "@/actions/invoice-actions";
import { BillingClient } from "./BillingClient";

export default async function BillingPage() {
  // Fetch data on the server
  const [subscriptionsResult, invoicesResult] = await Promise.all([
    getSubscriptions(),
    getInvoices(),
  ]);

  const subscriptions = subscriptionsResult.success
    ? subscriptionsResult.data || []
    : [];
  const invoices = invoicesResult.success ? invoicesResult.data || [] : [];

  const subscriptionsFormatted = subscriptions.map((sub: any) => ({
    office: sub.tenantId?.name || "مكتب",
    plan: sub.planId?.name || "خطة",
    price: sub.amount || 0,
    status: sub.status,
    nextBilling: sub.nextBillingDate
      ? new Date(sub.nextBillingDate).toLocaleDateString("en-US")
      : "-",
    users: 0,
  }));

  const recentInvoices = invoices.slice(0, 10).map((inv: any) => ({
    id: inv.invoiceNumber || inv._id,
    office: inv.customerId?.name || "عميل",
    amount: inv.total || 0,
    date: inv.issueDate
      ? new Date(inv.issueDate).toLocaleDateString("en-US")
      : "-",
    status: inv.status,
  }));

  const totalMRR = subscriptions
    .filter((s: any) => s.status === "active")
    .reduce((sum: number, s: any) => sum + (s.amount || 0), 0);

  const totalRevenue = invoices
    .filter((i: any) => i.status === "paid")
    .reduce((sum: number, i: any) => sum + (i.total || 0), 0);

  return (
    <BillingClient
      subscriptions={subscriptionsFormatted}
      recentInvoices={recentInvoices}
      totalMRR={totalMRR}
      totalRevenue={totalRevenue}
    />
  );
}
