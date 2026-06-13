import mongoose, { InferSchemaType } from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    bookingNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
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
    pickupDate: {
      type: Date,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "active", "completed", "cancelled"],
      default: "pending",
    },
    totalAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    deposit: {
      type: Number,
      default: 0,
    },
    startMileage: {
      type: Number,
    },
    endMileage: {
      type: Number,
    },
    startFuel: {
      type: Number,
    },
    endFuel: {
      type: Number,
    },
    images: {
      type: [String],
      default: [],
    },
    startImages: {
      type: [String],
      default: [],
    },
    startVideo: {
      type: String,
      default: "",
    },
    endVideo: {
      type: String,
      default: "",
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "visa", "electronic"],
      default: "cash",
    },
    checkoutNotes: {
      type: String,
      trim: true,
    },
    checkinNotes: {
      type: String,
      trim: true,
    },
    checkoutDate: {
      type: Date,
    },
    checkinDate: {
      type: Date,
    },
    checkoutBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    checkinBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    invoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Invoice",
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ tenantId: 1, status: 1 });
bookingSchema.index({ tenantId: 1, vehicleId: 1 });
bookingSchema.index({ tenantId: 1, customerId: 1 });
bookingSchema.index({ tenantId: 1, startDate: 1, endDate: 1 });

export type BookingType = InferSchemaType<typeof bookingSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Booking =
  mongoose.models.Booking || mongoose.model("Booking", bookingSchema);

export default Booking;
