import {
  getMarketplaceRequests,
  getMyMarketplaceRequests,
  getMyMarketplaceOffers,
  getMarketplaceStats,
} from "@/actions/marketplace-actions";
import { MarketplaceClient } from "./MarketplaceClient";

export default async function MarketplacePage() {
  // Fetch data on the server
  const [requestsResult, myRequestsResult, myOffersResult, statsResult] =
    await Promise.all([
      getMarketplaceRequests(),
      getMyMarketplaceRequests(),
      getMyMarketplaceOffers(),
      getMarketplaceStats(),
    ]);

  // Handle errors
  const requests = requestsResult.success ? requestsResult.data || [] : [];
  const myRequests = myRequestsResult.success
    ? myRequestsResult.data || []
    : [];
  const myOffers = myOffersResult.success ? myOffersResult.data || [] : [];
  const stats = statsResult.success
    ? statsResult.data || {
        myRequests: 0,
        myOffers: 0,
        availableVehicles: 0,
      }
    : {
        myRequests: myRequests.length,
        myOffers: myOffers.length,
        availableVehicles: 0,
      };

  // Pass data to client component
  return (
    <MarketplaceClient
      requests={requests}
      myRequests={myRequests}
      myOffers={myOffers}
      stats={stats}
    />
  );
}
