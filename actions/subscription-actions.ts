"use server";

import { connectToDatabase } from "@/lib/mongo";
import { checkRole } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit";
import Plan from "@/models/Plan";
import Subscription from "@/models/Subscription";
import Tenant from "@/models/Tenant";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

interface PlanData {
  name: string;
  description?: string;
  price: number;
  billingCycle: "monthly" | "yearly";
  maxVehicles: number;
  maxUsers: number;
  features: string[];
}

/**
 * Create a subscription plan (Admin only)
 */
export async function createPlan(data: PlanData) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    if (!data.name || !data.price || !data.maxVehicles || !data.maxUsers) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    const plan = await Plan.create({
      ...data,
      features: data.features || [],
      isActive: true,
    });

    await createAuditLog({
      action: "create",
      entity: "Plan",
      entityId: plan._id,
      changes: data,
    });

    revalidatePath("/admin/plans");

    return {
      success: true,
      message: "تم إنشاء الخطة بنجاح",
      data: plan,
    };
  } catch (error) {
    console.error("Create plan error:", error);
    return {
      success: false,
      message: "فشل في إنشاء الخطة",
    };
  }
}

/**
 * Get all plans
 */
export async function getPlans(activeOnly: boolean = false) {
  try {
    await connectToDatabase();

    const query: any = {};
    if (activeOnly) {
      query.isActive = true;
    }

    const plans = await Plan.find(query).sort({ price: 1 }).lean();

    return {
      success: true,
      data: plans,
    };
  } catch (error) {
    console.error("Get plans error:", error);
    return {
      success: false,
      message: "فشل في جلب الخطط",
    };
  }
}

/**
 * Get single plan by ID
 */
export async function getPlan(id: string) {
  try {
    await connectToDatabase();

    const plan = await Plan.findById(id).lean();

    if (!plan) {
      return {
        success: false,
        message: "الخطة غير موجودة",
      };
    }

    return {
      success: true,
      data: plan,
    };
  } catch (error) {
    console.error("Get plan error:", error);
    return {
      success: false,
      message: "فشل في جلب الخطة",
    };
  }
}

/**
 * Update plan (Admin only)
 */
export async function updatePlan(id: string, data: Partial<PlanData>) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const plan = await Plan.findById(id);

    if (!plan) {
      return {
        success: false,
        message: "الخطة غير موجودة",
      };
    }

    const oldData = plan.toObject();
    Object.assign(plan, data);
    await plan.save();

    await createAuditLog({
      action: "update",
      entity: "Plan",
      entityId: plan._id,
      changes: { old: oldData, new: plan.toObject() },
    });

    // Fetch the updated plan as a plain object
    const planDoc = await Plan.findById(plan._id).lean();

    revalidatePath("/admin/plans");

    return {
      success: true,
      message: "تم تحديث الخطة بنجاح",
      data: JSON.parse(JSON.stringify(planDoc)),
    };
  } catch (error) {
    console.error("Update plan error:", error);
    return {
      success: false,
      message: "فشل في تحديث الخطة",
    };
  }
}

/**
 * Delete plan (Admin only)
 * Soft delete by setting isActive to false
 */
export async function deletePlan(id: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const plan = await Plan.findById(id);

    if (!plan) {
      return {
        success: false,
        message: "الخطة غير موجودة",
      };
    }

    // Check if any active subscriptions use this plan
    const activeSubscriptions = await Subscription.countDocuments({
      planId: id,
      status: "active",
    });

    if (activeSubscriptions > 0) {
      return {
        success: false,
        message: `لا يمكن حذف الخطة لأنها مستخدمة في ${activeSubscriptions} اشتراك نشط`,
      };
    }

    // Soft delete by setting isActive to false
    plan.isActive = false;
    await plan.save();

    await createAuditLog({
      action: "delete",
      entity: "Plan",
      entityId: plan._id,
      changes: { isActive: "true -> false" },
    });

    revalidatePath("/admin/plans");

    return {
      success: true,
      message: "تم حذف الخطة بنجاح",
    };
  } catch (error) {
    console.error("Delete plan error:", error);
    return {
      success: false,
      message: "فشل في حذف الخطة",
    };
  }
}

/**
 * Restore plan (Admin only)
 */
export async function restorePlan(id: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const plan = await Plan.findById(id);

    if (!plan) {
      return {
        success: false,
        message: "الخطة غير موجودة",
      };
    }

    plan.isActive = true;
    await plan.save();

    await createAuditLog({
      action: "restore",
      entity: "Plan",
      entityId: plan._id,
      changes: { isActive: "false -> true" },
    });

    const planDoc = await Plan.findById(plan._id).lean();

    revalidatePath("/admin/plans");

    return {
      success: true,
      message: "تم استعادة الخطة بنجاح",
      data: JSON.parse(JSON.stringify(planDoc)),
    };
  } catch (error) {
    console.error("Restore plan error:", error);
    return {
      success: false,
      message: "فشل في استعادة الخطة",
    };
  }
}

/**
 * Create or update subscription for tenant (Admin only)
 */
