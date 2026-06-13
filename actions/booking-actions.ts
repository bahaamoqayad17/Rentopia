"use server";

import { connectToDatabase } from "@/lib/mongo";
import { getTenantId, getUserId, requireTenant } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Booking from "@/models/Booking";
import Vehicle from "@/models/Vehicle";
import Tenant from "@/models/Tenant";
import Invoice from "@/models/Invoice";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { uploadFileToS3, deleteFileFromS3 } from "@/lib/s3-utils";

interface BookingData {
  vehicleId: string;
  customerId: string;
  pickupDate?: Date;
  startDate: Date;
  endDate: Date;
  totalAmount: number;
  deposit?: number;
  notes?: string;
  images?: string[];
  imageFiles?: File[]; // New files to upload
  startImages?: string[];
  startImageFiles?: File[]; // Start images to upload
  startMileage?: number;
  startFuel?: number;
  startVideo?: string;
  startVideoFile?: File; // Start video to upload
  paymentMethod?: "cash" | "visa" | "electronic";
  status?: string; // Will be calculated automatically but can be overridden
}

/**
 * Generate unique invoice number
 */
async function generateInvoiceNumber(
  tenantId: mongoose.Types.ObjectId
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `INV${year}`;

  const lastInvoice = await Invoice.findOne({
    tenantId,
    invoiceNumber: { $regex: `^${prefix}` },
  })
    .sort({ invoiceNumber: -1 })
    .lean();

  let sequence = 1;
  if (lastInvoice) {
    const lastSequence = parseInt(lastInvoice.invoiceNumber.slice(-4));
    sequence = lastSequence + 1;
  }

  return `${prefix}${sequence.toString().padStart(4, "0")}`;
}

/**
 * Generate tenant code from tenant name
 * Extracts first letters of words, uppercase, max 4 characters
 */
function generateTenantCode(tenantName: string): string {
  // Remove common words and extract first letters
  const words = tenantName
    .toUpperCase()
    .split(/\s+/)
    .filter(
      (word) =>
        word.length > 0 &&
        !["THE", "FOR", "AND", "OF", "RENTAL", "RENT", "CAR", "CARS"].includes(
          word
        )
    );

  // Get first letters, max 4 characters
  let code = words
    .slice(0, 4)
    .map((word) => word.charAt(0))
    .join("");

  // If no code generated, use first 4 characters of name
  if (!code || code.length === 0) {
    code = tenantName.replace(/\s+/g, "").toUpperCase().slice(0, 4);
  }

  // Ensure minimum 2 characters, pad if needed
  if (code.length < 2) {
    code = code.padEnd(2, "X");
  }

  return code.slice(0, 4); // Max 4 characters
}

/**
 * Generate unique booking number
 * Format: TENANTCODE-YYYYMMDD-XXXX
 * Example: ABCR-20241215-0001
 */
