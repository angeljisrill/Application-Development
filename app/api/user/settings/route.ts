import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const { name, email, image, currentPassword, newPassword } = await req.json();
    const userId = (session.user as any).id;

    // Fetch user to verify password if changing it
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    const updateData: any = {};

    if (name) updateData.name = name;
    if (email) {
      // Check if email is already taken
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });
      if (existingUser && existingUser.id !== userId) {
        return new NextResponse("Email already in use", { status: 400 });
      }
      updateData.email = email;
    }
    if (image) updateData.image = image;

    if (newPassword) {
      if (!currentPassword) {
        return new NextResponse("Current password is required to set a new one", { status: 400 });
      }

      const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordCorrect) {
        return new NextResponse("Incorrect current password", { status: 400 });
      }

      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    return NextResponse.json({
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      image: updatedUser.image,
      role: updatedUser.role,
    });
  } catch (error: any) {
    return new NextResponse(error.message, { status: 500 });
  }
}
