import mongoose, { InferSchemaType } from "mongoose";

const branchSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    vehiclesCount: {
      type: Number,
      default: 0,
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

branchSchema.index({ tenantId: 1, isActive: 1 });

export type BranchType = InferSchemaType<typeof branchSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Branch =
  mongoose.models.Branch || mongoose.model("Branch", branchSchema);

export default Branch;

