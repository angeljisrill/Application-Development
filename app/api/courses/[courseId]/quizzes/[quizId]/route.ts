import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string; quizId: string }> }
) {
  const { courseId, quizId } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  try {
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId, courseId },
      include: {
        questions: {
          include: { options: true },
        },
      },
    });
    if (!quiz) return new NextResponse("Quiz not found", { status: 404 });
    return NextResponse.json(quiz);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}