async function generateBookingNumber(
  tenantId: mongoose.Types.ObjectId
): Promise<string> {
  // Fetch tenant to get name
  const tenant = (await Tenant.findById(tenantId).select("name").lean()) as {
    name?: string;
  } | null;
  if (!tenant || !tenant.name) {
    throw new Error("Tenant not found");
  }

  // Generate tenant code from name
  const tenantCode = generateTenantCode(tenant.name);

  // Get current date components
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, "0");
  const day = now.getDate().toString().padStart(2, "0");
  const datePrefix = `${year}${month}${day}`;

  // Build the prefix for today's bookings
  const bookingPrefix = `${tenantCode}-${datePrefix}-`;

  // Find the last booking for today with this prefix
  const lastBookingDoc = await Booking.findOne({
    tenantId,
    bookingNumber: {
      $regex: `^${bookingPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
    },
  })
    .sort({ bookingNumber: -1 })
    .select("bookingNumber")
    .lean();

  const lastBooking = lastBookingDoc as { bookingNumber?: string } | null;

  // Extract sequence number from last booking or start from 1
  let sequence = 1;
  if (lastBooking && lastBooking.bookingNumber) {
    // Extract the sequence part (last 4 digits after the last dash)
    const parts = lastBooking.bookingNumber.split("-");
    const lastPart = parts[parts.length - 1];
    const lastSequence = parseInt(lastPart);
    if (!isNaN(lastSequence)) {
      sequence = lastSequence + 1;
    }
  }

  // Format: TENANTCODE-YYYYMMDD-XXXX
  return `${bookingPrefix}${sequence.toString().padStart(4, "0")}`;
}

/**
 * Create a new booking
 */
export async function createBooking(data: BookingData) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();
    const userId = await getUserId();

    // Validation
    if (
      !data.vehicleId ||
      !data.customerId ||
      !data.startDate ||
      !data.endDate ||
      !data.totalAmount
    ) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    // Check if vehicle is available
    const vehicle = await Vehicle.findOne({
      _id: data.vehicleId,
      tenantId,
    });

    if (!vehicle) {
      return {
        success: false,
        message: "السيارة غير موجودة",
      };
    }

    if (vehicle.status !== "available") {
      return {
        success: false,
        message: "السيارة غير متاحة للحجز",
      };
    }

    // Check for date conflicts
    const conflictingBooking = await Booking.findOne({
      tenantId,
      vehicleId: data.vehicleId,
      status: { $in: ["pending", "active"] },
      $or: [
        {
          startDate: { $lte: new Date(data.endDate) },
          endDate: { $gte: new Date(data.startDate) },
        },
      ],
    });

    if (conflictingBooking) {
      return {
        success: false,
        message: "السيارة محجوزة في هذه الفترة",
      };
    }

    const bookingNumber = await generateBookingNumber(tenantId);

    // Calculate status automatically based on dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(data.startDate);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(data.endDate);
    endDate.setHours(0, 0, 0, 0);

    let calculatedStatus = "pending";
    if (endDate < today) {
      calculatedStatus = "completed";
    } else if (startDate <= today && endDate >= today) {
      calculatedStatus = "active";
    } else {
      calculatedStatus = "pending";
    }

    const booking = await Booking.create({
      ...data,
      tenantId,
      vehicleId: new mongoose.Types.ObjectId(data.vehicleId),
      customerId: new mongoose.Types.ObjectId(data.customerId),
      pickupDate: data.pickupDate ? new Date(data.pickupDate) : undefined,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      status: calculatedStatus,
      bookingNumber,
      deposit: data.deposit || 0,
      checkoutNotes: data.notes,
      images: data.images || [],
      startImages: data.startImages || [],
      startMileage: data.startMileage,
      startFuel: data.startFuel,
      paymentMethod: data.paymentMethod || "cash",
    });

    // Upload start image files to S3 after booking creation
    const bookingId = booking._id.toString();
    const uploadedStartImageUrls: string[] = [];

    if (data.startImageFiles && data.startImageFiles.length > 0) {
      for (const file of data.startImageFiles) {
        try {
          // Validate file type
          const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
          ];
          if (!allowedTypes.includes(file.type)) {
            continue; // Skip invalid files
          }

          // Validate file size (5MB max)
          if (file.size > 5 * 1024 * 1024) {
            continue; // Skip oversized files
          }

          // Convert File to Buffer
          const arrayBuffer = await file.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);

          // Generate folder path
          const folder = `tenants/${tenantId}/bookings/${bookingId}/start-images`;

          // Upload to S3
          const result = await uploadFileToS3(
            buffer,
            file.name,
            file.type || "image/png",
            folder
          );

          uploadedStartImageUrls.push(result.publicUrl);
        } catch (error) {
          console.error(`Error uploading start image ${file.name}:`, error);
          // Continue with other uploads even if one fails
        }
      }

      // Update booking with all start image URLs
      if (uploadedStartImageUrls.length > 0) {
        booking.startImages = [
          ...(data.startImages || []),
          ...uploadedStartImageUrls,
        ];
        await booking.save();
      }
    }

    // Upload start video to S3
    if (data.startVideoFile) {
      try {
        // Validate file type
        const allowedTypes = [
          "video/mp4",
          "video/quicktime",
          "video/x-msvideo",
          "video/webm",
        ];
        if (allowedTypes.includes(data.startVideoFile.type)) {
          // Validate file size (50MB max)
          if (data.startVideoFile.size <= 50 * 1024 * 1024) {
            // Convert File to Buffer
            const arrayBuffer = await data.startVideoFile.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);

            // Generate folder path
            const folder = `tenants/${tenantId}/bookings/${bookingId}/videos`;

            // Upload to S3
            const result = await uploadFileToS3(
              buffer,
              data.startVideoFile.name,
              data.startVideoFile.type || "video/mp4",
              folder
            );

            booking.startVideo = result.publicUrl;
            await booking.save();
          }
        }
      } catch (error) {
        console.error(`Error uploading start video:`, error);
      }
    }

    // Update vehicle status and mileage/fuel if booking is active
    if (
      calculatedStatus === "active" &&
      data.startMileage !== undefined &&
      data.startFuel !== undefined
    ) {
      await Vehicle.findByIdAndUpdate(booking.vehicleId, {
        status: "rented",
        mileage: data.startMileage,
        fuelLevel: data.startFuel,
      });
    }

    // Update vehicle status to rented when booking becomes active
    // (This will be done during checkout)

    await createAuditLog({
      action: "create",
      entity: "Booking",
      entityId: booking._id,
      changes: data,
    });

    // Fetch the created booking as a plain object with populated fields
    const bookingDoc = await Booking.findById(booking._id)
      .populate("vehicleId", "brand model plateNumber")
      .populate("customerId", "name phone")
      .lean();

    // Create invoice automatically for the booking
    try {
      const invoiceNumber = await generateInvoiceNumber(tenantId);
      const subtotal = booking.totalAmount;
      const tax = subtotal * 0.15; // 15% tax
      const total = subtotal + tax;
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30); // 30 days from creation

      const invoice = await Invoice.create({
        tenantId,
        invoiceNumber,
        bookingId: booking._id,
        customerId: booking.customerId,
        issueDate: new Date(),
        dueDate,
        subtotal,
        tax,
        total,
        status: calculatedStatus === "completed" ? "issued" : "draft",
      });

      // Link invoice to booking
      booking.invoiceId = invoice._id;
      await booking.save();

      await createAuditLog({
        action: "create",
        entity: "Invoice",
        entityId: invoice._id,
        changes: { bookingId: booking._id, amount: total, autoGenerated: true },
      });

      revalidatePath("/rental/invoices");
    } catch (invoiceError) {
      console.error("Error creating invoice for booking:", invoiceError);
      // Continue even if invoice creation fails
    }

    // Send notification for new booking
    try {
      const { notifyNewBooking } = await import(
        "@/actions/notification-actions"
      );
      const customerName =
        typeof bookingDoc.customerId === "object"
          ? (bookingDoc.customerId as any).name
          : "عميل";
      const vehicleName =
        typeof bookingDoc.vehicleId === "object"
          ? `${(bookingDoc.vehicleId as any).brand} ${
              (bookingDoc.vehicleId as any).model
            }`
          : "سيارة";
      await notifyNewBooking(
        tenantId.toString(),
        bookingDoc.bookingNumber,
        customerName,
        vehicleName
      );
    } catch (notifyError) {
      console.error("Error sending notification:", notifyError);
      // Continue even if notification fails
    }

    revalidatePath("/rental/bookings");

    return {
      success: true,
      message: "تم إنشاء الحجز بنجاح",
      data: JSON.parse(JSON.stringify(bookingDoc)),
    };
  } catch (error) {
    console.error("Create booking error:", error);
    return {
      success: false,
      message: "فشل في إنشاء الحجز",
    };
  }
}

/**
 * Get all bookings with filters
 */
export async function getBookings(filters?: {
  status?: string;
  vehicleId?: string;
  customerId?: string;
  startDate?: Date;
  endDate?: Date;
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

    if (filters?.vehicleId) {
      query.vehicleId = new mongoose.Types.ObjectId(filters.vehicleId);
    }

    if (filters?.customerId) {
      query.customerId = new mongoose.Types.ObjectId(filters.customerId);
    }

    if (filters?.startDate || filters?.endDate) {
      query.$or = [];
      if (filters.startDate) {
        query.$or.push({
          startDate: { $gte: new Date(filters.startDate) },
        });
      }
      if (filters.endDate) {
        query.$or.push({
          endDate: { $lte: new Date(filters.endDate) },
        });
      }
    }

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate("vehicleId", "brand model plateNumber")
        .populate("customerId", "name phone")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(query),
    ]);

    return {
      success: true,
      data: bookings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get bookings error:", error);
    return {
      success: false,
      message: "فشل في جلب الحجوزات",
    };
  }
}

/**
 * Get single booking by ID
 */
export async function getBooking(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const booking = await Booking.findOne({
      _id: id,
      tenantId,
    })
      .populate("vehicleId")
      .populate("customerId")
      .populate("checkoutBy", "name")
      .populate("checkinBy", "name")
      .lean();

    if (!booking) {
      return {
        success: false,
        message: "الحجز غير موجود",
      };
    }

    return {
      success: true,
      data: booking,
    };
  } catch (error) {
    console.error("Get booking error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات الحجز",
    };
  }
}

/**
 * Check-out: Vehicle delivery to customer
 */
export async function checkoutBooking(
  bookingId: string,
  data: {
    startMileage: number;
    startFuel: number;
    notes?: string;
  }
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();
    const userId = await getUserId();

    const booking = await Booking.findOne({
      _id: bookingId,
      tenantId,
      status: "pending",
    });

    if (!booking) {
      return {
        success: false,
        message: "الحجز غير موجود أو تم تسليمه بالفعل",
      };
    }

    // Update booking
    booking.status = "active";
    booking.startMileage = data.startMileage;
    booking.startFuel = data.startFuel;
    booking.checkoutDate = new Date();
    booking.checkoutBy = new mongoose.Types.ObjectId(userId!);
    booking.checkoutNotes = data.notes;
    await booking.save();

    // Update vehicle status
    await Vehicle.findByIdAndUpdate(booking.vehicleId, {
      status: "rented",
      mileage: data.startMileage,
      fuelLevel: data.startFuel,
    });

    await createAuditLog({
      action: "checkout",
      entity: "Booking",
      entityId: booking._id,
      changes: data,
    });

    // Fetch the updated booking as a plain object with populated fields
    const bookingDoc = await Booking.findById(booking._id)
      .populate("vehicleId", "brand model plateNumber")
      .populate("customerId", "name phone")
      .populate("checkoutBy", "name")
      .lean();

    revalidatePath("/rental/bookings");

    return {
      success: true,
      message: "تم تسليم السيارة بنجاح",
      data: JSON.parse(JSON.stringify(bookingDoc)),
    };
  } catch (error) {
    console.error("Checkout booking error:", error);
    return {
      success: false,
      message: "فشل في تسليم السيارة",
    };
  }
}

/**
 * Check-in: Vehicle return from customer
 */
export async function checkinBooking(
  bookingId: string,
  data: {
    endMileage: number;
    endFuel: number;
    notes?: string;
    additionalCharges?: number;
    images?: string[];
    imageFiles?: File[]; // New images to upload
    endVideoFile?: File; // Video to upload
  }
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();
    const userId = await getUserId();

    const booking = await Booking.findOne({
      _id: bookingId,
      tenantId,
      status: "active",
    });

    if (!booking) {
      return {
        success: false,
        message: "الحجز غير موجود أو تم استلامه بالفعل",
      };
    }

    // Upload images to S3
    const uploadedImageUrls: string[] = [];
    if (data.imageFiles && data.imageFiles.length > 0) {
      for (const file of data.imageFiles) {
        try {
          // Validate file type
          const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
          ];
          if (!allowedTypes.includes(file.type)) {
            continue;
          }

          // Validate file size (5MB max)
          if (file.size > 5 * 1024 * 1024) {
            continue;
          }

          // Convert File to Buffer
          const arrayBuffer = await file.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);

          // Generate folder path
          const folder = `tenants/${tenantId}/bookings/${bookingId}/images`;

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
        }
      }
    }

    // Upload end video to S3
    let endVideoUrl = booking.endVideo || "";
    if (data.endVideoFile) {
      try {
        // Validate file type (video)
        const allowedVideoTypes = [
          "video/mp4",
          "video/quicktime",
          "video/x-msvideo",
          "video/webm",
        ];
        if (!allowedVideoTypes.includes(data.endVideoFile.type)) {
          return {
            success: false,
            message:
              "نوع الفيديو غير مدعوم. يرجى اختيار فيديو (MP4, MOV, AVI, WebM)",
          };
        }

        // Validate file size (50MB max for videos)
        if (data.endVideoFile.size > 50 * 1024 * 1024) {
          return {
            success: false,
            message: "حجم الفيديو كبير جداً. الحد الأقصى 50 ميجابايت",
          };
        }

        // Delete old video if exists
        if (booking.endVideo && !booking.endVideo.startsWith("data:")) {
          try {
            const urlObj = new URL(booking.endVideo);
            const key = urlObj.pathname.startsWith("/")
              ? urlObj.pathname.slice(1)
              : urlObj.pathname;
            if (key.includes(`tenants/${tenantId}/bookings/`)) {
              await deleteFileFromS3(key);
            }
          } catch (error) {
            console.error("Error deleting old video:", error);
          }
        }

        // Convert File to Buffer
        const arrayBuffer = await data.endVideoFile.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Generate folder path
        const folder = `tenants/${tenantId}/bookings/${bookingId}/videos`;

        // Upload to S3
        const result = await uploadFileToS3(
          buffer,
          data.endVideoFile.name,
          data.endVideoFile.type || "video/mp4",
          folder
        );

        endVideoUrl = result.publicUrl;
      } catch (error) {
        console.error("Error uploading video:", error);
        return {
          success: false,
          message: "فشل في رفع الفيديو",
        };
      }
    }

    // Calculate additional charges (extra mileage, fuel, etc.)
    const extraMileage = Math.max(
      0,
      data.endMileage - (booking.startMileage || 0)
    );
    const fuelDifference = Math.max(
      0,
      (booking.startFuel || 100) - data.endFuel
    );

    // Update booking
    booking.status = "completed";
    booking.endMileage = data.endMileage;
    booking.endFuel = data.endFuel;
    booking.checkinDate = new Date();
    booking.checkinBy = new mongoose.Types.ObjectId(userId!);
    booking.checkinNotes = data.notes;
    booking.endVideo = endVideoUrl;

    // Combine existing images with newly uploaded ones
    if (uploadedImageUrls.length > 0) {
      booking.images = [...(data.images || []), ...uploadedImageUrls];
    } else if (data.images !== undefined) {
      booking.images = data.images;
    }

    if (data.additionalCharges) {
      booking.totalAmount += data.additionalCharges;
    }

    await booking.save();

    // Update vehicle status
    await Vehicle.findByIdAndUpdate(booking.vehicleId, {
      status: "available",
      mileage: data.endMileage,
      fuelLevel: data.endFuel,
    });

    await createAuditLog({
      action: "checkin",
      entity: "Booking",
      entityId: booking._id,
      changes: data,
    });

    // Fetch the updated booking as a plain object with populated fields
    const bookingDoc = await Booking.findById(booking._id)
      .populate("vehicleId", "brand model plateNumber")
      .populate("customerId", "name phone")
      .populate("checkoutBy", "name")
      .populate("checkinBy", "name")
      .lean();

    revalidatePath("/rental/bookings");

    return {
      success: true,
      message: "تم استلام السيارة بنجاح",
      data: JSON.parse(JSON.stringify(bookingDoc)),
    };
  } catch (error) {
    console.error("Checkin booking error:", error);
    return {
      success: false,
      message: "فشل في استلام السيارة",
    };
  }
}

/**
 * Update booking
 */
export async function updateBooking(
  bookingId: string,
  data: Partial<BookingData>
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const booking = await Booking.findOne({
      _id: bookingId,
      tenantId,
      status: { $in: ["pending"] }, // Only allow updating pending bookings
    });

    if (!booking) {
      return {
        success: false,
        message: "الحجز غير موجود أو لا يمكن تعديله",
      };
    }

    const oldData = booking.toObject();
    const bookingIdStr = bookingId;

    // Upload new image files to S3
    const uploadedImageUrls: string[] = [];
    if (data.imageFiles && data.imageFiles.length > 0) {
      for (const file of data.imageFiles) {
        try {
          // Validate file type
          const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
          ];
          if (!allowedTypes.includes(file.type)) {
            continue;
          }

          // Validate file size (5MB max)
          if (file.size > 5 * 1024 * 1024) {
            continue;
          }

          // Convert File to Buffer
          const arrayBuffer = await file.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);

          // Generate folder path
          const folder = `tenants/${tenantId}/bookings/${bookingId}/images`;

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
        }
      }
    }

    // Handle image deletion - delete images from S3 that are no longer in the new array
    if (data.images !== undefined) {
      const oldImages = booking.images || [];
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
          try {
            const urlObj = new URL(imageUrl);
            const pathname = urlObj.pathname;
            const key = pathname.startsWith("/") ? pathname.slice(1) : pathname;
            if (
              key.includes(`tenants/${tenantId}/bookings/`) &&
              key.includes("/images/")
            ) {
              await deleteFileFromS3(key);
            }
          } catch (urlError) {
            // If URL parsing fails, try to extract key from path directly
            const keyMatch = imageUrl.match(
              /tenants\/[^/]+\/bookings\/[^/]+\/images\/[^/]+$/
            );
            if (keyMatch) {
              await deleteFileFromS3(keyMatch[0]);
            }
          }
        } catch (error) {
          console.error("Error deleting old image from S3:", error);
        }
      }
    }

    // Update fields
    if (data.vehicleId) {
      booking.vehicleId = new mongoose.Types.ObjectId(data.vehicleId);
    }
    if (data.customerId) {
      booking.customerId = new mongoose.Types.ObjectId(data.customerId);
    }
    if (data.pickupDate !== undefined) {
      booking.pickupDate = data.pickupDate
        ? new Date(data.pickupDate)
        : undefined;
    }
    if (data.startDate) {
      booking.startDate = new Date(data.startDate);
    }
    if (data.endDate) {
      booking.endDate = new Date(data.endDate);
    }

    // Recalculate status if dates changed
    if (data.startDate || data.endDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const startDate = booking.startDate;
      startDate.setHours(0, 0, 0, 0);

      const endDate = booking.endDate;
      endDate.setHours(0, 0, 0, 0);

      if (endDate < today) {
        booking.status = "completed";
      } else if (startDate <= today && endDate >= today) {
        booking.status = "active";
      } else {
        booking.status = "pending";
      }
    }

    if (data.totalAmount !== undefined) {
      booking.totalAmount = data.totalAmount;
    }
    if (data.deposit !== undefined) {
      booking.deposit = data.deposit;
    }
    if (data.notes) {
      booking.checkoutNotes = data.notes;
    }
    if (data.paymentMethod) {
      booking.paymentMethod = data.paymentMethod;
    }

    // Combine existing images with newly uploaded ones
    if (uploadedImageUrls.length > 0) {
      booking.images = [...(data.images || []), ...uploadedImageUrls];
    } else if (data.images !== undefined) {
      booking.images = data.images;
    }

    await booking.save();

    await createAuditLog({
      action: "update",
      entity: "Booking",
      entityId: booking._id,
      changes: { old: oldData, new: booking.toObject() },
    });

    // Fetch the updated booking as a plain object with populated fields
    const bookingDoc = await Booking.findById(booking._id)
      .populate("vehicleId", "brand model plateNumber")
      .populate("customerId", "name phone")
      .lean();

    revalidatePath("/rental/bookings");

    return {
      success: true,
      message: "تم تحديث الحجز بنجاح",
      data: JSON.parse(JSON.stringify(bookingDoc)),
    };
  } catch (error) {
    console.error("Update booking error:", error);
    return {
      success: false,
      message: "فشل في تحديث الحجز",
    };
  }
}

/**
 * Delete booking (soft delete - cancel it)
 */
export async function deleteBooking(bookingId: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const booking = await Booking.findOne({
      _id: bookingId,
      tenantId,
      status: { $in: ["pending", "cancelled"] }, // Only allow deleting pending or cancelled bookings
    });

    if (!booking) {
      return {
        success: false,
        message: "الحجز غير موجود أو لا يمكن حذفه",
      };
    }

    // If vehicle was rented, make it available again
    if (booking.status === "active") {
      await Vehicle.findByIdAndUpdate(booking.vehicleId, {
        status: "available",
      });
    }

    await createAuditLog({
      action: "delete",
      entity: "Booking",
      entityId: booking._id,
    });

    // Soft delete - mark as cancelled instead of actually deleting
    booking.status = "cancelled";
    await booking.save();

    revalidatePath("/rental/bookings");

    return {
      success: true,
      message: "تم حذف الحجز بنجاح",
    };
  } catch (error) {
    console.error("Delete booking error:", error);
    return {
      success: false,
      message: "فشل في حذف الحجز",
    };
  }
}

/**
 * Restore booking (change status from cancelled to pending)
 */
export async function restoreBooking(bookingId: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const booking = await Booking.findOne({
      _id: bookingId,
      tenantId,
      status: "cancelled",
    });

    if (!booking) {
      return {
        success: false,
        message: "الحجز غير موجود أو لا يمكن استعادته",
      };
    }

    // Check if vehicle is still available
    const vehicle = await Vehicle.findById(booking.vehicleId);
    if (!vehicle || vehicle.status !== "available") {
      return {
        success: false,
        message: "السيارة غير متاحة حالياً",
      };
    }

    // Restore booking - change status to pending
    booking.status = "pending";
    await booking.save();

    await createAuditLog({
      action: "restore",
      entity: "Booking",
      entityId: booking._id,
      changes: { status: "cancelled -> pending" },
    });

    // Fetch the updated booking as a plain object with populated fields
    const bookingDoc = await Booking.findById(booking._id)
      .populate("vehicleId", "brand model plateNumber")
      .populate("customerId", "name phone")
      .lean();

    revalidatePath("/rental/bookings");

    return {
      success: true,
      message: "تم استعادة الحجز بنجاح",
      data: JSON.parse(JSON.stringify(bookingDoc)),
    };
  } catch (error) {
    console.error("Restore booking error:", error);
    return {
      success: false,
      message: "فشل في استعادة الحجز",
    };
  }
}

/**
 * Cancel booking
 */
export async function cancelBooking(bookingId: string, reason?: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const booking = await Booking.findOne({
      _id: bookingId,
      tenantId,
      status: { $in: ["pending", "active"] },
    });

    if (!booking) {
      return {
        success: false,
        message: "الحجز غير موجود أو تم إلغاؤه بالفعل",
      };
    }

    const oldStatus = booking.status;
    booking.status = "cancelled";
    await booking.save();

    // If vehicle was rented, make it available again
    if (oldStatus === "active") {
      await Vehicle.findByIdAndUpdate(booking.vehicleId, {
        status: "available",
      });
    }

    await createAuditLog({
      action: "cancel",
      entity: "Booking",
      entityId: booking._id,
      changes: { reason },
    });

    revalidatePath("/rental/bookings");

    return {
      success: true,
      message: "تم إلغاء الحجز بنجاح",
    };
  } catch (error) {
    console.error("Cancel booking error:", error);
    return {
      success: false,
      message: "فشل في إلغاء الحجز",
    };
  }
}

/**
 * Get booking statistics
 */
export async function getBookingStats() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const [total, active, pending, completed, cancelled] = await Promise.all([
      Booking.countDocuments({ tenantId }),
      Booking.countDocuments({ tenantId, status: "active" }),
      Booking.countDocuments({ tenantId, status: "pending" }),
      Booking.countDocuments({ tenantId, status: "completed" }),
      Booking.countDocuments({ tenantId, status: "cancelled" }),
    ]);

    // Calculate revenue from completed bookings
    const revenueResult = await Booking.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          status: "completed",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalAmount" },
        },
      },
    ]);

    const revenue = revenueResult[0]?.total || 0;

    return {
      success: true,
      data: {
        total,
        active,
        pending,
        completed,
        cancelled,
        revenue,
      },
    };
  } catch (error) {
    console.error("Get booking stats error:", error);
    return {
      success: false,
      message: "فشل في جلب الإحصائيات",
    };
  }
}

/**
 * Get events for a specific date (bookings starting/ending on that date + maintenance)
 */
export async function getDayEvents(dateString: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    // Parse the date string
    const targetDate = new Date(dateString);
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Get bookings starting on this date
    const startingBookings = await Booking.find({
      tenantId,
      startDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: "cancelled" },
    })
      .populate("vehicleId", "brand model plateNumber")
      .populate("customerId", "name phone")
      .lean();

    // Get bookings ending on this date
    const endingBookings = await Booking.find({
      tenantId,
      endDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ["active", "completed"] },
    })
      .populate("vehicleId", "brand model plateNumber")
      .populate("customerId", "name phone")
      .lean();

    // Get maintenance scheduled for this date
    const Maintenance = (await import("@/models/Maintenance")).default;
    const maintenanceItems = await Maintenance.find({
      tenantId,
      scheduledDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ["scheduled", "in_progress"] },
    })
      .populate("vehicleId", "brand model plateNumber")
      .lean();

    // Format events
    const events: Array<{
      id: string;
      type: "checkout" | "checkin" | "maintenance";
      time: string;
      title: string;
      description: string;
      link?: string;
    }> = [];

    // Add checkout events (bookings starting)
    startingBookings.forEach((booking: any) => {
      const time = new Date(booking.startDate).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const vehicleName = booking.vehicleId
        ? `${booking.vehicleId.brand} ${booking.vehicleId.model}`
        : "سيارة";
      const customerName = booking.customerId?.name || "عميل";

      events.push({
        id: booking._id.toString(),
        type: "checkout",
        time,
        title: "تسليم سيارة",
        description: `${vehicleName} - ${customerName}`,
        link: `/rental/bookings`,
      });
    });

    // Add checkin events (bookings ending)
    endingBookings.forEach((booking: any) => {
      const time = new Date(booking.endDate).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const vehicleName = booking.vehicleId
        ? `${booking.vehicleId.brand} ${booking.vehicleId.model}`
        : "سيارة";
      const customerName = booking.customerId?.name || "عميل";

      events.push({
        id: booking._id.toString(),
        type: "checkin",
        time,
        title: "استلام سيارة",
        description: `${vehicleName} - ${customerName}`,
        link: `/rental/bookings`,
      });
    });

    // Add maintenance events
    maintenanceItems.forEach((maintenance: any) => {
      const time = maintenance.scheduledDate
        ? new Date(maintenance.scheduledDate).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })
        : "00:00";
      const vehicleName = maintenance.vehicleId
        ? `${maintenance.vehicleId.brand} ${maintenance.vehicleId.model}`
        : "سيارة";

      events.push({
        id: maintenance._id.toString(),
        type: "maintenance",
        time,
        title:
          maintenance.type === "oil_change"
            ? "تغيير زيت"
            : maintenance.type === "tire_rotation"
            ? "تدوير إطارات"
            : maintenance.type === "brake_service"
            ? "صيانة فرامل"
            : "صيانة دورية",
        description: vehicleName,
        link: `/rental/maintenance`,
      });
    });

    // Sort by time
    events.sort((a, b) => a.time.localeCompare(b.time));

    return {
      success: true,
      data: events,
    };
  } catch (error) {
    console.error("Get day events error:", error);
    return {
      success: false,
      message: "فشل في جلب أحداث اليوم",
      data: [],
    };
  }
}
