import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, toSafeUser } from "@/lib/auth";
import { hashVerificationCode, hashVerificationToken } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawToken = typeof body.token === "string" ? body.token.trim() : "";
    const rawEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const rawCode = typeof body.code === "string" ? body.code.replace(/\s+/g, "").trim() : "";

    let verifiedUser = null;

    if (rawToken) {
      const record = await prisma.emailVerificationToken.findUnique({
        where: { tokenHash: hashVerificationToken(rawToken) },
        include: { user: true },
      });

      if (!record || record.expiresAt < new Date()) {
        return NextResponse.json(
          { error: "Verification link is invalid or has expired" },
          { status: 400 }
        );
      }

      verifiedUser = record.user;
    } else if (rawEmail && rawCode) {
      const user = await prisma.user.findUnique({
        where: { email: rawEmail },
      });

      if (!user) {
        return NextResponse.json(
          { error: "Verification code is invalid or has expired" },
          { status: 400 }
        );
      }

      if (user.emailVerified) {
        const response = NextResponse.json({
          verified: true,
          user: toSafeUser(user),
        });
        attachSessionCookie(response, user);
        return response;
      }

      const latestToken = await prisma.emailVerificationToken.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      });

      if (!latestToken || latestToken.expiresAt < new Date()) {
        return NextResponse.json(
          { error: "Verification code is invalid or has expired" },
          { status: 400 }
        );
      }

      const candidateHash = hashVerificationCode(user.id, rawCode);
      const a = Buffer.from(candidateHash, "hex");
      const b = Buffer.from(latestToken.codeHash, "hex");
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return NextResponse.json(
          { error: "Invalid verification code" },
          { status: 400 }
        );
      }

      verifiedUser = user;
    } else {
      return NextResponse.json(
        { error: "Verification token or email & code are required" },
        { status: 400 }
      );
    }

    const [updatedUser] = await prisma.$transaction([
      prisma.user.update({
        where: { id: verifiedUser.id },
        data: {
          emailVerified: true,
          emailVerifiedAt: verifiedUser.emailVerifiedAt ?? new Date(),
        },
      }),
      prisma.emailVerificationToken.deleteMany({
        where: { userId: verifiedUser.id },
      }),
    ]);

    const response = NextResponse.json({
      verified: true,
      user: toSafeUser(updatedUser),
    });
    attachSessionCookie(response, updatedUser);
    return response;
  } catch (error) {
    console.error("POST /api/auth/verify-email error:", error);
    return NextResponse.json(
      { error: "Email verification failed" },
      { status: 500 }
    );
  }
}
