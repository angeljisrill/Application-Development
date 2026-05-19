import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

// Max file size: 200 MB
const MAX_SIZE = 200 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "TEACHER") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return new NextResponse("No file provided", { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return new NextResponse("File too large (max 200 MB)", { status: 413 });
    }

    // Allowed file types: videos, PDFs, Word docs, and images
    const allowedTypes = [
      // Videos
      "video/mp4", "video/webm", "video/ogg", "video/quicktime", "video/x-matroska",
      // PDF
      "application/pdf",
      // Docs
      "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      // Images
      "image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"
    ];

    if (!allowedTypes.includes(file.type)) {
      return new NextResponse(
        "Invalid file type. Only videos, PDFs, Word documents, and images are allowed.",
        { status: 415 }
      );
    }

    // Determine subfolder based on MIME type
    let subfolder = "others";
    if (file.type.startsWith("video/")) {
      subfolder = "videos";
    } else if (file.type.startsWith("image/")) {
      subfolder = "images";
    } else if (
      file.type === "application/pdf" ||
      file.type === "application/msword" ||
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      subfolder = "documents";
    }

    const uploadDir = join(process.cwd(), "public", "uploads", subfolder);

    // Create directory if it doesn't exist
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize filename and add timestamp
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const fileName = `${Date.now()}_${safeName}`;
    const filePath = join(uploadDir, fileName);

    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/${subfolder}/${fileName}`;

    return NextResponse.json({ url: publicUrl, name: file.name, size: file.size });
  } catch (error: any) {
    console.error("[UPLOAD_ERROR]", error);
    return new NextResponse(error.message, { status: 500 });
  }
}

