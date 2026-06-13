"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  ShoppingCart,
  MessageSquare,
  CheckCircle,
} from "lucide-react";
import { OfferDialog } from "@/components/marketplace/OfferDialog";
import { RequestDialog } from "@/components/marketplace/RequestDialog";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  createMarketplaceRequest,
  createMarketplaceOffer,
  acceptMarketplaceOffer,
} from "@/actions/marketplace-actions";

const statusColors = {
  pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  accepted: "bg-green-500/10 text-green-700 dark:text-green-400",
  rejected: "bg-red-500/10 text-red-700 dark:text-red-400",
  negotiating: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
};

const statusLabels = {
  pending: "قيد الانتظار",
  accepted: "مقبول",
  rejected: "مرفوض",
  negotiating: "تفاوض",
};

interface MarketplaceRequest {
  _id: string;
  requestingTenantId: any;
  requestingTenantName?: string;
  vehicleCategory: string;
  startDate: Date | string;
  endDate: Date | string;
  proposedPrice: number;
  status: string;
  offers?: any[];
}

interface MarketplaceOffer {
  _id: string;
  requestId: any;
  offeringTenantId: any;
  offeringTenantName?: string;
  vehicleId: any;
  proposedPrice: number;
  message?: string;
  status: string;
}

interface MarketplaceClientProps {
  requests: MarketplaceRequest[];
  myRequests: MarketplaceRequest[];
  myOffers: MarketplaceOffer[];
  stats: {
    myRequests: number;
    myOffers: number;
    availableVehicles: number;
  };
}

