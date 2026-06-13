"use server";

import { connectToDatabase } from "@/lib/mongo";
import { requireTenant, getUserId } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Invoice from "@/models/Invoice";
import Booking from "@/models/Booking";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

interface InvoiceData {
  bookingId?: string;
  customerId: string;
  issueDate?: Date;
  dueDate: Date;
  subtotal: number;
  tax?: number;
  total: number;
  notes?: string;
}

/**
 * Generate unique invoice number
 */
async function generateInvoiceNumber(tenantId: mongoose.Types.ObjectId): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `INV${year}`;
  
  const lastInvoice = await Invoice.findOne({
    tenantId,
    invoiceNumber: { $regex: `^${prefix}` },
  })
    .sort({ invoiceNumber: -1 })
    .lean();

  let sequence = 1;
  if (lastInvoice && typeof lastInvoice === 'object' && 'invoiceNumber' in lastInvoice) {
    const lastSequence = parseInt((lastInvoice.invoiceNumber as string).slice(-4));
    sequence = lastSequence + 1;
  }

  return `${prefix}${sequence.toString().padStart(4, "0")}`;
}

/**
 * Create invoice from booking
 */
export async function createInvoiceFromBooking(bookingId: string, taxRate: number = 0.15) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const booking = await Booking.findOne({
      _id: bookingId,
      tenantId,
      status: "completed",
    }).populate("customerId");

    if (!booking) {
      return {
        success: false,
        message: "الحجز غير موجود أو غير مكتمل",
      };
    }

    // Check if invoice already exists
    const existingInvoice = await Invoice.findOne({
      tenantId,
      bookingId: booking._id,
    });

    if (existingInvoice) {
      return {
        success: false,
        message: "تم إنشاء فاتورة لهذا الحجز بالفعل",
      };
    }

    const subtotal = booking.totalAmount;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    const invoiceNumber = await generateInvoiceNumber(tenantId);
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30); // 30 days from issue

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
      status: "draft",
    });

    // Link invoice to booking
    booking.invoiceId = invoice._id;
    await booking.save();

    await createAuditLog({
      action: "create",
      entity: "Invoice",
      entityId: invoice._id,
      changes: { bookingId, amount: total },
    });

    // Fetch the created invoice as a plain object with populated fields
    const invoiceDoc = await Invoice.findById(invoice._id)
      .populate("customerId", "name phone")
      .populate("bookingId", "bookingNumber")
      .lean();

    revalidatePath("/rental/invoices");

    return {
      success: true,
      message: "تم إنشاء الفاتورة بنجاح",
      data: JSON.parse(JSON.stringify(invoiceDoc)),
    };
  } catch (error) {
    console.error("Create invoice error:", error);
    return {
      success: false,
      message: "فشل في إنشاء الفاتورة",
    };
  }
}

/**
 * Create manual invoice
 */
export async function createInvoice(data: InvoiceData) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    if (!data.customerId || !data.total || !data.dueDate) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    const invoiceNumber = await generateInvoiceNumber(tenantId);
    const subtotal = data.subtotal || data.total;
    const tax = data.tax || 0;

    const invoice = await Invoice.create({
      ...data,
      tenantId,
      invoiceNumber,
      customerId: new mongoose.Types.ObjectId(data.customerId),
      bookingId: data.bookingId
        ? new mongoose.Types.ObjectId(data.bookingId)
        : undefined,
      issueDate: data.issueDate || new Date(),
      subtotal,
      total: data.total,
      status: "draft",
    });

    await createAuditLog({
      action: "create",
      entity: "Invoice",
      entityId: invoice._id,
      changes: data,
    });

    // Fetch the created invoice as a plain object with populated fields
    const invoiceDoc = await Invoice.findById(invoice._id)
      .populate("customerId", "name phone")
      .populate("bookingId", "bookingNumber")
      .lean();

    revalidatePath("/rental/invoices");

    return {
      success: true,
      message: "تم إنشاء الفاتورة بنجاح",
      data: JSON.parse(JSON.stringify(invoiceDoc)),
    };
  } catch (error) {
    console.error("Create invoice error:", error);
    return {
      success: false,
      message: "فشل في إنشاء الفاتورة",
    };
  }
}

