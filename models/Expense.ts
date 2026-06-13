import mongoose, { InferSchemaType } from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    type: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    category: {
      type: String,
      enum: [
        "maintenance",
        "salary",
        "insurance",
        "fuel",
        "rent",
        "subscription",
        "utilities",
        "other",
      ],
      required: true,
    },
    expenseType: {
      type: String,
      enum: ["fixed", "variable"],
      default: "variable",
    },
    recurring: {
      type: Boolean,
      default: false,
    },
    recurringFrequency: {
      type: String,
      enum: ["monthly", "quarterly", "yearly"],
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
    },
    invoice: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

expenseSchema.index({ tenantId: 1, date: 1 });
expenseSchema.index({ tenantId: 1, category: 1 });
expenseSchema.index({ tenantId: 1, expenseType: 1 });

export type ExpenseType = InferSchemaType<typeof expenseSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Expense =
  mongoose.models.Expense || mongoose.model("Expense", expenseSchema);

export default Expense;

