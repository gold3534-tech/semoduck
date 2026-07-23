import { createHash, randomBytes } from "node:crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

function normalizeExternalUrl(value: string) {
  const url = new URL(value);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("지원하지 않는 외부 링크 형식입니다.");
  }
  url.hash = "";
  return url.toString();
}

export async function getOrCreateExternalLink(value: string) {
  const originalUrl = normalizeExternalUrl(value);
  const urlHash = createHash("sha256").update(originalUrl).digest("hex");
  const admin = createAdminSupabaseClient();
  const existing = await admin.from("external_links").select("id,short_code").eq("url_hash", urlHash).maybeSingle();

  if (existing.error) throw existing.error;
  if (existing.data) return existing.data;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const shortCode = randomBytes(9).toString("base64url");
    const created = await admin
      .from("external_links")
      .insert({ short_code: shortCode, original_url: originalUrl, url_hash: urlHash })
      .select("id,short_code")
      .single();

    if (!created.error) return created.data;
    if (created.error.code === "23505") {
      const raced = await admin.from("external_links").select("id,short_code").eq("url_hash", urlHash).maybeSingle();
      if (raced.data) return raced.data;
      continue;
    }
    throw created.error;
  }

  throw new Error("짧은 링크 ID를 생성하지 못했습니다.");
}

export async function getOrCreateExternalLinkHrefs(values: string[]) {
  const normalizedByValue = new Map(
    values.filter((value) => /^https?:\/\//i.test(value)).map((value) => [value, normalizeExternalUrl(value)]),
  );
  const uniqueUrls = [...new Set(normalizedByValue.values())];
  if (!uniqueUrls.length) return new Map<string, string>();

  const rows = uniqueUrls.map((originalUrl) => {
    const urlHash = createHash("sha256").update(originalUrl).digest("hex");
    return { original_url: originalUrl, url_hash: urlHash, short_code: urlHash.slice(0, 16) };
  });
  const admin = createAdminSupabaseClient();
  const result = await admin.from("external_links").upsert(rows, { onConflict: "url_hash", ignoreDuplicates: false }).select("original_url,short_code");
  if (result.error) throw result.error;

  const hrefByNormalizedUrl = new Map((result.data ?? []).map((row) => [row.original_url, `/go/${encodeURIComponent(row.short_code)}`]));
  return new Map(
    [...normalizedByValue].flatMap(([value, normalized]) => {
      const href = hrefByNormalizedUrl.get(normalized);
      return href ? [[value, href] as const] : [];
    }),
  );
}

export function shortExternalHref(shortCode?: string | null, fallbackUrl?: string | null) {
  return shortCode ? `/go/${encodeURIComponent(shortCode)}` : fallbackUrl || "#";
}
