"use server";

import { connectToDatabase } from "@/lib/mongo";
import { getTenantId, requireTenant } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Customer from "@/models/Customer";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { uploadFileToS3, deleteFileFromS3 } from "@/lib/s3-utils";

interface CustomerData {
  name: string;
  email?: string;
  phone: string;
  idNumber?: string;
  licenseNumber?: string;
  address?: string;
  notes?: string;
  isCitizen?: boolean;
  idImage?: string;
  licenseImage?: string;
  passportImage?: string;
  signature?: string;
  // File objects to upload
  idImageFile?: File;
  licenseImageFile?: File;
  passportImageFile?: File;
  documents?: {
    id_copy?: string;
    license_copy?: string;
  };
}

/**
 * Helper function to upload a customer file to S3
 */
async function uploadCustomerFileToS3(
  file: File,
  fileType: string,
  tenantId: mongoose.Types.ObjectId
): Promise<string> {
  // Validate file type
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type) && fileType !== "signature") {
    throw new Error("نوع الملف غير مدعوم. يرجى اختيار صورة (JPG, PNG, WebP)");
  }

  // Validate file size (5MB max for images, 1MB for signature)
  const maxSize = fileType === "signature" ? 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error(
      `حجم الملف كبير جداً. الحد الأقصى ${
        fileType === "signature" ? "1" : "5"
      } ميجابايت`
    );
  }

  // Convert File to Buffer
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Generate folder path
  const folder = `tenants/${tenantId}/customers`;

  // Upload to S3
  const result = await uploadFileToS3(
    buffer,
    file.name,
    file.type || "image/png",
    folder
  );

  return result.publicUrl;
}

/**
 * Create a new customer
 */
export async function createCustomer(data: CustomerData) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    if (!data.name || !data.phone) {
      return {
        success: false,
        message: "الرجاء إدخال الاسم ورقم الهاتف",
      };
    }

    // Validate citizen/non-citizen fields
    if (data.isCitizen) {
      // Citizen: require idNumber and idImage
      if (!data.idNumber) {
        return {
          success: false,
          message: "الرجاء إدخال رقم الهوية للمواطن",
        };
      }
    } else {
      // Non-citizen: require passportImage
      if (!data.passportImage) {
        return {
          success: false,
          message: "الرجاء رفع صورة جواز السفر لغير المواطن",
        };
      }
    }

    // Check if phone already exists for this tenant
    const existingCustomer = await Customer.findOne({
      tenantId,
      phone: data.phone,
    });

    if (existingCustomer) {
      return {
        success: false,
        message: "العميل موجود بالفعل بنفس رقم الهاتف",
      };
    }

    // Create customer first
    const customerData: any = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      notes: data.notes,
      licenseNumber: data.licenseNumber,
      licenseImage: data.licenseImage || "",
      signature: data.signature || "",
      tenantId,
      registrationDate: new Date(),
    };

    // Add citizen or non-citizen fields (without files for now)
    if (data.isCitizen) {
      customerData.idNumber = data.idNumber;
      customerData.idImage = data.idImage || "";
      customerData.passportImage = "";
    } else {
      customerData.idNumber = "";
      customerData.idImage = "";
      customerData.passportImage = data.passportImage || "";
    }

    const customer = await Customer.create(customerData);
    const customerId = customer._id.toString();

    // Upload files to S3 after customer creation
    try {
      if (data.idImageFile) {
        customerData.idImage = await uploadCustomerFileToS3(
          data.idImageFile,
          "idImage",
          tenantId
        );
      }
      if (data.licenseImageFile) {
        customerData.licenseImage = await uploadCustomerFileToS3(
          data.licenseImageFile,
          "licenseImage",
          tenantId
        );
      }
      if (data.passportImageFile) {
        customerData.passportImage = await uploadCustomerFileToS3(
          data.passportImageFile,
          "passportImage",
          tenantId
        );
      }

      // Update customer with uploaded image URLs
      if (data.idImageFile || data.licenseImageFile || data.passportImageFile) {
        Object.assign(customer, customerData);
        await customer.save();
      }
    } catch (uploadError) {
      // If upload fails, delete the customer and return error
      await Customer.findByIdAndDelete(customer._id);
      return {
        success: false,
        message:
          uploadError instanceof Error
            ? uploadError.message
            : "فشل في رفع الملفات",
      };
    }

    await createAuditLog({
      action: "create",
      entity: "Customer",
      entityId: customer._id,
      changes: data,
    });

    // Fetch the created customer as a plain object
    const customerDoc = await Customer.findById(customer._id).lean();

    // Send notification for new customer
    try {
      const { notifyNewCustomer } = await import("@/actions/notification-actions");
      await notifyNewCustomer(tenantId.toString(), data.name);
    } catch (notifyError) {
      console.error("Error sending notification:", notifyError);
    }

    revalidatePath("/rental/customers");

    return {
      success: true,
      message: "تم إضافة العميل بنجاح",
      data: JSON.parse(JSON.stringify(customerDoc)),
    };
  } catch (error) {
    console.error("Create customer error:", error);
    return {
      success: false,
      message: "فشل في إضافة العميل",
    };
  }
}

