"use server";

import { connectToDatabase } from "@/lib/mongo";
import { getTenantId, getUserId, requireTenant } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Vehicle from "@/models/Vehicle";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { uploadFileToS3, deleteFileFromS3 } from "@/lib/s3-utils";

interface VehicleData {
  branchId: string;
  brand: string;
  model: string;
  year: number;
  color?: string;
  plateNumber: string;
  vin: string;
  category?: string;
  purchasePrice?: number;
  dailyRate: number;
  weeklyRate?: number;
  monthlyRate?: number;
  mileage?: number;
  fuelLevel?: number;
  images?: string[];
  imageFiles?: File[]; // New files to upload
  availableForSharing?: boolean;
  lastMaintenanceDate?: Date;
  nextMaintenanceDate?: Date;
  documents?: {
    registration?: string;
    insurance?: string;
    inspection?: string;
  };
}

/**
 * Create a new vehicle
 */
export async function createVehicle(data: VehicleData) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();
    const userId = await getUserId();

    // Validation
    if (
      !data.brand ||
      !data.model ||
      !data.plateNumber ||
      !data.vin ||
      !data.dailyRate ||
      !data.branchId ||
      !data.year
    ) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    // Validate branchId format
    if (!mongoose.Types.ObjectId.isValid(data.branchId)) {
      return {
        success: false,
        message: "الفرع المحدد غير صحيح",
      };
    }

    // Validate year
    if (data.year < 1900 || data.year > new Date().getFullYear() + 1) {
      return {
        success: false,
        message: "سنة الصنع غير صحيحة",
      };
    }

    // Check if VIN already exists
    const existingVin = await Vehicle.findOne({ vin: data.vin });
    if (existingVin) {
      return {
        success: false,
        message: "رقم الشاصي موجود بالفعل",
      };
    }

    // Check if plate number exists for this tenant
    const existingPlate = await Vehicle.findOne({
      tenantId,
      plateNumber: data.plateNumber,
    });
    if (existingPlate) {
      return {
        success: false,
        message: "رقم اللوحة موجود بالفعل",
      };
    }

    // Upload new image files to S3 after vehicle creation
    const uploadedImageUrls: string[] = [];

    if (data.imageFiles && data.imageFiles.length > 0) {
      for (const file of data.imageFiles) {
        try {
          // Convert File to Buffer
          const arrayBuffer = await file.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);

          // Generate folder path
          const folder = `tenants/${tenantId}/vehicles`;

          // Upload to S3
          const result = await uploadFileToS3(
            buffer,
            file.name,
            file.type || "image/png",
            folder
          );

          uploadedImageUrls.push(result.publicUrl);
        } catch (error) {
          console.error(`Error uploading image ${file.name}:`, error);
          // Continue with other uploads even if one fails
        }
      }
    }

    const vehicle = await Vehicle.create({
      ...data,
      tenantId,
      branchId: new mongoose.Types.ObjectId(data.branchId),
      year: Number(data.year),
      mileage: data.mileage || 0,
      fuelLevel: data.fuelLevel ?? 100,
      status: "available",
      images: uploadedImageUrls, // Start with existing URLs
    });

    await createAuditLog({
      action: "create",
      entity: "Vehicle",
      entityId: vehicle._id,
      changes: data,
    });

    // Fetch the created vehicle as a plain object with populated fields
    const vehicleDoc = await Vehicle.findById(vehicle._id)
      .populate("branchId", "name city")
      .lean();

    revalidatePath("/rental/fleet");

    return {
      success: true,
      message: "تم إضافة السيارة بنجاح",
      data: JSON.parse(JSON.stringify(vehicleDoc)),
    };
  } catch (error) {
    console.error("Create vehicle error:", error);
    return {
      success: false,
      message: "فشل في إضافة السيارة",
    };
  }
}

/**
 * Get all vehicles with filters
 */
