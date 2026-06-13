import { getInvoices } from "@/actions/invoice-actions";
import { InvoicesClient } from "./InvoicesClient";

export default async function InvoicesPage() {
  // Fetch data on the server
  const invoicesResult = await getInvoices();

  // Handle errors
  const invoices = invoicesResult.success ? invoicesResult.data || [] : [];

  // Pass data to client component
  return <InvoicesClient invoices={invoices} />;
}
