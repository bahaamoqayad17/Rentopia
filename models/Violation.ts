import mongoose, { InferSchemaType } from "mongoose";

const violationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    type: {
      type: String,
      enum: ["traffic", "parking", "accident", "other"],
      required: true,
    },
    violationNumber: {
      type: String,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    location: {
      type: String,
      trim: true,
    },
    fine: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "paid", "disputed"],
      default: "pending",
    },
    description: {
      type: String,
      trim: true,
    },
    documents: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

violationSchema.index({ tenantId: 1, status: 1 });
violationSchema.index({ tenantId: 1, vehicleId: 1 });
violationSchema.index({ tenantId: 1, customerId: 1 });
violationSchema.index({ tenantId: 1, date: 1 });

export type ViolationType = InferSchemaType<typeof violationSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Violation =
  mongoose.models.Violation || mongoose.model("Violation", violationSchema);

export default Violation;

