import { NextRequest, NextResponse } from "next/server";
import { getCarImageFromR2 } from "@/lib/r2";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ key: string[] }> }
) {
  try {
    const { key } = await params;
    const joinedKey = (key || []).join("/");
    const object = await getCarImageFromR2(joinedKey);

    if (!object) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    return new NextResponse(object.stream, {
      status: 200,
      headers: {
        "Content-Type": object.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        ...(object.etag ? { ETag: object.etag } : {}),
      },
    });
  } catch (error) {
    console.error("GET /api/uploads/[...key] error:", error);
    return NextResponse.json(
      { error: "Failed to load image" },
      { status: 500 }
    );
  }
}
