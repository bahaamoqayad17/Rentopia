import mongoose, { InferSchemaType } from "mongoose";

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
    },
    billingCycle: {
      type: String,
      enum: ["monthly", "yearly"],
      default: "monthly",
    },
    maxVehicles: {
      type: Number,
      required: true,
    },
    maxUsers: {
      type: Number,
      required: true,
    },
    features: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

planSchema.index({ isActive: 1 });

export type PlanType = InferSchemaType<typeof planSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Plan = mongoose.models.Plan || mongoose.model("Plan", planSchema);

export default Plan;

