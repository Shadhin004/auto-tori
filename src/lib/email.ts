import crypto from "node:crypto";
import { Resend } from "resend";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/i18n/config";

const TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

export function hashVerificationToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function hashVerificationCode(userId: string, code: string): string {
  return crypto
    .createHash("sha256")
    .update(`${userId}:${code.trim()}`)
    .digest("hex");
}

export function isEmailProviderConfigured(): boolean {
  const hasResend = Boolean((process.env.RESEND_API_KEY || "").trim());
  const hasSmtp = Boolean(
    (process.env.SMTP_HOST || "").trim() &&
      (process.env.SMTP_USER || "").trim() &&
      (process.env.SMTP_PASS || "").trim()
  );
  return hasResend || hasSmtp;
}

export function resolveBaseUrl(originFallback?: string): string {
  const explicit =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");

  if (explicit) return explicit.replace(/\/$/, "");
  if (originFallback) return originFallback.replace(/\/$/, "");
  return "http://localhost:3000";
}

function buildVerificationEmailCopy(params: {
  locale: Locale;
  name: string;
  code: string;
  verifyUrl: string;
}) {
  const { locale, name, code, verifyUrl } = params;

  if (locale === "fi") {
    return {
      subject: `Vahvista Autotori-sähköpostisi (${code})`,
      heading: `Tervetuloa Autotoriin, ${name}`,
      intro:
        "Vahvista sähköpostiosoitteesi aktivoidaksesi tilisi syöttämällä alla olevan 6-numeroisen koodin tai klikkaamalla vahvistuslinkkiä.",
      codeLabel: "Vahvistuskoodi",
      cta: "Vahvista sähköposti",
      expiry: "Koodi ja linkki ovat voimassa 30 minuuttia.",
      fallback: `Jos painike ei toimi, kopioi tämä osoite selaimeen: ${verifyUrl}`,
    };
  }

  if (locale === "sv") {
    return {
      subject: `Verifiera din e-post på Autotori (${code})`,
      heading: `Välkommen till Autotori, ${name}`,
      intro:
        "Verifiera din e-postadress för att aktivera ditt konto genom att ange den 6-siffriga koden nedan eller klicka på knappen.",
      codeLabel: "Verifieringskod",
      cta: "Verifiera e-postadress",
      expiry: "Koden och länken gäller i 30 minuter.",
      fallback: `Om knappen inte fungerar, kopiera denna länk till din webbläsare: ${verifyUrl}`,
    };
  }

  return {
    subject: `Verify your Autotori email (${code})`,
    heading: `Welcome to Autotori, ${name}`,
    intro:
      "Confirm your email address to activate your account by entering the 6-digit code below or clicking the verification button.",
    codeLabel: "Verification code",
    cta: "Verify email address",
    expiry: "This code and link expire in 30 minutes.",
    fallback: `If the button does not work, copy this URL into your browser: ${verifyUrl}`,
  };
}

function renderEmailHtml(copy: ReturnType<typeof buildVerificationEmailCopy>, code: string, verifyUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f4f7fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0b1220;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #d8e1ec;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="background:#070b12;padding:20px 28px;color:#ffffff;font-size:20px;font-weight:800;letter-spacing:-0.02em;">
        Auto<span style="color:#0066e6;">tori</span>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <h1 style="margin:0 0 12px;font-size:20px;font-weight:800;color:#0b1220;">${copy.heading}</h1>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#526175;">${copy.intro}</p>
        <div style="margin:0 0 22px;padding:16px;border-radius:12px;background:#f4f7fb;border:1px solid #d8e1ec;text-align:center;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#526175;margin-bottom:6px;">${copy.codeLabel}</div>
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:30px;font-weight:800;letter-spacing:0.25em;color:#070b12;">${code}</div>
        </div>
        <div style="text-align:center;margin-bottom:22px;">
          <a href="${verifyUrl}" style="display:inline-block;padding:12px 24px;border-radius:10px;background:#0066e6;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">${copy.cta}</a>
        </div>
        <p style="margin:0 0 10px;font-size:12px;color:#526175;">${copy.expiry}</p>
        <p style="margin:0;font-size:11px;color:#64748b;word-break:break-all;">${copy.fallback}</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendEmailViaConfiguredProvider(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ delivered: boolean; mode: "resend" | "smtp" | "dev-console" | "unconfigured"; error?: string }> {
  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  const fromAddress =
    (process.env.EMAIL_FROM || "").trim() || "Autotori <onboarding@resend.dev>";

  if (resendKey) {
    const resend = new Resend(resendKey);
    const { error } = await resend.emails.send({
      from: fromAddress,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });

    if (error) {
      console.error("Resend email delivery failed:", error);
      return {
        delivered: false,
        mode: "resend",
        error: error.message || "Resend delivery failed",
      };
    }

    return { delivered: true, mode: "resend" };
  }

  const smtpHost = (process.env.SMTP_HOST || "").trim();
  const smtpUser = (process.env.SMTP_USER || "").trim();
  const smtpPass = (process.env.SMTP_PASS || "").trim();

  if (smtpHost && smtpUser && smtpPass) {
    const port = Number(process.env.SMTP_PORT || 587);
    const secure =
      process.env.SMTP_SECURE === "true" || port === 465;
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port,
      secure,
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: (process.env.EMAIL_FROM || "").trim() || smtpUser,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });

    return { delivered: true, mode: "smtp" };
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(
      `[DEV EMAIL PREVIEW] To: ${input.to} | Subject: ${input.subject}\n${input.text}`
    );
    return { delivered: false, mode: "dev-console" };
  }

  console.warn(
    "Verification email skipped: neither RESEND_API_KEY nor SMTP_HOST/SMTP_USER/SMTP_PASS is configured."
  );
  return { delivered: false, mode: "unconfigured" };
}

export async function issueAndSendVerificationEmail(params: {
  userId: string;
  email: string;
  name: string;
  locale: Locale;
  originUrl?: string;
  nextPath?: string;
}) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const code = String(crypto.randomInt(100000, 1000000));

  await prisma.emailVerificationToken.deleteMany({
    where: { userId: params.userId },
  });

  await prisma.emailVerificationToken.create({
    data: {
      userId: params.userId,
      tokenHash: hashVerificationToken(rawToken),
      codeHash: hashVerificationCode(params.userId, code),
      expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
    },
  });

  const baseUrl = resolveBaseUrl(params.originUrl);
  const query = new URLSearchParams({
    token: rawToken,
    email: params.email,
    ...(params.nextPath ? { next: params.nextPath } : {}),
  });
  const verifyUrl = `${baseUrl}/${params.locale}/verify-email?${query.toString()}`;

  const copy = buildVerificationEmailCopy({
    locale: params.locale,
    name: params.name,
    code,
    verifyUrl,
  });

  const html = renderEmailHtml(copy, code, verifyUrl);
  const text = `${copy.heading}\n\n${copy.intro}\n\n${copy.codeLabel}: ${code}\n${copy.cta}: ${verifyUrl}\n\n${copy.expiry}`;

  const delivery = await sendEmailViaConfiguredProvider({
    to: params.email,
    subject: copy.subject,
    html,
    text,
  });

  return {
    ...delivery,
    expiresInMinutes: 30,
  };
}
