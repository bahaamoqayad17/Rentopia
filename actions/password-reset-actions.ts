"use server";

import { connectToDatabase } from "@/lib/mongo";
import PasswordReset from "@/models/PasswordReset";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

/**
 * Generate a random 6-digit code
 */
function generateResetCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Request password reset - creates a reset code
 */
export async function requestPasswordReset(email: string) {
  try {
    await connectToDatabase();

    if (!email) {
      return {
        success: false,
        message: "الرجاء إدخال البريد الإلكتروني",
      };
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Don't reveal if email exists or not for security
      return {
        success: true,
        message: "إذا كان البريد الإلكتروني موجوداً، سيتم إرسال رمز إعادة التعيين",
      };
    }

    // Delete any existing reset codes for this email
    await PasswordReset.deleteMany({ email: email.toLowerCase() });

    // Generate new reset code
    const code = generateResetCode();

    // Create reset record (expires in 15 minutes via schema)
    await PasswordReset.create({
      email: email.toLowerCase(),
      code,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
      used: false,
    });

    // TODO: Send email with reset code
    // await sendPasswordResetEmail(email, code);

    // For development, log the code (remove in production)
    console.log(`Password reset code for ${email}: ${code}`);

    return {
      success: true,
      message: "تم إرسال رمز إعادة تعيين كلمة المرور إلى بريدك الإلكتروني",
    };
  } catch (error) {
    console.error("Request password reset error:", error);
    return {
      success: false,
      message: "فشل في طلب إعادة تعيين كلمة المرور",
    };
  }
}

/**
 * Verify reset code
 */
export async function verifyResetCode(email: string, code: string) {
  try {
    await connectToDatabase();

    if (!email || !code) {
      return {
        success: false,
        message: "الرجاء إدخال البريد الإلكتروني والرمز",
      };
    }

    const resetRecord = await PasswordReset.findOne({
      email: email.toLowerCase(),
      code,
      used: false,
    });

    if (!resetRecord) {
      return {
        success: false,
        message: "الرمز غير صحيح أو منتهي الصلاحية",
      };
    }

    // Check if expired (MongoDB TTL might not have deleted it yet)
    if (resetRecord.expiresAt < new Date()) {
      await PasswordReset.deleteOne({ _id: resetRecord._id });
      return {
        success: false,
        message: "انتهت صلاحية الرمز",
      };
    }

    return {
      success: true,
      message: "الرمز صحيح",
    };
  } catch (error) {
    console.error("Verify reset code error:", error);
    return {
      success: false,
      message: "فشل في التحقق من الرمز",
    };
  }
}

/**
 * Reset password using code
 */
export async function resetPassword(
  email: string,
  code: string,
  newPassword: string
) {
  try {
    await connectToDatabase();

    if (!email || !code || !newPassword) {
      return {
        success: false,
        message: "الرجاء إدخال جميع الحقول المطلوبة",
      };
    }

    if (newPassword.length < 6) {
      return {
        success: false,
        message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
      };
    }

    // Find and verify reset record
    const resetRecord = await PasswordReset.findOne({
      email: email.toLowerCase(),
      code,
      used: false,
    });

    if (!resetRecord) {
      return {
        success: false,
        message: "الرمز غير صحيح أو منتهي الصلاحية",
      };
    }

    // Check if expired
    if (resetRecord.expiresAt < new Date()) {
      await PasswordReset.deleteOne({ _id: resetRecord._id });
      return {
        success: false,
        message: "انتهت صلاحية الرمز",
      };
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return {
        success: false,
        message: "المستخدم غير موجود",
      };
    }

    // Hash new password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update user password
    user.password = hashedPassword;
    await user.save();

    // Mark reset code as used
    resetRecord.used = true;
    await resetRecord.save();

    // Delete all reset codes for this email
    await PasswordReset.deleteMany({ email: email.toLowerCase() });

    return {
      success: true,
      message: "تم إعادة تعيين كلمة المرور بنجاح",
    };
  } catch (error) {
    console.error("Reset password error:", error);
    return {
      success: false,
      message: "فشل في إعادة تعيين كلمة المرور",
    };
  }
}

/**
 * Cancel password reset (delete reset codes)
 */
export async function cancelPasswordReset(email: string) {
  try {
    await connectToDatabase();

    if (!email) {
      return {
        success: false,
        message: "الرجاء إدخال البريد الإلكتروني",
      };
    }

    await PasswordReset.deleteMany({ email: email.toLowerCase() });

    return {
      success: true,
      message: "تم إلغاء طلب إعادة تعيين كلمة المرور",
    };
  } catch (error) {
    console.error("Cancel password reset error:", error);
    return {
      success: false,
      message: "فشل في إلغاء طلب إعادة التعيين",
    };
  }
}

/**
 * Check if reset code exists and is valid (for admin/debugging)
 */
export async function checkResetCode(email: string) {
  try {
    await connectToDatabase();

    const resetRecord = await PasswordReset.findOne({
      email: email.toLowerCase(),
      used: false,
    });

    if (!resetRecord) {
      return {
        success: false,
        message: "لا يوجد رمز إعادة تعيين نشط",
      };
    }

    // Check if expired
    if (resetRecord.expiresAt < new Date()) {
      return {
        success: false,
        message: "انتهت صلاحية الرمز",
      };
    }

    return {
      success: true,
      data: {
        expiresAt: resetRecord.expiresAt,
        remainingTime: Math.floor(
          (resetRecord.expiresAt.getTime() - Date.now()) / 1000
        ),
      },
    };
  } catch (error) {
    console.error("Check reset code error:", error);
    return {
      success: false,
      message: "فشل في التحقق من الرمز",
    };
  }
}

/**
 * Clean up expired reset codes (can be run as a cron job)
 */
export async function cleanupExpiredResetCodes() {
  try {
    await connectToDatabase();

    const result = await PasswordReset.deleteMany({
      expiresAt: { $lt: new Date() },
    });

    return {
      success: true,
      message: `تم حذف ${result.deletedCount} رمز منتهي الصلاحية`,
    };
  } catch (error) {
    console.error("Cleanup expired codes error:", error);
    return {
      success: false,
      message: "فشل في تنظيف الرموز المنتهية",
    };
  }
}