export async function getVehicles(filters?: {
  status?: string;
  branchId?: string;
  category?: string;
  search?: string;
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

    if (filters?.status) {
      query.status = filters.status;
    }

    if (filters?.branchId) {
      query.branchId = new mongoose.Types.ObjectId(filters.branchId);
    }

    if (filters?.category) {
      query.category = filters.category;
    }

    if (filters?.search) {
      query.$or = [
        { brand: { $regex: filters.search, $options: "i" } },
        { model: { $regex: filters.search, $options: "i" } },
        { plateNumber: { $regex: filters.search, $options: "i" } },
        { vin: { $regex: filters.search, $options: "i" } },
      ];
    }

    const [vehicles, total] = await Promise.all([
      Vehicle.find(query)
        .populate("branchId", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Vehicle.countDocuments(query),
    ]);

    return {
      success: true,
      data: vehicles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get vehicles error:", error);
    return {
      success: false,
      message: "فشل في جلب السيارات",
    };
  }
}

/**
 * Get single vehicle by ID
 */
export async function getVehicle(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const vehicle = await Vehicle.findOne({
      _id: id,
      tenantId,
    })
      .populate("branchId", "name city")
      .lean();

    if (!vehicle) {
      return {
        success: false,
        message: "السيارة غير موجودة",
      };
    }

    return {
      success: true,
      data: vehicle,
    };
  } catch (error) {
    console.error("Get vehicle error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات السيارة",
    };
  }
}

/**
 * Update vehicle
 */
export async function updateVehicle(id: string, data: Partial<VehicleData>) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const vehicle = await Vehicle.findOne({ _id: id, tenantId });

    if (!vehicle) {
      return {
        success: false,
        message: "السيارة غير موجودة",
      };
    }

    // If updating VIN, check for duplicates
    if (data.vin && data.vin !== vehicle.vin) {
      const existingVin = await Vehicle.findOne({
        vin: data.vin,
        _id: { $ne: id },
      });
      if (existingVin) {
        return {
          success: false,
          message: "رقم الشاصي موجود بالفعل",
        };
      }
    }

    // If updating plate number, check for duplicates
    if (data.plateNumber && data.plateNumber !== vehicle.plateNumber) {
      const existingPlate = await Vehicle.findOne({
        tenantId,
        plateNumber: data.plateNumber,
        _id: { $ne: id },
      });
      if (existingPlate) {
        return {
          success: false,
          message: "رقم اللوحة موجود بالفعل",
        };
      }
    }

    const oldData = vehicle.toObject();
    const oldImages = vehicle.images || [];

    // Handle image deletion - delete images from S3 that are no longer in the new array
    if (data.images !== undefined) {
      const imagesToDelete = oldImages.filter(
        (oldImg) => !data.images?.includes(oldImg)
      );

      // Delete removed images from S3
      for (const imageUrl of imagesToDelete) {
        try {
          // Skip base64 data URLs (backward compatibility)
          if (imageUrl.startsWith("data:")) {
            continue;
          }

          // Extract S3 key from URL
          // URL format: https://bucket.s3.region.amazonaws.com/tenants/tenantId/vehicles/vehicleId/images/filename
          try {
            const urlObj = new URL(imageUrl);
            const pathname = urlObj.pathname;

            // Remove leading slash and extract the key
            const key = pathname.startsWith("/") ? pathname.slice(1) : pathname;

            // Verify it's a vehicle image before deleting
            if (
              key.includes(`tenants/${tenantId}/vehicles/`) &&
              key.includes("/images/")
            ) {
              await deleteFileFromS3(key);
            }
          } catch (urlError) {
            // If URL parsing fails, try to extract key from path directly
            const keyMatch = imageUrl.match(
              /tenants\/[^/]+\/vehicles\/[^/]+\/images\/[^/]+$/
            );
            if (keyMatch) {
              await deleteFileFromS3(keyMatch[0]);
            }
          }
        } catch (error) {
          console.error("Error deleting old image from S3:", error);
          // Continue with other deletions even if one fails
        }
      }
    }

    // Upload new image files to S3
    const uploadedImageUrls: string[] = [];
    if (data.imageFiles && data.imageFiles.length > 0) {
      for (const file of data.imageFiles) {
        try {
          // Convert File to Buffer
          const arrayBuffer = await file.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);

          // Generate folder path
          const folder = `tenants/${tenantId}/vehicles/${id}/images`;

          // Upload to S3
          const result = await uploadFileToS3(
            buffer,
            file.name,
            file.type || "image/png",
            folder
          );

          uploadedImageUrls.push(result.publicUrl);
        } catch (error) {
          console.error(`Error uploading image ${file.name}:`, error);
          // Continue with other uploads even if one fails
        }
      }
    }

    // Update vehicle data
    Object.assign(vehicle, data);
    if (data.branchId) {
      vehicle.branchId = new mongoose.Types.ObjectId(data.branchId);
    }

    // Combine existing images with newly uploaded ones
    if (uploadedImageUrls.length > 0) {
      vehicle.images = [...(data.images || []), ...uploadedImageUrls];
    } else if (data.images !== undefined) {
      vehicle.images = data.images;
    }

    await vehicle.save();

    await createAuditLog({
      action: "update",
      entity: "Vehicle",
      entityId: vehicle._id,
      changes: { old: oldData, new: vehicle.toObject() },
    });

    // Fetch the updated vehicle as a plain object with populated fields
    const vehicleDoc = await Vehicle.findById(vehicle._id)
      .populate("branchId", "name city")
      .lean();

    revalidatePath("/rental/fleet");

    return {
      success: true,
      message: "تم تحديث السيارة بنجاح",
      data: JSON.parse(JSON.stringify(vehicleDoc)),
    };
  } catch (error) {
    console.error("Update vehicle error:", error);
    return {
      success: false,
      message: "فشل في تحديث السيارة",
    };
  }
}