/**
 * Get all invoices with filters
 */
export async function getInvoices(filters?: {
  status?: string;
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

    if (filters?.customerId) {
      query.customerId = new mongoose.Types.ObjectId(filters.customerId);
    }

    if (filters?.startDate || filters?.endDate) {
      query.issueDate = {};
      if (filters.startDate) {
        query.issueDate.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        query.issueDate.$lte = new Date(filters.endDate);
      }
    }

    const [invoices, total] = await Promise.all([
      Invoice.find(query)
        .populate("customerId", "name phone")
        .populate("bookingId", "bookingNumber")
        .sort({ issueDate: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Invoice.countDocuments(query),
    ]);

    return {
      success: true,
      data: invoices,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get invoices error:", error);
    return {
      success: false,
      message: "فشل في جلب الفواتير",
    };
  }
}

/**
 * Get single invoice by ID
 */
export async function getInvoice(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const invoice = await Invoice.findOne({
      _id: id,
      tenantId,
    })
      .populate("customerId")
      .populate("bookingId")
      .lean();

    if (!invoice) {
      return {
        success: false,
        message: "الفاتورة غير موجودة",
      };
    }

    return {
      success: true,
      data: invoice,
    };
  } catch (error) {
    console.error("Get invoice error:", error);
    return {
      success: false,
      message: "فشل في جلب بيانات الفاتورة",
    };
  }
}

/**
 * Update invoice
 */
export async function updateInvoice(id: string, data: Partial<InvoiceData>) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const invoice = await Invoice.findOne({ _id: id, tenantId });

    if (!invoice) {
      return {
        success: false,
        message: "الفاتورة غير موجودة",
      };
    }

    // Can't update paid invoices
    if (invoice.status === "paid") {
      return {
        success: false,
        message: "لا يمكن تعديل فاتورة مدفوعة",
      };
    }

    const oldData = invoice.toObject();
    Object.assign(invoice, data);
    if (data.customerId) {
      invoice.customerId = new mongoose.Types.ObjectId(data.customerId);
    }
    await invoice.save();

    await createAuditLog({
      action: "update",
      entity: "Invoice",
      entityId: invoice._id,
      changes: { old: oldData, new: invoice.toObject() },
    });

    // Fetch the updated invoice as a plain object with populated fields
    const invoiceDoc = await Invoice.findById(invoice._id)
      .populate("customerId", "name phone")
      .populate("bookingId", "bookingNumber")
      .lean();

    revalidatePath("/rental/invoices");

    return {
      success: true,
      message: "تم تحديث الفاتورة بنجاح",
      data: JSON.parse(JSON.stringify(invoiceDoc)),
    };
  } catch (error) {
    console.error("Update invoice error:", error);
    return {
      success: false,
      message: "فشل في تحديث الفاتورة",
    };
  }
}

/**
 * Issue invoice (change from draft to issued)
 */
export async function issueInvoice(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const invoice = await Invoice.findOne({ _id: id, tenantId });

    if (!invoice) {
      return {
        success: false,
        message: "الفاتورة غير موجودة",
      };
    }

    if (invoice.status !== "draft") {
      return {
        success: false,
        message: "يمكن إصدار المسودات فقط",
      };
    }

    invoice.status = "sent";
    await invoice.save();

    await createAuditLog({
      action: "issue",
      entity: "Invoice",
      entityId: invoice._id,
    });

    // Fetch the updated invoice as a plain object with populated fields
    const invoiceDoc = await Invoice.findById(invoice._id)
      .populate("customerId", "name phone")
      .populate("bookingId", "bookingNumber")
      .lean();

    revalidatePath("/rental/invoices");

    return {
      success: true,
      message: "تم إصدار الفاتورة بنجاح",
      data: JSON.parse(JSON.stringify(invoiceDoc)),
    };
  } catch (error) {
    console.error("Issue invoice error:", error);
    return {
      success: false,
      message: "فشل في إصدار الفاتورة",
    };
  }
}