/**
 * Get all customers with filters
 */
export async function getCustomers(filters?: {
  search?: string;
  blacklisted?: boolean;
  page?: number;
  limit?: number;
}) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const page = filters?.page || 1;
    const limit = filters?.limit || 50;
    const skip = (page - 1) * limit;

    const query: any = { tenantId };

    if (filters?.blacklisted !== undefined) {
      query.blacklisted = filters.blacklisted;
    }

    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: "i" } },
        { email: { $regex: filters.search, $options: "i" } },
        { phone: { $regex: filters.search, $options: "i" } },
        { idNumber: { $regex: filters.search, $options: "i" } },
      ];
    }

    const [customers, total] = await Promise.all([
      Customer.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Customer.countDocuments(query),
    ]);

    return {
      success: true,
      data: customers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get customers error:", error);
    return {
      success: false,
      message: "فشل في جلب العملاء",
    };
  }
}

/**
 * Get single customer by ID
 */
export async function getCustomer(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const customer = await Customer.findOne({
      _id: id,
      tenantId,
    }).lean();

    if (!customer) {
      return {
        success: false,
        message: "العميل غير موجود",
      };
    }

    return {
      success: true,
      data: customer,
    };
  } catch (error) {
    console.error("Get customer error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات العميل",
    };
  }
}

/**
 * Update customer
 */
