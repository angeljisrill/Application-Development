import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const enrollments = await prisma.enrollment.findMany({
      where: {
        userId: (session.user as any).id,
      },
      include: {
        course: {
          include: {
            instructor: {
              select: {
                name: true,
              }
            },
            _count: {
              select: { modules: true }
            }
          }
        }
      },
      orderBy: {
        enrolledAt: "desc",
      },
    });

    return NextResponse.json(enrollments);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}
