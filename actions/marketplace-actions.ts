"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant, getTenantId } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import MarketplaceRequest from "@/models/MarketplaceRequest";
import MarketplaceOffer from "@/models/MarketplaceOffer";
import Vehicle from "@/models/Vehicle";
import Tenant from "@/models/Tenant";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

interface MarketplaceRequestData {
  vehicleCategory: string;
  startDate: Date;
  endDate: Date;
  proposedPrice: number;
}

/**
 * Create a marketplace request
 */
export async function createMarketplaceRequest(data: MarketplaceRequestData) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();
    const tenant = await Tenant.findById(tenantId);

    if (
      !data.vehicleCategory ||
      !data.startDate ||
      !data.endDate ||
      !data.proposedPrice
    ) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    const request = await MarketplaceRequest.create({
      ...data,
      requestingTenantId: tenantId,
      requestingTenantName: tenant?.name || "Unknown",
      status: "pending",
      offers: [],
    });

    await createAuditLog({
      action: "create",
      entity: "MarketplaceRequest",
      entityId: request._id,
      changes: data,
    });

    // Fetch the created request as a plain object
    const requestDoc = await MarketplaceRequest.findById(request._id).lean();

    revalidatePath("/rental/marketplace");

    return {
      success: true,
      message: "تم إنشاء الطلب بنجاح",
      data: JSON.parse(JSON.stringify(requestDoc)),
    };
  } catch (error) {
    console.error("Create marketplace request error:", error);
    return {
      success: false,
      message: "فشل في إنشاء الطلب",
    };
  }
}

/**
 * Get marketplace requests (other tenants' requests)
 */
export async function getMarketplaceRequests(filters?: {
  category?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  try {
    await connectToDatabase();
    const tenantId = await getTenantId();

    const page = filters?.page || 1;
    const limit = filters?.limit || 50;
    const skip = (page - 1) * limit;

    const query: any = {
      requestingTenantId: { $ne: tenantId }, // Exclude own requests
      status: filters?.status || "pending",
    };

    if (filters?.category) {
      query.vehicleCategory = filters.category;
    }

    const [requests, total] = await Promise.all([
      MarketplaceRequest.find(query)
        .populate("requestingTenantId", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      MarketplaceRequest.countDocuments(query),
    ]);

    return {
      success: true,
      data: requests,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get marketplace requests error:", error);
    return {
      success: false,
      message: "فشل في جلب الطلبات",
    };
  }
}

/**
 * Get my marketplace requests
 */
export async function getMyMarketplaceRequests() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const requests = await MarketplaceRequest.find({
      requestingTenantId: tenantId,
    })
      .populate("offers")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: requests,
    };
  } catch (error) {
    console.error("Get my marketplace requests error:", error);
    return {
      success: false,
      message: "فشل في جلب طلباتي",
    };
  }
}

/**
 * Create an offer for a marketplace request
 */
