import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";
import { logSecurityActivity, SecurityAction } from "@/lib/security-logger";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const { action, details, riskScore } = await req.json();

    if (!session || !session.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Log the activity
    await logSecurityActivity(action as SecurityAction, {
      userId: (session.user as any).id,
      details: details,
      riskScore: riskScore,
      ipAddress: req.headers.get("x-forwarded-for") || undefined,
      userAgent: req.headers.get("user-agent") || undefined,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Security log error:", error);
    return new NextResponse(error.message, { status: 500 });
  }
}
