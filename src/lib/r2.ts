import crypto from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const DEFAULT_R2_S3_URL =
  "https://d5fad41ab1438356a59a492905da57dc.r2.cloudflarestorage.com/auto-tori";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export interface R2Config {
  endpoint: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicUrl: string | null;
}

export function resolveR2Config(): R2Config {
  const rawEndpointOrUrl =
    process.env.R2_S3_URL ||
    process.env.R2_ENDPOINT ||
    process.env.R2_S3_ENDPOINT ||
    DEFAULT_R2_S3_URL;

  let endpoint = rawEndpointOrUrl.replace(/\/$/, "");
  let parsedBucketFromEndpoint = "";

  try {
    const parsed = new URL(rawEndpointOrUrl);
    endpoint = parsed.origin;
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments.length > 0) {
      parsedBucketFromEndpoint = segments[0];
    }
  } catch {
    // Keep trimmed string if not a standard URL
  }

  const bucket =
    process.env.R2_BUCKET ||
    process.env.R2_BUCKET_NAME ||
    parsedBucketFromEndpoint ||
    "auto-tori";

  const accessKeyId =
    process.env.R2_ACCESS_KEY_ID ||
    process.env.CLOUDFLARE_R2_ACCESS_KEY_ID ||
    "";
  const secretAccessKey =
    process.env.R2_SECRET_ACCESS_KEY ||
    process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ||
    "";
  const publicUrl =
    (process.env.R2_PUBLIC_URL || "").trim().replace(/\/$/, "") || null;

  return {
    endpoint,
    bucket,
    accessKeyId,
    secretAccessKey,
    publicUrl,
  };
}

export function isR2Configured(): boolean {
  const cfg = resolveR2Config();
  return Boolean(cfg.endpoint && cfg.bucket && cfg.accessKeyId && cfg.secretAccessKey);
}

let cachedClientKey = "";
let cachedClient: S3Client | null = null;

function getR2Client(cfg: R2Config): S3Client {
  const nextKey = `${cfg.endpoint}|${cfg.accessKeyId}|${cfg.secretAccessKey}`;
  if (cachedClient && cachedClientKey === nextKey) {
    return cachedClient;
  }
  cachedClient = new S3Client({
    region: "auto",
    endpoint: cfg.endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
  cachedClientKey = nextKey;
  return cachedClient;
}

export function getPublicUrlForR2Key(key: string): string {
  const cfg = resolveR2Config();
  if (cfg.publicUrl) {
    return `${cfg.publicUrl}/${key}`;
  }
  return `/api/uploads/${key}`;
}

export function extractR2KeyFromUrl(urlOrKey: string): string | null {
  const trimmed = urlOrKey.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("listings/")) return trimmed;

  const uploadsPrefix = "/api/uploads/";
  const idx = trimmed.indexOf(uploadsPrefix);
  if (idx !== -1) {
    const key = trimmed.slice(idx + uploadsPrefix.length);
    return key.startsWith("listings/") ? key : null;
  }

  const publicUrl = resolveR2Config().publicUrl;
  if (publicUrl && trimmed.startsWith(`${publicUrl}/`)) {
    const key = trimmed.slice(publicUrl.length + 1);
    return key.startsWith("listings/") ? key : null;
  }

  return null;
}

export async function uploadCarImageToR2(input: {
  userId: string;
  buffer: Buffer;
  contentType: string;
}): Promise<{ key: string; url: string }> {
  const cfg = resolveR2Config();
  if (!cfg.accessKeyId || !cfg.secretAccessKey) {
    throw new Error("Cloudflare R2 credentials are not configured");
  }

  const ext = MIME_TO_EXT[input.contentType.toLowerCase()] || "jpg";
  const safeUser = input.userId.replace(/[^a-zA-Z0-9_-]/g, "");
  const key = `listings/${safeUser}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const client = getR2Client(cfg);
  await client.send(
    new PutObjectCommand({
      Bucket: cfg.bucket,
      Key: key,
      Body: input.buffer,
      ContentType: input.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return {
    key,
    url: getPublicUrlForR2Key(key),
  };
}

export async function getCarImageFromR2(key: string): Promise<{
  stream: ReadableStream<Uint8Array>;
  contentType: string;
  etag?: string;
} | null> {
  const cleanKey = key.replace(/^\/+/, "");
  if (!cleanKey.startsWith("listings/") || cleanKey.includes("..")) {
    return null;
  }

  const cfg = resolveR2Config();
  if (!cfg.accessKeyId || !cfg.secretAccessKey) {
    return null;
  }

  try {
    const client = getR2Client(cfg);
    const out = await client.send(
      new GetObjectCommand({
        Bucket: cfg.bucket,
        Key: cleanKey,
      })
    );
    if (!out.Body) return null;

    return {
      stream: out.Body.transformToWebStream(),
      contentType: out.ContentType || "image/jpeg",
      etag: out.ETag,
    };
  } catch (err) {
    const code = (err as { name?: string })?.name;
    if (code === "NoSuchKey" || code === "NotFound") {
      return null;
    }
    throw err;
  }
}

export async function deleteCarImagesFromR2(urls: string[]): Promise<void> {
  if (!isR2Configured() || urls.length === 0) return;
  const cfg = resolveR2Config();
  const client = getR2Client(cfg);

  const keys = urls
    .map(extractR2KeyFromUrl)
    .filter((k): k is string => Boolean(k));

  await Promise.allSettled(
    keys.map((Key) =>
      client.send(
        new DeleteObjectCommand({
          Bucket: cfg.bucket,
          Key,
        })
      )
    )
  );
}