export async function updateCustomer(id: string, data: Partial<CustomerData>) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const customer = await Customer.findOne({ _id: id, tenantId });

    if (!customer) {
      return {
        success: false,
        message: "العميل غير موجود",
      };
    }

    // Check phone uniqueness if changing
    if (data.phone && data.phone !== customer.phone) {
      const existing = await Customer.findOne({
        tenantId,
        phone: data.phone,
        _id: { $ne: id },
      });
      if (existing) {
        return {
          success: false,
          message: "رقم الهاتف مستخدم من قبل عميل آخر",
        };
      }
    }

    const oldData = customer.toObject();
    const customerId = id;

    // Upload new files to S3 first
    try {
      if (data.idImageFile) {
        // Delete old ID image if exists
        if (customer.idImage && !customer.idImage.startsWith("data:")) {
          try {
            const urlObj = new URL(customer.idImage);
            const key = urlObj.pathname.startsWith("/")
              ? urlObj.pathname.slice(1)
              : urlObj.pathname;
            if (key.includes(`tenants/${tenantId}/customers/`)) {
              await deleteFileFromS3(key);
            }
          } catch (error) {
            console.error("Error deleting old ID image:", error);
          }
        }
        data.idImage = await uploadCustomerFileToS3(
          data.idImageFile,
          "idImage",
          tenantId
        );
      }
      if (data.licenseImageFile) {
        // Delete old license image if exists
        if (
          customer.licenseImage &&
          !customer.licenseImage.startsWith("data:")
        ) {
          try {
            const urlObj = new URL(customer.licenseImage);
            const key = urlObj.pathname.startsWith("/")
              ? urlObj.pathname.slice(1)
              : urlObj.pathname;
            if (key.includes(`tenants/${tenantId}/customers/`)) {
              await deleteFileFromS3(key);
            }
          } catch (error) {
            console.error("Error deleting old license image:", error);
          }
        }
        data.licenseImage = await uploadCustomerFileToS3(
          data.licenseImageFile,
          "licenseImage",
          tenantId
        );
      }
      if (data.passportImageFile) {
        // Delete old passport image if exists
        if (
          customer.passportImage &&
          !customer.passportImage.startsWith("data:")
        ) {
          try {
            const urlObj = new URL(customer.passportImage);
            const key = urlObj.pathname.startsWith("/")
              ? urlObj.pathname.slice(1)
              : urlObj.pathname;
            if (key.includes(`tenants/${tenantId}/customers/`)) {
              await deleteFileFromS3(key);
            }
          } catch (error) {
            console.error("Error deleting old passport image:", error);
          }
        }
        data.passportImage = await uploadCustomerFileToS3(
          data.passportImageFile,
          "passportImage",
          tenantId
        );
      }
    } catch (uploadError) {
      return {
        success: false,
        message:
          uploadError instanceof Error
            ? uploadError.message
            : "فشل في رفع الملفات",
      };
    }

    // Update basic fields
    if (data.name) customer.name = data.name;
    if (data.email !== undefined) customer.email = data.email;
    if (data.phone) customer.phone = data.phone;
    if (data.address !== undefined) customer.address = data.address;
    if (data.notes !== undefined) customer.notes = data.notes;
    if (data.licenseNumber !== undefined)
      customer.licenseNumber = data.licenseNumber;
    if (data.licenseImage !== undefined)
      customer.licenseImage = data.licenseImage;
    if (data.signature !== undefined) customer.signature = data.signature;

    // Handle citizen/non-citizen fields
    if (data.isCitizen !== undefined) {
      if (data.isCitizen) {
        // Citizen: use idNumber and idImage
        if (data.idNumber) customer.idNumber = data.idNumber;
        if (data.idImage !== undefined) customer.idImage = data.idImage;
        // Clear passport if switching to citizen
        if (data.isCitizen && customer.passportImage) {
          // Delete old passport image from S3 if exists
          try {
            if (!customer.passportImage.startsWith("data:")) {
              const urlObj = new URL(customer.passportImage);
              const key = urlObj.pathname.startsWith("/")
                ? urlObj.pathname.slice(1)
                : urlObj.pathname;
              if (key.includes(`tenants/${tenantId}/customers/`)) {
                await deleteFileFromS3(key);
              }
            }
          } catch (error) {
            console.error("Error deleting old passport image:", error);
          }
          customer.passportImage = "";
        }
      } else {
        // Non-citizen: use passportImage
        if (data.passportImage !== undefined)
          customer.passportImage = data.passportImage;
        // Clear ID fields if switching to non-citizen
        if (!data.isCitizen && customer.idImage) {
          // Delete old ID image from S3 if exists
          try {
            if (!customer.idImage.startsWith("data:")) {
              const urlObj = new URL(customer.idImage);
              const key = urlObj.pathname.startsWith("/")
                ? urlObj.pathname.slice(1)
                : urlObj.pathname;
              if (key.includes(`tenants/${tenantId}/customers/`)) {
                await deleteFileFromS3(key);
              }
            }
          } catch (error) {
            console.error("Error deleting old ID image:", error);
          }
          customer.idNumber = "";
          customer.idImage = "";
        }
      }
    } else {
      // If isCitizen not provided, update fields if provided
      if (data.idNumber !== undefined) customer.idNumber = data.idNumber;
      if (data.idImage !== undefined) customer.idImage = data.idImage;
      if (data.passportImage !== undefined)
        customer.passportImage = data.passportImage;
    }

    await customer.save();

    await createAuditLog({
      action: "update",
      entity: "Customer",
      entityId: customer._id,
      changes: { old: oldData, new: customer.toObject() },
    });

    // Fetch the updated customer as a plain object
    const customerDoc = await Customer.findById(customer._id).lean();

    revalidatePath("/rental/customers");

    return {
      success: true,
      message: "تم تحديث العميل بنجاح",
      data: JSON.parse(JSON.stringify(customerDoc)),
    };
  } catch (error) {
    console.error("Update customer error:", error);
    return {
      success: false,
      message: "فشل في تحديث العميل",
    };
  }
}