export function MarketplaceClient({
  requests: initialRequests,
  myRequests: initialMyRequests,
  myOffers: initialMyOffers,
  stats,
}: MarketplaceClientProps) {
  const [requests, setRequests] = useState<MarketplaceRequest[]>(initialRequests);
  const [myRequests, setMyRequests] = useState<MarketplaceRequest[]>(initialMyRequests);
  const [myOffers, setMyOffers] = useState<MarketplaceOffer[]>(initialMyOffers);
  const [offerDialogOpen, setOfferDialogOpen] = useState(false);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<MarketplaceRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOfferLoading, setIsOfferLoading] = useState(false);
  const [isAcceptLoading, setIsAcceptLoading] = useState<string | null>(null);

  const handleCreateRequest = async (data: {
    vehicleCategory: string;
    startDate: Date;
    endDate: Date;
    proposedPrice: number;
  }) => {
    setIsLoading(true);
    try {
      const result = await createMarketplaceRequest(data);
      if (result.success && result.data) {
        // Add new request to state
        setMyRequests((prev) => [
          JSON.parse(JSON.stringify(result.data)),
          ...prev,
        ]);
        toast.success(result.message);
        setRequestDialogOpen(false);
      } else {
        toast.error(result.message);
        // Keep modal open on error
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء إنشاء الطلب");
      // Keep modal open on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitOffer = async (data: {
    vehicleId: string;
    proposedPrice: number;
    message?: string;
  }) => {
    if (!selectedRequest) return;

    setIsOfferLoading(true);
    try {
      const result = await createMarketplaceOffer(selectedRequest._id, data);
      if (result.success && result.data) {
        // Add new offer to state
        setMyOffers((prev) => [
          JSON.parse(JSON.stringify(result.data)),
          ...prev,
        ]);
        toast.success(result.message);
        setOfferDialogOpen(false);
        setSelectedRequest(null);
      } else {
        toast.error(result.message);
        // Keep modal open on error
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء إرسال العرض");
      // Keep modal open on error
    } finally {
      setIsOfferLoading(false);
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    setIsAcceptLoading(offerId);
    try {
      const result = await acceptMarketplaceOffer(offerId);
      if (result.success && result.data) {
        // Update the offer in state
        setMyOffers((prev) =>
          prev.map((o) =>
            o._id === offerId ? JSON.parse(JSON.stringify(result.data)) : o
          )
        );
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء قبول العرض");
    } finally {
      setIsAcceptLoading(null);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">السوق المشترك</h1>
            <p className="text-muted-foreground">
              تبادل السيارات مع المكاتب الأخرى
            </p>
          </div>
          <Button onClick={() => setRequestDialogOpen(true)}>
            <Plus className="ml-2 h-4 w-4" />
            طلب جديد
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                طلباتي
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.myRequests}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                عروضي
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats.myOffers}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                سيارات متاحة للمشاركة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.availableVehicles}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                الطلبات المتاحة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{requests.length}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="available" className="space-y-4">
          <TabsList>
            <TabsTrigger value="available">الطلبات المتاحة</TabsTrigger>
            <TabsTrigger value="my-requests">طلباتي</TabsTrigger>
            <TabsTrigger value="my-offers">عروضي</TabsTrigger>
          </TabsList>

          <TabsContent value="available" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>طلبات المكاتب الأخرى</CardTitle>
                <CardDescription>
                  يمكنك تقديم عروض على هذه الطلبات
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {requests.map((request) => (
                    <Card key={request._id}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">
                                {request.requestingTenantName || "مكتب آخر"}
                              </h3>
                              <Badge
                                className={
                                  statusColors[
                                    request.status as keyof typeof statusColors
                                  ]
                                }
                              >
                                {statusLabels[request.status as keyof typeof statusLabels]}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              الفئة: {request.vehicleCategory}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              من {new Date(request.startDate).toLocaleDateString("en-US")}{" "}
                              إلى {new Date(request.endDate).toLocaleDateString("en-US")}
                            </p>
                            <p className="font-bold">
                              السعر المقترح: {request.proposedPrice.toLocaleString()} ريال
                            </p>
                            {request.offers && request.offers.length > 0 && (
                              <p className="text-sm text-muted-foreground">
                                {request.offers.length} عرض
                              </p>
                            )}
                          </div>
                          <Button
                            onClick={() => {
                              setSelectedRequest(request);
                              setOfferDialogOpen(true);
                            }}
                          >
                            <MessageSquare className="ml-2 h-4 w-4" />
                            تقديم عرض
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {requests.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      لا توجد طلبات متاحة حالياً
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="my-requests" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>طلباتي</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myRequests.map((request) => (
                    <Card key={request._id}>
                      <CardContent className="pt-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">
                              {request.vehicleCategory}
                            </h3>
                            <Badge
                              className={
                                statusColors[
                                  request.status as keyof typeof statusColors
                                ]
                              }
                            >
                              {statusLabels[request.status as keyof typeof statusLabels]}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            من {new Date(request.startDate).toLocaleDateString("en-US")}{" "}
                            إلى {new Date(request.endDate).toLocaleDateString("en-US")}
                          </p>
                          <p className="font-bold">
                            السعر المقترح: {request.proposedPrice.toLocaleString()} ريال
                          </p>
                          {request.offers && request.offers.length > 0 && (
                            <div className="mt-4 space-y-2">
                              <p className="text-sm font-medium">العروض المستلمة:</p>
                              {request.offers.map((offer: any) => (
                                <div
                                  key={offer._id}
                                  className="p-3 bg-muted rounded-lg flex items-center justify-between"
                                >
                                  <div>
                                    <p className="font-medium">
                                      {offer.offeringTenantName || "مكتب آخر"}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                      السعر: {offer.proposedPrice.toLocaleString()} ريال
                                    </p>
                                  </div>
                                  {request.status === "negotiating" && (
                                    <Button
                                      size="sm"
                                      onClick={() => handleAcceptOffer(offer._id)}
                                    >
                                      <CheckCircle className="ml-2 h-4 w-4" />
                                      قبول
                                    </Button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {myRequests.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      لا توجد طلبات
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="my-offers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>عروضي</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myOffers.map((offer) => (
                    <Card key={offer._id}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">عرض على طلب</h3>
                              <Badge
                                className={
                                  statusColors[
                                    offer.status as keyof typeof statusColors
                                  ]
                                }
                              >
                                {statusLabels[offer.status as keyof typeof statusLabels]}
                              </Badge>
                            </div>
                            <p className="font-bold">
                              السعر المقترح: {offer.proposedPrice.toLocaleString()} ريال
                            </p>
                            {offer.message && (
                              <p className="text-sm text-muted-foreground">
                                {offer.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {myOffers.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      لا توجد عروض
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <OfferDialog
        open={offerDialogOpen}
        onOpenChange={setOfferDialogOpen}
        request={selectedRequest as any}
        onSubmit={handleSubmitOffer}
      />

      <RequestDialog
        open={requestDialogOpen}
        onOpenChange={setRequestDialogOpen}
        onSubmit={handleCreateRequest}
      />
    </>
  );
}

