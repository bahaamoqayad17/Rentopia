import { NextRequest, NextResponse } from "next/server";
import User from "@/models/User";

import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongo";
import jwt from "jsonwebtoken";

export async function POST(request: NextRequest) {
  // Check if the user exists
  // Find user by email
  const { email, password, rememberMe } = await request.json();
  await connectToDatabase();

  const user = (await User.findOne({ email }).lean()) as any;

  if (!user) {
    return NextResponse.json({
      status: false,
      error: "invalidEmailOrPassword",
    });
  }

  // Compare password
  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    return NextResponse.json({
      status: false,
      error: "invalidEmailOrPassword",
    });
  }

  if (!user.isActive) {
    return NextResponse.json({
      status: false,
      error: "userInactive",
    });
  }

  // Create a shorter session token with minimal data
  const sessionData = {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    tenantId: user.tenantId?.toString(),
  };

  let session;
  if (rememberMe) {
    session = jwt.sign(sessionData, process.env.NEXTAUTH_SECRET as string, {
      expiresIn: "30d",
    });
  } else {
    session = jwt.sign(sessionData, process.env.NEXTAUTH_SECRET as string, {
      expiresIn: "1d",
    });
  }

  // Return user object without password
  const response = NextResponse.json({
    status: true,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      tenantId: user.tenantId,
    },
  });

  // Set cookie
  response.cookies.set("session", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: rememberMe ? 2592000 : 86400, // 30 days or 1 day
    path: "/",
    sameSite: "lax",
  });

  return response;
}