/**
 * Blacklist/Unblacklist customer
 */
export async function toggleCustomerBlacklist(
  id: string,
  blacklisted: boolean,
  reason?: string
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const customer = await Customer.findOne({ _id: id, tenantId });

    if (!customer) {
      return {
        success: false,
        message: "العميل غير موجود",
      };
    }

    customer.blacklisted = blacklisted;
    if (reason) {
      customer.blacklistReason = reason;
    }
    await customer.save();

    await createAuditLog({
      action: blacklisted ? "blacklist" : "unblacklist",
      entity: "Customer",
      entityId: customer._id,
      changes: { reason },
    });

    // Fetch the updated customer as a plain object
    const customerDoc = await Customer.findById(customer._id).lean();

    revalidatePath("/rental/customers");

    return {
      success: true,
      message: blacklisted
        ? "تم إضافة العميل إلى القائمة السوداء"
        : "تم إزالة العميل من القائمة السوداء",
      data: JSON.parse(JSON.stringify(customerDoc)),
    };
  } catch (error) {
    console.error("Toggle blacklist error:", error);
    return {
      success: false,
      message: "فشل في تحديث حالة العميل",
    };
  }
}

/**
 * Delete customer
 */
export async function deleteCustomer(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const customer = await Customer.findOne({ _id: id, tenantId });

    if (!customer) {
      return {
        success: false,
        message: "العميل غير موجود",
      };
    }

    // Check if customer has active bookings
    const Booking = (await import("@/models/Booking")).default;
    const activeBooking = await Booking.findOne({
      tenantId,
      customerId: id,
      status: { $in: ["pending", "active"] },
    });

    if (activeBooking) {
      return {
        success: false,
        message: "لا يمكن حذف عميل لديه حجوزات نشطة",
      };
    }

    await Customer.findByIdAndDelete(id);

    await createAuditLog({
      action: "delete",
      entity: "Customer",
      entityId: id,
    });

    revalidatePath("/rental/customers");

    return {
      success: true,
      message: "تم حذف العميل بنجاح",
    };
  } catch (error) {
    console.error("Delete customer error:", error);
    return {
      success: false,
      message: "فشل في حذف العميل",
    };
  }
}

/**
 * Get customer statistics
 */
export async function getCustomerStats() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const [total, active, blacklisted, totalRevenue] = await Promise.all([
      Customer.countDocuments({ tenantId }),
      Customer.countDocuments({ tenantId, blacklisted: false }),
      Customer.countDocuments({ tenantId, blacklisted: true }),
      Customer.aggregate([
        {
          $match: {
            tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalSpent" },
          },
        },
      ]),
    ]);

    return {
      success: true,
      data: {
        total,
        active,
        blacklisted,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
    };
  } catch (error) {
    console.error("Get customer stats error:", error);
    return {
      success: false,
      message: "فشل في جلب الإحصائيات",
    };
  }
}