/**
 * Mark invoice as sent
 */
export async function sendInvoice(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const invoice = await Invoice.findOne({ _id: id, tenantId });

    if (!invoice) {
      return {
        success: false,
        message: "الفاتورة غير موجودة",
      };
    }

    invoice.status = "sent";
    await invoice.save();

    await createAuditLog({
      action: "send",
      entity: "Invoice",
      entityId: invoice._id,
    });

    // Fetch the updated invoice as a plain object with populated fields
    const invoiceDoc = await Invoice.findById(invoice._id)
      .populate("customerId", "name phone")
      .populate("bookingId", "bookingNumber")
      .lean();

    revalidatePath("/rental/invoices");

    return {
      success: true,
      message: "تم إرسال الفاتورة بنجاح",
      data: JSON.parse(JSON.stringify(invoiceDoc)),
    };
  } catch (error) {
    console.error("Send invoice error:", error);
    return {
      success: false,
      message: "فشل في إرسال الفاتورة",
    };
  }
}

/**
 * Mark invoice as paid
 */
export async function markInvoicePaid(
  id: string,
  paymentMethod: "cash" | "card" | "bank_transfer"
) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const invoice = await Invoice.findOne({ _id: id, tenantId });

    if (!invoice) {
      return {
        success: false,
        message: "الفاتورة غير موجودة",
      };
    }

    if (invoice.status === "paid") {
      return {
        success: false,
        message: "الفاتورة مدفوعة بالفعل",
      };
    }

    invoice.status = "paid";
    invoice.paymentMethod = paymentMethod;
    invoice.paidDate = new Date();
    await invoice.save();

    await createAuditLog({
      action: "mark_paid",
      entity: "Invoice",
      entityId: invoice._id,
      changes: { paymentMethod },
    });

    // Fetch the updated invoice as a plain object with populated fields
    const invoiceDoc = await Invoice.findById(invoice._id)
      .populate("customerId", "name phone")
      .populate("bookingId", "bookingNumber")
      .lean();

    // Send notification for paid invoice
    try {
      const { notifyInvoicePaid } = await import("@/actions/notification-actions");
      await notifyInvoicePaid(
        tenantId.toString(),
        invoice.invoiceNumber,
        invoice.total
      );
    } catch (notifyError) {
      console.error("Error sending notification:", notifyError);
    }

    revalidatePath("/rental/invoices");

    return {
      success: true,
      message: "تم تحديث حالة الفاتورة بنجاح",
      data: JSON.parse(JSON.stringify(invoiceDoc)),
    };
  } catch (error) {
    console.error("Mark invoice paid error:", error);
    return {
      success: false,
      message: "فشل في تحديث حالة الفاتورة",
    };
  }
}

/**
 * Get overdue invoices
 */
export async function getOverdueInvoices() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const now = new Date();
    const invoices = await Invoice.find({
      tenantId,
      status: { $in: ["sent", "draft"] },
      dueDate: { $lt: now },
    })
      .populate("customerId", "name phone")
      .sort({ dueDate: 1 })
      .lean();

    // Update status to overdue
    await Invoice.updateMany(
      {
        tenantId,
        status: { $in: ["sent", "draft"] },
        dueDate: { $lt: now },
      },
      { $set: { status: "overdue" } }
    );

    return {
      success: true,
      data: invoices,
    };
  } catch (error) {
    console.error("Get overdue invoices error:", error);
    return {
      success: false,
      message: "فشل في جلب الفواتير المتأخرة",
    };
  }
}

