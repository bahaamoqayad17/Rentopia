import { getPublicStats, getPublicPlans } from "@/actions/public-actions";
import LandingClient from "./LandingClient";

export default async function LandingPage() {
  // Fetch data on the server
  const [statsResult, plansResult] = await Promise.all([
    getPublicStats(),
    getPublicPlans(),
  ]);

  const stats =
    statsResult.success && statsResult.data ? statsResult.data : null;
  const plans =
    plansResult.success && plansResult.data
      ? plansResult.data.map((plan: any) => ({
          _id: plan._id?.toString() || plan._id,
          name: plan.name,
          description: plan.description,
          price: plan.price,
          billingCycle: plan.billingCycle,
          maxVehicles: plan.maxVehicles,
          maxUsers: plan.maxUsers,
          features: plan.features || [],
          isActive: plan.isActive,
        }))
      : [];

  // Pass data to client component
  return <LandingClient stats={stats} plans={plans} />;
}
