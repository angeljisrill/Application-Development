import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ moduleId: string }> }
) {
  const { moduleId } = await params;
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "TEACHER") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const { title, content, videoUrl } = await req.json();

    if (!title) {
      return new NextResponse("Title is required", { status: 400 });
    }

    const lastLesson = await prisma.lesson.findFirst({
      where: { moduleId },
      orderBy: {
        order: "desc",
      },
    });

    const newOrder = lastLesson ? lastLesson.order + 1 : 1;

    const lesson = await prisma.lesson.create({
      data: {
        title,
        content,
        videoUrl,
        moduleId,
        order: newOrder,
      },
    });

    return NextResponse.json(lesson);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}
