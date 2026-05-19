import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      include: {
        instructor: {
          select: {
            name: true,
            image: true,
          }
        },
        _count: {
          select: { enrollments: true, modules: true }
        }
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(courses);
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}
