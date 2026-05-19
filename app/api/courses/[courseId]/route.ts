import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { courseId } = await params;
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          include: { lessons: true },
          orderBy: { order: "asc" },
        },
        quizzes: true,
      },
    });

    if (!course) {
      return new NextResponse("Course not found", { status: 404 });
    }

    return NextResponse.json(course);
  } catch (error: any) {
    console.error("[COURSE_GET]", error);
    return new NextResponse(error.message, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { courseId } = await params;
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "TEACHER") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const values = await req.json();

    const course = await prisma.course.update({
      where: {
        id: courseId,
        instructorId: (session.user as any).id,
      },
      data: { ...values },
    });

    return NextResponse.json(course);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { courseId } = await params;
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "TEACHER") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const course = await prisma.course.delete({
      where: {
        id: courseId,
        instructorId: (session.user as any).id,
      },
    });

    return NextResponse.json(course);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}
