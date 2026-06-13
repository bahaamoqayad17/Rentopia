import mongoose, { InferSchemaType } from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    commercial_number: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    tax_number: {
      type: String,
      trim: true,
    },
    id_number: {
      type: String,
      trim: true,
    },
    bank_iban: {
      type: String,
      trim: true,
    },
    bank_name: {
      type: String,
      trim: true,
    },
    subscription_plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
    },
    subscription_status: {
      type: String,
      enum: ["active", "suspended", "cancelled", "expired"],
      default: "active",
    },
    subscription_start_date: {
      type: Date,
    },
    subscription_end_date: {
      type: Date,
    },
    max_vehicles: {
      type: Number,
      default: 0,
    },
    max_users: {
      type: Number,
      default: 0,
    },
    documents: {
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

tenantSchema.index({ email: 1 });
tenantSchema.index({ subscription_status: 1 });

export type TenantType = InferSchemaType<typeof tenantSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Tenant = mongoose.models.Tenant || mongoose.model("Tenant", tenantSchema);

export default Tenant;
