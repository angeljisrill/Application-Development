import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "TEACHER") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { title, courseId } = await req.json();

    if (!title || !courseId) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const courseOwner = await prisma.course.findUnique({
      where: {
        id: courseId,
        instructorId: (session.user as any).id,
      }
    });

    if (!courseOwner) {
      return new NextResponse("Unauthorized or Course not found", { status: 401 });
    }

    const lastModule = await prisma.module.findFirst({
      where: { courseId },
      orderBy: { order: 'desc' }
    });

    const newOrder = lastModule ? lastModule.order + 1 : 1;

    const module = await prisma.module.create({
      data: {
        title,
        courseId,
        order: newOrder
      },
    });

    return NextResponse.json(module);
  } catch (error) {
    console.error("[MODULES_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
