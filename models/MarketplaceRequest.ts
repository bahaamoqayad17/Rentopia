import mongoose, { InferSchemaType } from "mongoose";

const marketplaceRequestSchema = new mongoose.Schema(
  {
    requestingTenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    requestingTenantName: {
      type: String,
      required: true,
      trim: true,
    },
    vehicleCategory: {
      type: String,
      trim: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    proposedPrice: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "negotiating"],
      default: "pending",
    },
    offers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MarketplaceOffer",
      },
    ],
  },
  {
    timestamps: true,
  }
);

marketplaceRequestSchema.index({ requestingTenantId: 1, status: 1 });
marketplaceRequestSchema.index({ status: 1 });

export type MarketplaceRequestType = InferSchemaType<
  typeof marketplaceRequestSchema
> & {
  _id: mongoose.Types.ObjectId | string;
};

const MarketplaceRequest =
  mongoose.models.MarketplaceRequest ||
  mongoose.model("MarketplaceRequest", marketplaceRequestSchema);

export default MarketplaceRequest;

