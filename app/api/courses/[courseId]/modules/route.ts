import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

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
    const { title } = await req.json();

    if (!title) {
      return new NextResponse("Title is required", { status: 400 });
    }

    const lastModule = await prisma.module.findFirst({
      where: { courseId },
      orderBy: {
        order: "desc",
      },
    });

    const newOrder = lastModule ? lastModule.order + 1 : 1;

    const module = await prisma.module.create({
      data: {
        title,
        courseId,
        order: newOrder,
      },
    });

    return NextResponse.json(module);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}
