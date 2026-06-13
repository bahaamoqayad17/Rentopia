import mongoose, { InferSchemaType } from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      unique: true,
    },
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended", "cancelled", "expired"],
      default: "active",
    },
    startDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: true,
    },
    nextBillingDate: {
      type: Date,
    },
    amount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      trim: true,
    },
    autoRenew: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

subscriptionSchema.index({ status: 1 });
subscriptionSchema.index({ nextBillingDate: 1 });

export type SubscriptionType = InferSchemaType<typeof subscriptionSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Subscription =
  mongoose.models.Subscription ||
  mongoose.model("Subscription", subscriptionSchema);

export default Subscription;

