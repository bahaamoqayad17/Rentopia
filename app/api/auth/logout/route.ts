import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // Create response
    const response = NextResponse.json({
      status: true,
      message: "تم تسجيل الخروج بنجاح",
    });

    // Clear session cookie
    response.cookies.delete("session");

    return response;
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      {
        status: false,
        message: "فشل في تسجيل الخروج",
      },
      { status: 500 }
    );
  }
}

