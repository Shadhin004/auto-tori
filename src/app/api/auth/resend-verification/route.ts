import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { issueAndSendVerificationEmail } from "@/lib/email";

const RESEND_COOLDOWN_MS = 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Valid email address is required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ sent: true, emailSent: true });
    }

    if (user.emailVerified) {
      return NextResponse.json({ alreadyVerified: true });
    }

    const latest = await prisma.emailVerificationToken.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    if (latest) {
      const elapsed = Date.now() - latest.createdAt.getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        const retryAfterSeconds = Math.ceil(
          (RESEND_COOLDOWN_MS - elapsed) / 1000
        );
        return NextResponse.json(
          {
            error: `Please wait ${retryAfterSeconds}s before requesting another email`,
            retryAfterSeconds,
          },
          { status: 429 }
        );
      }
    }

    const rawLocale = String(body.locale || "fi");
    const locale: Locale = hasLocale(rawLocale) ? rawLocale : "fi";
    const nextPath =
      typeof body.nextPath === "string" &&
      body.nextPath.startsWith(`/${locale}/`) &&
      !body.nextPath.startsWith("//")
        ? body.nextPath
        : undefined;

    const delivery = await issueAndSendVerificationEmail({
      userId: user.id,
      email: user.email,
      name: user.name,
      locale,
      originUrl: request.nextUrl.origin,
      nextPath,
    });

    return NextResponse.json({
      sent: true,
      emailSent: delivery.delivered,
      deliveryMode: delivery.mode,
    });
  } catch (error) {
    console.error("POST /api/auth/resend-verification error:", error);
    return NextResponse.json(
      { error: "Failed to resend verification email" },
      { status: 500 }
    );
  }
}
