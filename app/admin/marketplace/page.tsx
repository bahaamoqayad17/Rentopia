import {
  getAdminMarketplaceStats,
  getTopMarketplaceOffices,
  getAdminMarketplaceRequests,
} from "@/actions/admin-actions";
import { MarketplaceClient } from "./MarketplaceClient";

export default async function MarketplacePage() {
  // Fetch data on the server
  const [statsResult, topOfficesResult, recentRequestsResult] =
    await Promise.all([
      getAdminMarketplaceStats(),
      getTopMarketplaceOffices(5),
      getAdminMarketplaceRequests(10),
    ]);

  // Handle errors
  const marketplaceStats = statsResult.success
    ? statsResult.data
    : {
        totalRequests: 0,
        activeOffers: 0,
        completedDeals: 0,
        totalValue: 0,
        monthlyGrowth: 0,
        requestsChange: 0,
      };

  const topOffices = topOfficesResult.success
    ? topOfficesResult.data || []
    : [];

  const recentRequests = recentRequestsResult.success
    ? recentRequestsResult.data || []
    : [];

  return (
    <MarketplaceClient
      marketplaceStats={marketplaceStats as any}
      recentRequests={recentRequests}
      topOffices={topOffices}
    />
  );
}
