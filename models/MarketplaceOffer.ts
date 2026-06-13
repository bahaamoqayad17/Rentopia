import mongoose, { InferSchemaType } from "mongoose";

const marketplaceOfferSchema = new mongoose.Schema(
  {
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MarketplaceRequest",
      required: true,
    },
    offeringTenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    offeringTenantName: {
      type: String,
      required: true,
      trim: true,
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    proposedPrice: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    message: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

marketplaceOfferSchema.index({ requestId: 1, status: 1 });
marketplaceOfferSchema.index({ offeringTenantId: 1 });

export type MarketplaceOfferType = InferSchemaType<
  typeof marketplaceOfferSchema
> & {
  _id: mongoose.Types.ObjectId | string;
};

const MarketplaceOffer =
  mongoose.models.MarketplaceOffer ||
  mongoose.model("MarketplaceOffer", marketplaceOfferSchema);

export default MarketplaceOffer;

