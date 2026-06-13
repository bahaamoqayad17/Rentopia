"use server";

import { connectToDatabase } from "@/lib/mongo";
import { checkRole } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Contact from "@/models/Contact";
import { revalidatePath } from "next/cache";

interface ContactData {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

/**
 * Create a new contact message (public - no auth required)
 */
export async function createContact(data: ContactData) {
  try {
    await connectToDatabase();

    if (!data.email || !data.message) {
      return {
        success: false,
        message: "الرجاء إدخال البريد الإلكتروني والرسالة",
      };
    }

    const contact = await Contact.create(data);

    return {
      success: true,
      message: "تم إرسال رسالتك بنجاح",
      data: JSON.parse(JSON.stringify(contact)),
    };
  } catch (error) {
    console.error("Create contact error:", error);
    return {
      success: false,
      message: "فشل في إرسال الرسالة",
    };
  }
}

/**
 * Get all contact messages (Admin only)
 */
export async function getContacts(filters?: {
  search?: string;
  page?: number;
  limit?: number;
}) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 50;
    const skip = (page - 1) * limit;

    const query: any = {};

    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: "i" } },
        { email: { $regex: filters.search, $options: "i" } },
        { subject: { $regex: filters.search, $options: "i" } },
      ];
    }

    const [contacts, total] = await Promise.all([
      Contact.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Contact.countDocuments(query),
    ]);

    return {
      success: true,
      data: contacts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get contacts error:", error);
    return {
      success: false,
      message: "فشل في جلب الرسائل",
    };
  }
}

/**
 * Get single contact message by ID (Admin only)
 */
export async function getContact(id: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const contact = await Contact.findById(id).lean();

    if (!contact) {
      return {
        success: false,
        message: "الرسالة غير موجودة",
      };
    }

    return {
      success: true,
      data: contact,
    };
  } catch (error) {
    console.error("Get contact error:", error);
    return {
      success: false,
      message: "فشل في جلب الرسالة",
    };
  }
}

/**
 * Update contact message (Admin only)
 */
export async function updateContact(id: string, data: Partial<ContactData>) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const contact = await Contact.findById(id);

    if (!contact) {
      return {
        success: false,
        message: "الرسالة غير موجودة",
      };
    }

    const oldData = contact.toObject();
    Object.assign(contact, data);
    await contact.save();

    await createAuditLog({
      action: "update",
      entity: "Contact",
      entityId: contact._id,
      changes: { old: oldData, new: contact.toObject() },
    });

    const contactDoc = await Contact.findById(contact._id).lean();

    revalidatePath("/admin/contacts");

    return {
      success: true,
      message: "تم تحديث الرسالة بنجاح",
      data: JSON.parse(JSON.stringify(contactDoc)),
    };
  } catch (error) {
    console.error("Update contact error:", error);
    return {
      success: false,
      message: "فشل في تحديث الرسالة",
    };
  }
}

/**
 * Delete contact message (Admin only)
 */
export async function deleteContact(id: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const contact = await Contact.findById(id);

    if (!contact) {
      return {
        success: false,
        message: "الرسالة غير موجودة",
      };
    }

    await Contact.deleteOne({ _id: id });

    await createAuditLog({
      action: "delete",
      entity: "Contact",
      entityId: contact._id,
      changes: { deleted: contact.toObject() },
    });

    revalidatePath("/admin/contacts");

    return {
      success: true,
      message: "تم حذف الرسالة بنجاح",
    };
  } catch (error) {
    console.error("Delete contact error:", error);
    return {
      success: false,
      message: "فشل في حذف الرسالة",
    };
  }
}

/**
 * Get contact statistics (Admin only)
 */
export async function getContactStats() {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));

    const [total, thisMonth, thisWeek] = await Promise.all([
      Contact.countDocuments({}),
      Contact.countDocuments({
        createdAt: { $gte: startOfMonth },
      }),
      Contact.countDocuments({
        createdAt: { $gte: startOfWeek },
      }),
    ]);

    return {
      success: true,
      data: {
        total,
        thisMonth,
        thisWeek,
      },
    };
  } catch (error) {
    console.error("Get contact stats error:", error);
    return {
      success: false,
      message: "فشل في جلب إحصائيات الرسائل",
    };
  }
}
