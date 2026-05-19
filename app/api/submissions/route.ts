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
    const { quizId, score, riskScore, tabSwitches, inactivitySeconds } = await req.json();

    if (!quizId) {
      return new NextResponse("Quiz ID is required", { status: 400 });
    }

    const submission = await prisma.submission.create({
      data: {
        userId: (session.user as any).id,
        quizId,
        score,
        riskScore: riskScore || 0,
        tabSwitches: tabSwitches || 0,
        inactivitySeconds: inactivitySeconds || 0,
      },
    });

    return NextResponse.json(submission);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const submissions = await prisma.submission.findMany({
      where: {
        userId: (session.user as any).id,
      },
      include: {
        quiz: {
          include: {
            course: true
          }
        }
      },
      orderBy: {
        submittedAt: "desc",
      },
    });

    return NextResponse.json(submissions);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}
 