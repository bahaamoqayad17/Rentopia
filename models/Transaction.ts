import mongoose, { InferSchemaType } from "mongoose";

const TransactionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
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

export type TransactionType = InferSchemaType<typeof TransactionSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

TransactionSchema.index({ tenantId: 1, date: -1 });
TransactionSchema.index({ tenantId: 1, type: 1 });
TransactionSchema.index({ tenantId: 1, category: 1 });

const Transaction =
  mongoose.models.Transaction ||
  mongoose.model("Transaction", TransactionSchema);

export default Transaction;