/**
 * Delete vehicle (soft delete by setting status to damaged)
 */
export async function deleteVehicle(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const vehicle = await Vehicle.findOne({ _id: id, tenantId });

    if (!vehicle) {
      return {
        success: false,
        message: "السيارة غير موجودة",
      };
    }

    // Check if vehicle is currently rented
    const Booking = (await import("@/models/Booking")).default;
    const activeBooking = await Booking.findOne({
      tenantId,
      vehicleId: id,
      status: { $in: ["pending", "active"] },
    });

    if (activeBooking) {
      return {
        success: false,
        message: "لا يمكن حذف سيارة مؤجرة حالياً",
      };
    }

    // Soft delete - mark as damaged
    vehicle.status = "damaged";
    await vehicle.save();

    await createAuditLog({
      action: "delete",
      entity: "Vehicle",
      entityId: vehicle._id,
    });

    revalidatePath("/rental/fleet");

    return {
      success: true,
      message: "تم حذف السيارة بنجاح",
    };
  } catch (error) {
    console.error("Delete vehicle error:", error);
    return {
      success: false,
      message: "فشل في حذف السيارة",
    };
  }
}

/**
 * Transfer vehicle to another branch
 */
export async function transferVehicle(
  vehicleId: string,
  toBranchId: string,
  notes?: string
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const vehicle = await Vehicle.findOne({ _id: vehicleId, tenantId });

    if (!vehicle) {
      return {
        success: false,
        message: "السيارة غير موجودة",
      };
    }

    const oldBranchId = vehicle.branchId.toString();
    vehicle.branchId = new mongoose.Types.ObjectId(toBranchId);
    await vehicle.save();

    await createAuditLog({
      action: "transfer",
      entity: "Vehicle",
      entityId: vehicle._id,
      changes: { fromBranch: oldBranchId, toBranch: toBranchId, notes },
    });

    // Fetch the updated vehicle as a plain object with populated fields
    const vehicleDoc = await Vehicle.findById(vehicle._id)
      .populate("branchId", "name city")
      .lean();

    revalidatePath("/rental/fleet");

    return {
      success: true,
      message: "تم نقل السيارة بنجاح",
      data: JSON.parse(JSON.stringify(vehicleDoc)),
    };
  } catch (error) {
    console.error("Transfer vehicle error:", error);
    return {
      success: false,
      message: "فشل في نقل السيارة",
    };
  }
}

/**
 * Restore vehicle (change status from damaged to available)
 */
export async function restoreVehicle(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const vehicle = await Vehicle.findOne({ _id: id, tenantId });

    if (!vehicle) {
      return {
        success: false,
        message: "السيارة غير موجودة",
      };
    }

    // Check if vehicle is already not damaged
    if (vehicle.status !== "damaged") {
      return {
        success: false,
        message: "هذه السيارة ليست معطلة",
      };
    }

    // Restore vehicle - change status to available
    vehicle.status = "available";
    await vehicle.save();

    await createAuditLog({
      action: "restore",
      entity: "Vehicle",
      entityId: vehicle._id,
      changes: { status: "damaged -> available" },
    });

    // Fetch the updated vehicle as a plain object with populated fields
    const vehicleDoc = await Vehicle.findById(vehicle._id)
      .populate("branchId", "name city")
      .lean();

    revalidatePath("/rental/fleet");

    return {
      success: true,
      message: "تم استعادة السيارة بنجاح",
      data: JSON.parse(JSON.stringify(vehicleDoc)),
    };
  } catch (error) {
    console.error("Restore vehicle error:", error);
    return {
      success: false,
      message: "فشل في استعادة السيارة",
    };
  }
}

/**
 * Get vehicle statistics
 */
export async function getVehicleStats() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const [total, available, rented, maintenance, cleaning, damaged] =
      await Promise.all([
        Vehicle.countDocuments({ tenantId }),
        Vehicle.countDocuments({ tenantId, status: "available" }),
        Vehicle.countDocuments({ tenantId, status: "rented" }),
        Vehicle.countDocuments({ tenantId, status: "maintenance" }),
        Vehicle.countDocuments({ tenantId, status: "cleaning" }),
        Vehicle.countDocuments({ tenantId, status: "damaged" }),
      ]);

    const utilizationRate = total > 0 ? Math.round((rented / total) * 100) : 0;

    return {
      success: true,
      data: {
        total,
        available,
        rented,
        maintenance,
        cleaning,
        damaged,
        utilizationRate,
      },
    };
  } catch (error) {
    console.error("Get vehicle stats error:", error);
    return {
      success: false,
      message: "فشل في جلب الإحصائيات",
    };
  }
}
