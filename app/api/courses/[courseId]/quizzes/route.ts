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
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  try {
    const quizzes = await prisma.quiz.findMany({
      where: { courseId },
      include: {
        questions: {
          include: { options: true },
        },
        _count: { select: { submissions: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(quizzes);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  const { courseId } = await params;
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "TEACHER") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const { title, duration, questions } = await req.json();

    if (!title) return new NextResponse("Title is required", { status: 400 });

    // Verify the teacher owns this course
    const course = await prisma.course.findUnique({
      where: { id: courseId, instructorId: (session.user as any).id },
    });
    if (!course) return new NextResponse("Course not found", { status: 404 });

    const quiz = await prisma.quiz.create({
      data: {
        title,
        duration: duration ? parseInt(duration) : null,
        courseId,
        questions: {
          create: (questions || []).map((q: any) => ({
            text: q.text,
            type: q.type || "MULTIPLE_CHOICE",
            options: {
              create: (q.options || []).map((o: any) => ({
                text: o.text,
                isCorrect: o.isCorrect || false,
              })),
            },
          })),
        },
      },
      include: {
        questions: { include: { options: true } },
      },
    });

    return NextResponse.json(quiz);
  } catch (error: any) {
    console.error("[QUIZ_CREATE]", error);
    return new NextResponse(error.message, { status: 500 });
  }
}
