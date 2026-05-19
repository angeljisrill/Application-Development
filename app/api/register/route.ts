import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { logSecurityActivity, SecurityAction } from "@/lib/security-logger";

export async function POST(req: Request) {
  try {
    const ipAddress = req.headers.get("x-forwarded-for") || "unknown";

    // Rate Limiting: Check how many accounts were created from this IP in the last hour
    const recentRegistrations = await prisma.securityLog.count({
      where: {
        action: SecurityAction.ACCOUNT_CHANGE,
        ipAddress: ipAddress,
        timestamp: {
          gte: new Date(Date.now() - 60 * 60 * 1000), // Last 1 hour
        },
      },
    });

    if (recentRegistrations >= 3 && process.env.NODE_ENV === "production") {
       await logSecurityActivity(SecurityAction.UNAUTHORIZED_ACCESS, {
         ipAddress,
         details: "Rate limit exceeded for account registration (Bot protection).",
         riskScore: 0.9,
       });
       return new NextResponse("Too many registration attempts. Please try again later.", { status: 429 });
    }

    const { name, email, password, role } = await req.json();

    if (!email || !password) {
      return new NextResponse("Missing email or password", { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const exists = await prisma.user.findFirst({
      where: { 
        email: {
          equals: normalizedEmail,
          mode: "insensitive"
        }
      },
    });

    if (exists) {
      return new NextResponse("User already exists", { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name?.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: role || "STUDENT",
      },
    });

    // Log the registration with IP address for future rate limiting checks
    await logSecurityActivity(SecurityAction.ACCOUNT_CHANGE, {
      userId: user.id,
      ipAddress,
      details: `New account registered as ${user.role}`,
    });

    return NextResponse.json({
      id: user.id,
      email: user.email,
      role: user.role,
    });
  } catch (error: any) {
    console.error("Registration error:", error);
    return new NextResponse(error.message, { status: 500 });
  }
}
