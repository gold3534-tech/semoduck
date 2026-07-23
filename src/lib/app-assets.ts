const storageAssetBase = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/app-assets/public`
  : "";

export function appAsset(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (process.env.NEXT_PUBLIC_USE_STORAGE_ASSETS !== "true" || !storageAssetBase) {
    return normalizedPath;
  }
  return `${storageAssetBase}${normalizedPath}`;
}
