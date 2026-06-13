import mongoose, { InferSchemaType } from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
    },
    color: {
      type: String,
      trim: true,
    },
    plateNumber: {
      type: String,
      required: true,
      trim: true,
    },
    vin: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["available", "rented", "maintenance", "cleaning", "damaged"],
      default: "available",
    },
    category: {
      type: String,
      trim: true,
    },
    purchasePrice: {
      type: Number,
      default: 0,
    },
    dailyRate: {
      type: Number,
      required: true,
    },
    weeklyRate: {
      type: Number,
    },
    monthlyRate: {
      type: Number,
    },
    mileage: {
      type: Number,
      default: 0,
    },
    fuelLevel: {
      type: Number,
      default: 100,
      min: 0,
      max: 100,
    },
    images: {
      type: [String],
      default: [],
    },
    availableForSharing: {
      type: Boolean,
      default: false,
    },
    lastMaintenanceDate: {
      type: Date,
    },
    nextMaintenanceDate: {
      type: Date,
    },
    documents: {
      registration: String,
      insurance: String,
      inspection: String,
    },
  },
  {
    timestamps: true,
  }
);

vehicleSchema.index({ tenantId: 1, status: 1 });
vehicleSchema.index({ tenantId: 1, branchId: 1 });
vehicleSchema.index({ tenantId: 1, plateNumber: 1 });

export type VehicleType = InferSchemaType<typeof vehicleSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Vehicle =
  mongoose.models.Vehicle || mongoose.model("Vehicle", vehicleSchema);

export default Vehicle;

