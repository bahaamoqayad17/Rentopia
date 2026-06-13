import mongoose, { InferSchemaType } from "mongoose";

const maintenanceSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    type: {
      type: String,
      enum: ["routine", "repair", "emergency"],
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    cost: {
      type: Number,
      required: true,
      default: 0,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    workshop: {
      type: String,
      trim: true,
    },
    nextServiceDate: {
      type: Date,
    },
    mileage: {
      type: Number,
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

maintenanceSchema.index({ tenantId: 1, vehicleId: 1 });
maintenanceSchema.index({ tenantId: 1, date: 1 });
maintenanceSchema.index({ vehicleId: 1, nextServiceDate: 1 });

export type MaintenanceType = InferSchemaType<typeof maintenanceSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Maintenance =
  mongoose.models.Maintenance ||
  mongoose.model("Maintenance", maintenanceSchema);

export default Maintenance;

