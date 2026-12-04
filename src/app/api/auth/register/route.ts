import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { hasLocale, type Locale } from "@/lib/i18n/config";
import { issueAndSendVerificationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");
    const name = String(body.name || "").trim();
    const phone = body.phone ? String(body.phone).trim() : null;
    const city = body.city ? String(body.city).trim() : null;
    const region = body.region ? String(body.region).trim() : null;

    const requestedRole = String(body.role || "NORMAL_SELLER").toUpperCase();
    if (requestedRole === "ADMIN") {
      return NextResponse.json(
        { error: "Admin accounts cannot be self-registered" },
        { status: 403 }
      );
    }
    const role =
      requestedRole === "COMPANY" ? UserRole.COMPANY : UserRole.NORMAL_SELLER;

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Email, password, and name are required" },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    if (
      body.confirmPassword !== undefined &&
      String(body.confirmPassword) !== password
    ) {
      return NextResponse.json(
        { error: "Passwords do not match" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      if (!existing.emailVerified) {
        return NextResponse.json(
          {
            error:
              "An account with this email is pending verification. Enter your verification code or resend the email.",
            code: "EMAIL_NOT_VERIFIED",
            email: existing.email,
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const companyName = body.companyName ? String(body.companyName).trim() : null;
    const businessId = body.businessId ? String(body.businessId).trim() : null;
    const companyAddress = body.companyAddress
      ? String(body.companyAddress).trim()
      : null;
    const companyHours = body.companyHours
      ? String(body.companyHours).trim()
      : null;
    const rawWebsite = body.companyWebsite
      ? String(body.companyWebsite).trim()
      : "";
    const companyWebsite = rawWebsite
      ? /^https?:\/\//i.test(rawWebsite)
        ? rawWebsite
        : `https://${rawWebsite}`
      : null;

    if (role === UserRole.COMPANY) {
      if (!companyName || !businessId) {
        return NextResponse.json(
          { error: "Company name and Business ID (Y-tunnus) are required" },
          { status: 400 }
        );
      }
      if (!/^\d{7}-\d$/.test(businessId)) {
        return NextResponse.json(
          { error: "Business ID (Y-tunnus) must be formatted like 1234567-8" },
          { status: 400 }
        );
      }
    }

    let dealerId: string | null = null;
    if (role === UserRole.COMPANY && companyName && businessId) {
      const existingDealer = await prisma.dealer.findUnique({
        where: { yId: businessId },
      });
      if (existingDealer) {
        dealerId = existingDealer.id;
      } else {
        const slugId = `${companyName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;
        const createdDealer = await prisma.dealer.create({
          data: {
            id: slugId,
            name: companyName,
            city: city || "Helsinki",
            region: region || "Uusimaa",
            yId: businessId,
            rating: 5.0,
            reviewCount: 0,
            verified: false,
            phone: phone || "+358 40 000 0000",
            email,
            address: companyAddress || `${city || "Helsinki"}, Finland`,
            hours: companyHours || "Ma–Pe 09–18",
            specialtyFi: "Varmistettu kumppaniautoliike",
            specialtySv: "Verifierad partnerbilhandlare",
            specialtyEn: "Verified partner dealership",
          },
        });
        dealerId = createdDealer.id;
      }
    }

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: hashPassword(password),
        name,
        phone,
        role,
        city,
        region,
        companyName,
        businessId,
        companyAddress,
        companyHours,
        companyWebsite,
        dealerId,
        verified: false,
        emailVerified: false,
      },
    });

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

    return NextResponse.json(
      {
        requiresEmailVerification: true,
        email: user.email,
        emailSent: delivery.delivered,
        deliveryMode: delivery.mode,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    return NextResponse.json(
      { error: "Registration failed" },
      { status: 500 }
    );
  }
}
