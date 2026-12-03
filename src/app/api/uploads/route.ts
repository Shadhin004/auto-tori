import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  deleteCarImagesFromR2,
  extractR2KeyFromUrl,
  isR2Configured,
  uploadCarImageToR2,
} from "@/lib/r2";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_FILES_PER_REQUEST = 8;

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to upload photos" },
      { status: 401 }
    );
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      {
        error:
          "Cloudflare R2 credentials (R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY) are not configured on the server.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const rawEntries = [
      ...formData.getAll("files"),
      ...formData.getAll("file"),
    ].filter((item): item is File => item instanceof File && item.size > 0);

    if (rawEntries.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one image file" },
        { status: 400 }
      );
    }

    if (rawEntries.length > MAX_FILES_PER_REQUEST) {
      return NextResponse.json(
        { error: `Maximum ${MAX_FILES_PER_REQUEST} images allowed` },
        { status: 400 }
      );
    }

    const uploaded: Array<{ key: string; url: string }> = [];

    for (const file of rawEntries) {
      const mime = (file.type || "image/jpeg").toLowerCase();
      if (!ALLOWED_MIME_TYPES.has(mime)) {
        return NextResponse.json(
          { error: `Unsupported image type: ${mime}` },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "Each image must be 8 MB or smaller" },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const result = await uploadCarImageToR2({
        userId: user.id,
        buffer: Buffer.from(arrayBuffer),
        contentType: mime,
      });
      uploaded.push(result);
    }

    return NextResponse.json(
      {
        urls: uploaded.map((u) => u.url),
        items: uploaded,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/uploads error:", error);
    return NextResponse.json(
      { error: "Failed to upload image to storage" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const targetUrl = String(body.url || "");
    const key = extractR2KeyFromUrl(targetUrl);
    if (!key) {
      return NextResponse.json({ deleted: false });
    }

    const ownedPrefix = `listings/${user.id.replace(/[^a-zA-Z0-9_-]/g, "")}/`;
    if (user.role !== "ADMIN" && !key.startsWith(ownedPrefix)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await deleteCarImagesFromR2([key]);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/uploads error:", error);
    return NextResponse.json(
      { error: "Failed to remove image" },
      { status: 400 }
    );
  }
}
