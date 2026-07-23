"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getPublicEnv } from "@/shared/config/env";

export function createBrowserSupabaseClient() {
  const env = getPublicEnv();
  return createBrowserClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { flowType: "pkce", detectSessionInUrl: false, persistSession: true, autoRefreshToken: true }
  });
}
