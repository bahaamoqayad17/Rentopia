import mongoose, { InferSchemaType } from "mongoose";

const customerSchema = new mongoose.Schema(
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
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    idNumber: {
      type: String,
      trim: true,
    },
    idImage: {
      type: String,
      default: "",
    },
    licenseImage: {
      type: String,
      default: "",
    },
    licenseNumber: {
      type: String,
      trim: true,
    },
    passportImage: {
      type: String,
      default: "",
    },

    address: {
      type: String,
      trim: true,
    },
    blacklisted: {
      type: Boolean,
      default: false,
    },
    blacklistReason: {
      type: String,
      trim: true,
    },
    totalContracts: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
    registrationDate: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
    },
    documents: {
      id_copy: String,
      license_copy: String,
    },
    signature: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index - phone unique per tenant only
customerSchema.index({ tenantId: 1, phone: 1 }, { unique: true });
customerSchema.index({ tenantId: 1, email: 1 });
customerSchema.index({ tenantId: 1, blacklisted: 1 });
customerSchema.index({ tenantId: 1, idNumber: 1 });

export type CustomerType = InferSchemaType<typeof customerSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Customer =
  mongoose.models.Customer || mongoose.model("Customer", customerSchema);

export default Customer;
