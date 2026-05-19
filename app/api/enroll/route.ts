import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const { courseId } = await req.json();

    if (!courseId) {
      return new NextResponse("Course ID is required", { status: 400 });
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        userId: (session.user as any).id,
        courseId: courseId,
      },
    });

    return NextResponse.json(enrollment);
  } catch (error: any) {
    if (error.code === "P2002") {
      return new NextResponse("Already enrolled", { status: 400 });
    }
    return new NextResponse(error.message, { status: 500 });
  }
}
