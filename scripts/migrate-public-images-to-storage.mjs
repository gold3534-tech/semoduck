import { createClient } from "@supabase/supabase-js";
import { readdir, readFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";

async function loadLocalEnv() {
  try {
    const text = await readFile(join(process.cwd(), ".env.local"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*([^#=]+)=(.*)$/);
      if (match && !process.env[match[1].trim()]) {
        process.env[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, "");
      }
    }
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
}

await loadLocalEnv();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL과 SUPABASE_SERVICE_ROLE_KEY가 필요합니다.");
}

const publicDir = join(process.cwd(), "public");
const bucket = process.env.MEDIA_MIGRATION_BUCKET || "app-assets";
const mimeTypes = new Map([
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
]);
const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
const schemaCheck = await supabase.from("media_assets").select("id").limit(1);
if (schemaCheck.error) {
  throw new Error("먼저 supabase/external-links-and-media-assets.sql을 적용해야 합니다.");
}
const bucketCheck = await supabase.storage.getBucket(bucket);
if (bucketCheck.error) {
  const created = await supabase.storage.createBucket(bucket, {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: [...mimeTypes.values()],
  });
  if (created.error) throw created.error;
} else if (!bucketCheck.data.public) {
  const updated = await supabase.storage.updateBucket(bucket, { public: true });
  if (updated.error) throw updated.error;
}
const files = (await readdir(publicDir, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && mimeTypes.has(extname(entry.name).toLowerCase()))
  .map((entry) => entry.name);

for (const fileName of files) {
  const extension = extname(fileName).toLowerCase();
  const content = await readFile(join(publicDir, fileName));
  const objectPath = `public/${fileName}`;
  const upload = await supabase.storage.from(bucket).upload(objectPath, content, {
    contentType: mimeTypes.get(extension),
    upsert: true,
    cacheControl: "31536000",
  });
  if (upload.error) throw upload.error;

  const publicUrl = supabase.storage.from(bucket).getPublicUrl(objectPath).data.publicUrl;
  const asset = await supabase.from("media_assets").upsert(
    {
      owner_id: null,
      bucket,
      object_path: objectPath,
      public_url: publicUrl,
      original_name: basename(fileName),
      mime_type: mimeTypes.get(extension),
      byte_size: content.byteLength,
    },
    { onConflict: "bucket,object_path" },
  );
  if (asset.error) throw asset.error;
  process.stdout.write(`migrated ${fileName}\n`);
}

process.stdout.write(`completed: ${files.length} images\n`);