export async function createOrUpdateSubscription(
  tenantId: string,
  planId: string,
  data?: {
    startDate?: Date;
    endDate?: Date;
    amount?: number;
    paymentMethod?: string;
  }
) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const tenant = await Tenant.findById(tenantId);
    const plan = await Plan.findById(planId);

    if (!tenant || !plan) {
      return {
        success: false,
        message: "المكتب أو الخطة غير موجودة",
      };
    }

    const existingSubscription = await Subscription.findOne({ tenantId });

    const startDate = data?.startDate || new Date();
    const endDate = data?.endDate || (() => {
      const end = new Date(startDate);
      if (plan.billingCycle === "yearly") {
        end.setFullYear(end.getFullYear() + 1);
      } else {
        end.setMonth(end.getMonth() + 1);
      }
      return end;
    })();
    const nextBillingDate = new Date(endDate);
    nextBillingDate.setDate(nextBillingDate.getDate() + 1);

    if (existingSubscription) {
      // Update existing subscription
      existingSubscription.planId = plan._id;
      existingSubscription.startDate = startDate;
      existingSubscription.endDate = endDate;
      existingSubscription.nextBillingDate = nextBillingDate;
      existingSubscription.amount = data?.amount || plan.price;
      existingSubscription.status = "active";
      if (data?.paymentMethod) {
        existingSubscription.paymentMethod = data.paymentMethod;
      }
      await existingSubscription.save();
    } else {
      // Create new subscription
      await Subscription.create({
        tenantId: tenant._id,
        planId: plan._id,
        status: "active",
        startDate,
        endDate,
        nextBillingDate,
        amount: data?.amount || plan.price,
        paymentMethod: data?.paymentMethod,
        autoRenew: true,
      });
    }

    // Update tenant
    tenant.subscription_plan = plan._id;
    tenant.subscription_status = "active";
    tenant.subscription_start_date = startDate;
    tenant.subscription_end_date = endDate;
    tenant.max_vehicles = plan.maxVehicles;
    tenant.max_users = plan.maxUsers;
    await tenant.save();

    await createAuditLog({
      action: existingSubscription ? "update" : "create",
      entity: "Subscription",
      entityId: existingSubscription?._id || tenantId,
      changes: { planId, startDate, endDate },
    });

    revalidatePath("/admin/subscriptions");

    return {
      success: true,
      message: "تم تحديث الاشتراك بنجاح",
    };
  } catch (error) {
    console.error("Create/update subscription error:", error);
    return {
      success: false,
      message: "فشل في تحديث الاشتراك",
    };
  }
}

/**
 * Get all subscriptions (Admin only)
 */
export async function getSubscriptions(filters?: {
  status?: string;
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
    if (filters?.status) {
      query.status = filters.status;
    }

    const [subscriptions, total] = await Promise.all([
      Subscription.find(query)
        .populate("tenantId", "name email")
        .populate("planId", "name price")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Subscription.countDocuments(query),
    ]);

    return {
      success: true,
      data: subscriptions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    console.error("Get subscriptions error:", error);
    return {
      success: false,
      message: "فشل في جلب الاشتراكات",
    };
  }
}

/**
 * Cancel subscription (Admin only)
 */
export async function cancelSubscription(tenantId: string) {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const subscription = await Subscription.findOne({ tenantId });

    if (!subscription) {
      return {
        success: false,
        message: "الاشتراك غير موجود",
      };
    }

    subscription.status = "cancelled";
    subscription.autoRenew = false;
    await subscription.save();

    // Update tenant
    const tenant = await Tenant.findById(tenantId);
    if (tenant) {
      tenant.subscription_status = "cancelled";
      await tenant.save();
    }

    await createAuditLog({
      action: "cancel",
      entity: "Subscription",
      entityId: subscription._id,
    });

    revalidatePath("/admin/subscriptions");

    return {
      success: true,
      message: "تم إلغاء الاشتراك بنجاح",
    };
  } catch (error) {
    console.error("Cancel subscription error:", error);
    return {
      success: false,
      message: "فشل في إلغاء الاشتراك",
    };
  }
}

/**
 * Get subscription statistics (Admin only)
 */
export async function getSubscriptionStats() {
  try {
    await connectToDatabase();

    const isAdmin = await checkRole("admin");
    if (!isAdmin) {
      return {
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      };
    }

    const [total, active, suspended, cancelled, expired] = await Promise.all([
      Subscription.countDocuments({}),
      Subscription.countDocuments({ status: "active" }),
      Subscription.countDocuments({ status: "suspended" }),
      Subscription.countDocuments({ status: "cancelled" }),
      Subscription.countDocuments({ status: "expired" }),
    ]);

    // Calculate total revenue
    const revenueResult = await Subscription.aggregate([
      {
        $match: {
          status: "active",
        },
      },
      {
        $group: {
          _id: null,
          monthlyRevenue: { $sum: "$amount" },
        },
      },
    ]);

    return {
      success: true,
      data: {
        total,
        active,
        suspended,
        cancelled,
        expired,
        monthlyRevenue: revenueResult[0]?.monthlyRevenue || 0,
      },
    };
  } catch (error) {
    console.error("Get subscription stats error:", error);
    return {
      success: false,
      message: "فشل في جلب إحصائيات الاشتراكات",
    };
  }
}