export async function createMarketplaceOffer(
  requestId: string,
  data: {
    vehicleId: string;
    proposedPrice: number;
    message?: string;
  }
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();
    const tenant = await Tenant.findById(tenantId);

    // Verify request exists
    const request = await MarketplaceRequest.findById(requestId);
    if (!request) {
      return {
        success: false,
        message: "الطلب غير موجود",
      };
    }

    // Can't offer on own request
    if (request.requestingTenantId.toString() === tenantId.toString()) {
      return {
        success: false,
        message: "لا يمكنك تقديم عرض على طلبك الخاص",
      };
    }

    // Verify vehicle exists and is available for sharing
    const vehicle = await Vehicle.findOne({
      _id: data.vehicleId,
      tenantId,
      availableForSharing: true,
    });

    if (!vehicle) {
      return {
        success: false,
        message: "السيارة غير موجودة أو غير متاحة للمشاركة",
      };
    }

    // Check if vehicle is available during requested period
    const Booking = (await import("@/models/Booking")).default;
    const conflictingBooking = await Booking.findOne({
      tenantId,
      vehicleId: data.vehicleId,
      status: { $in: ["pending", "active"] },
      $or: [
        {
          startDate: { $lte: request.endDate },
          endDate: { $gte: request.startDate },
        },
      ],
    });

    if (conflictingBooking) {
      return {
        success: false,
        message: "السيارة محجوزة في هذه الفترة",
      };
    }

    const offer = await MarketplaceOffer.create({
      requestId: request._id,
      offeringTenantId: tenantId,
      offeringTenantName: tenant?.name || "Unknown",
      vehicleId: data.vehicleId,
      proposedPrice: data.proposedPrice,
      message: data.message,
      status: "pending",
    });

    // Add offer to request
    request.offers.push(offer._id);
    request.status = "negotiating";
    await request.save();

    await createAuditLog({
      action: "create_offer",
      entity: "MarketplaceOffer",
      entityId: offer._id,
      changes: data,
    });

    // Fetch the created offer as a plain object with populated fields
    const offerDoc = await MarketplaceOffer.findById(offer._id)
      .populate("vehicleId", "brand model plateNumber")
      .populate("requestId", "vehicleCategory startDate endDate")
      .lean();

    revalidatePath("/rental/marketplace");

    return {
      success: true,
      message: "تم تقديم العرض بنجاح",
      data: JSON.parse(JSON.stringify(offerDoc)),
    };
  } catch (error) {
    console.error("Create marketplace offer error:", error);
    return {
      success: false,
      message: "فشل في تقديم العرض",
    };
  }
}

/**
 * Accept an offer
 */
export async function acceptMarketplaceOffer(offerId: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const offer = await MarketplaceOffer.findById(offerId).populate(
      "requestId"
    );

    if (!offer) {
      return {
        success: false,
        message: "العرض غير موجود",
      };
    }

    const request = offer.requestId as any;

    // Only request owner can accept
    if (request.requestingTenantId.toString() !== tenantId.toString()) {
      return {
        success: false,
        message: "ليس لديك صلاحية لقبول هذا العرض",
      };
    }

    // Update offer status
    offer.status = "accepted";
    await offer.save();

    // Update request status
    request.status = "accepted";
    await request.save();

    // Reject all other offers
    await MarketplaceOffer.updateMany(
      {
        requestId: request._id,
        _id: { $ne: offerId },
      },
      { $set: { status: "rejected" } }
    );

    await createAuditLog({
      action: "accept_offer",
      entity: "MarketplaceOffer",
      entityId: offer._id,
    });

    // Fetch the updated offer as a plain object with populated fields
    const offerDoc = await MarketplaceOffer.findById(offer._id)
      .populate("vehicleId", "brand model plateNumber")
      .populate("requestId", "vehicleCategory startDate endDate")
      .lean();

    revalidatePath("/rental/marketplace");

    return {
      success: true,
      message: "تم قبول العرض بنجاح",
      data: JSON.parse(JSON.stringify(offerDoc)),
    };
  } catch (error) {
    console.error("Accept marketplace offer error:", error);
    return {
      success: false,
      message: "فشل في قبول العرض",
    };
  }
}

/**
 * Get my offers
 */
export async function getMyMarketplaceOffers() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const offers = await MarketplaceOffer.find({
      offeringTenantId: tenantId,
    })
      .populate("requestId")
      .populate("vehicleId", "brand model plateNumber")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: offers,
    };
  } catch (error) {
    console.error("Get my marketplace offers error:", error);
    return {
      success: false,
      message: "فشل في جلب عروضي",
    };
  }
}

/**
 * Get marketplace statistics
 */
export async function getMarketplaceStats() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const [myRequests, myOffers, availableVehicles] = await Promise.all([
      MarketplaceRequest.countDocuments({
        requestingTenantId: tenantId,
      }),
      MarketplaceOffer.countDocuments({
        offeringTenantId: tenantId,
      }),
      Vehicle.countDocuments({
        tenantId,
        availableForSharing: true,
      }),
    ]);

    return {
      success: true,
      data: {
        myRequests,
        myOffers,
        availableVehicles,
      },
    };
  } catch (error) {
    console.error("Get marketplace stats error:", error);
    return {
      success: false,
      message: "فشل في جلب الإحصائيات",
    };
  }
}
