import mongoose, { InferSchemaType } from "mongoose";

const employeeSchema = new mongoose.Schema(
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
      trim: true,
    },
    position: {
      type: String,
      trim: true,
    },
    department: {
      type: String,
      enum: ["operations", "maintenance", "sales", "admin", "finance"],
    },
    salary: {
      type: Number,
      default: 0,
    },
    hireDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "on_leave"],
      default: "active",
    },
    idNumber: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    bankAccount: {
      type: String,
      trim: true,
    },
    documents: {
      contract: String,
      id_copy: String,
    },
  },
  {
    timestamps: true,
  }
);

employeeSchema.index({ tenantId: 1, branchId: 1 });
employeeSchema.index({ tenantId: 1, status: 1 });
employeeSchema.index({ tenantId: 1, department: 1 });

export type EmployeeType = InferSchemaType<typeof employeeSchema> & {
  _id: mongoose.Types.ObjectId | string;
};

const Employee =
  mongoose.models.Employee || mongoose.model("Employee", employeeSchema);

export default Employee;

