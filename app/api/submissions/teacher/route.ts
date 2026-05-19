import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

// GET — teacher sees all submissions for their own courses
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const submissions = await prisma.submission.findMany({
      where: {
        quiz: {
          course: { instructorId: (session.user as any).id },
        },
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        quiz: {
          include: { course: { select: { id: true, title: true } } },
        },
      },
      orderBy: { submittedAt: "desc" },
    });

    return NextResponse.json(submissions);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}