/**
 * Delete invoice (soft delete - mark as cancelled)
 */
export async function deleteInvoice(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const invoice = await Invoice.findOne({
      _id: id,
      tenantId,
      status: { $in: ["draft", "sent"] }, // Only allow deleting draft or sent invoices
    });

    if (!invoice) {
      return {
        success: false,
        message: "الفاتورة غير موجودة أو لا يمكن حذفها",
      };
    }

    // Can't delete paid invoices
    if (invoice.status === "paid") {
      return {
        success: false,
        message: "لا يمكن حذف فاتورة مدفوعة",
      };
    }

    await createAuditLog({
      action: "delete",
      entity: "Invoice",
      entityId: invoice._id,
    });

    // Soft delete - mark as cancelled instead of actually deleting
    invoice.status = "cancelled";
    await invoice.save();

    revalidatePath("/rental/invoices");

    return {
      success: true,
      message: "تم حذف الفاتورة بنجاح",
    };
  } catch (error) {
    console.error("Delete invoice error:", error);
    return {
      success: false,
      message: "فشل في حذف الفاتورة",
    };
  }
}

/**
 * Restore invoice (change status from cancelled to draft)
 */
export async function restoreInvoice(id: string) {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const invoice = await Invoice.findOne({
      _id: id,
      tenantId,
      status: "cancelled",
    });

    if (!invoice) {
      return {
        success: false,
        message: "الفاتورة غير موجودة أو لا يمكن استعادتها",
      };
    }

    // Restore invoice - change status to draft
    invoice.status = "draft";
    await invoice.save();

    await createAuditLog({
      action: "restore",
      entity: "Invoice",
      entityId: invoice._id,
      changes: { status: "cancelled -> draft" },
    });

    // Fetch the updated invoice as a plain object with populated fields
    const invoiceDoc = await Invoice.findById(invoice._id)
      .populate("bookingId", "bookingNumber")
      .populate("customerId", "name phone")
      .lean();

    revalidatePath("/rental/invoices");

    return {
      success: true,
      message: "تم استعادة الفاتورة بنجاح",
      data: JSON.parse(JSON.stringify(invoiceDoc)),
    };
  } catch (error) {
    console.error("Restore invoice error:", error);
    return {
      success: false,
      message: "فشل في استعادة الفاتورة",
    };
  }
}

/**
 * Get invoice statistics
 */
export async function getInvoiceStats() {
  try {
    await connectToDatabase();
    const tenantId = await requireTenant();

    const [total, draft, sent, paid, overdue, cancelled] = await Promise.all([
      Invoice.countDocuments({ tenantId }),
      Invoice.countDocuments({ tenantId, status: "draft" }),
      Invoice.countDocuments({ tenantId, status: "sent" }),
      Invoice.countDocuments({ tenantId, status: "paid" }),
      Invoice.countDocuments({ tenantId, status: "overdue" }),
      Invoice.countDocuments({ tenantId, status: "cancelled" }),
    ]);

    // Calculate total revenue from paid invoices
    const revenueResult = await Invoice.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          status: "paid",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$total" },
        },
      },
    ]);

    const totalRevenue = revenueResult[0]?.total || 0;

    // Calculate pending amount
    const pendingResult = await Invoice.aggregate([
      {
        $match: {
          tenantId: new mongoose.Types.ObjectId(tenantId.toString()),
          status: { $in: ["sent", "overdue"] },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$total" },
        },
      },
    ]);

    const pendingAmount = pendingResult[0]?.total || 0;

    return {
      success: true,
      data: {
        total,
        draft,
        sent,
        paid,
        overdue,
        cancelled,
        totalRevenue,
        pendingAmount,
      },
    };
  } catch (error) {
    console.error("Get invoice stats error:", error);
    return {
      success: false,
      message: "فشل في جلب الإحصائيات",
    };
  }
}

