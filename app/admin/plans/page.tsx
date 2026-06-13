import { getPlans } from "@/actions/subscription-actions";
import { PlansClient } from "./PlansClient";

export default async function PlansPage() {
  // Fetch data on the server
  const plansResult = await getPlans();

  // Handle errors
  const plans = plansResult.success ? plansResult.data || [] : [];

  // Pass data to client component
  return <PlansClient plans={plans} />;
}
