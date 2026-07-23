import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";

async function loadLocalEnv() {
  const text = await readFile(".env.local", "utf8");
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([^#=]+)=(.*)$/);
    if (match && !process.env[match[1].trim()]) {
      process.env[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, "");
    }
  }
}

await loadLocalEnv();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) throw new Error("Supabase 연결 환경변수가 필요합니다.");

const apply = process.argv.includes("--apply");
const olderThanHours = Math.max(1, Number(process.env.ORPHAN_MEDIA_RETENTION_HOURS || 24));
const cutoff = new Date(Date.now() - olderThanHours * 60 * 60 * 1000).toISOString();
const supabase = createClient(url, serviceRoleKey, { auth: { persistSession: false } });
const result = await supabase
  .from("media_assets")
  .select("id,bucket,object_path,byte_size,created_at")
  .is("linked_type", null)
  .is("deleted_at", null)
  .lt("created_at", cutoff)
  .limit(500);
if (result.error) throw result.error;

const assets = result.data ?? [];
const bytes = assets.reduce((sum, asset) => sum + Number(asset.byte_size || 0), 0);
process.stdout.write(`${apply ? "apply" : "dry-run"}: ${assets.length} files, ${bytes} bytes\n`);
if (!apply || !assets.length) process.exit(0);

for (const asset of assets) {
  const removed = await supabase.storage.from(asset.bucket).remove([asset.object_path]);
  if (removed.error) throw removed.error;
  const marked = await supabase.from("media_assets").update({ deleted_at: new Date().toISOString() }).eq("id", asset.id);
  if (marked.error) throw marked.error;
  process.stdout.write(`removed ${asset.bucket}/${asset.object_path}\n`);
}
