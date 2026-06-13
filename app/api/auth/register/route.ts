// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { connectToDatabase } from "@/lib/mongo";
import User from "@/models/User";
import Tenant from "@/models/Tenant";

export async function POST(request: NextRequest) {
  try {
    const data = await request.formData();

    const name = data.get("name") as string;
    const email = data.get("email") as string;
    const mobile_number = data.get("mobile_number") as string;
    const id_number = data.get("id_number") as string;
    const tax_number = data.get("tax_number") as string;
    const bank_iban = data.get("bank_iban") as string;
    const bank_name = data.get("bank_name") as string;
    const commercial_number = data.get("commercial_number") as string;
    const password = data.get("password") as string;
    const documents = data.getAll("documents") as File[];
    const role = data.get("role") as string;

    // Basic validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { status: false, error: "All required fields must be filled" },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { status: false, error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ email }, { mobile_number }],
    });

    if (existingUser) {
      return NextResponse.json(
        {
          status: false,
          error: "alreadyTaken",
          field: email || mobile_number || id_number || commercial_number,
        },
        { status: 409 }
      );
    }

    // Hash password
    const pwSalt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, pwSalt);

    // TODO: Implement file upload to S3
    // For now, store document names
    const documentUrls: string[] = [];

    // Create tenant first if commercial_number is provided
    let tenantId = null;
    if (commercial_number) {
      const existingTenant = await Tenant.findOne({ commercial_number });
      if (existingTenant) {
        tenantId = existingTenant._id;
      } else {
        const newTenant = await Tenant.create({
          name: name,
          email: email,
          commercial_number: commercial_number,
          subscription_status: "trial",
          subscription_start_date: new Date(),
        });
        tenantId = newTenant._id;
      }
    }

    // Create user
    const newUser = await User.create({
      name,
      email,
      mobile_number: mobile_number || undefined,
      password: hashedPassword,
      isActive: true,
      role: role || "owner",
      tenantId: tenantId,
    });

    if (!newUser) {
      return NextResponse.json(
        { status: false, error: "Failed to create user" },
        { status: 500 }
      );
    }

    // Get user for response
    const populatedUser = (await User.findById(newUser._id).lean()) as any;

    // Create session
    const sessionData = {
      id: populatedUser!._id.toString(),
      email: populatedUser!.email,
      role: populatedUser!.role,
      tenantId: populatedUser!.tenantId?.toString(),
    };

    const session = jwt.sign(
      sessionData,
      process.env.NEXTAUTH_SECRET as string,
      {
        expiresIn: "30d",
      }
    );

    const response = NextResponse.json({
      status: true,
      message: "تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.",
      user: {
        id: populatedUser!._id,
        email: populatedUser!.email,
        name: populatedUser!.name,
        role: populatedUser!.role,
        isActive: populatedUser!.isActive,
        tenantId: populatedUser!.tenantId,
      },
    });

    // Set cookie
    response.cookies.set("session", session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 2592000, // 30 days
      path: "/",
      sameSite: "lax",
    });

    return response;
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      {
        status: false,
        error: "An error occurred during registration. Please try again.",
      },
      { status: 500 }
    );
  }
}
