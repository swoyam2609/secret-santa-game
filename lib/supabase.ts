"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error(
        "Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY",
      );
    }
    client = createBrowserClient(url, key);
  }
  return client;
}

/** Returns the current session, creating an anonymous one on first visit. */
export async function ensureSession() {
  const sb = supabase();
  const { data } = await sb.auth.getSession();

  if (data.session) {
    // A stored session can outlive its user (revoked or deleted). Validate it
    // before trusting it, otherwise writes fail on auth.users foreign keys.
    const { error } = await sb.auth.getUser();
    if (!error) return data.session;
    if (error.status !== 401 && error.status !== 403) return data.session;
    await sb.auth.signOut();
  }

  const { data: created, error } = await sb.auth.signInAnonymously();
  if (error) throw new Error(error.message);
  return created.session;
}

export async function rpc<T>(
  fn: string,
  args?: Record<string, unknown>,
): Promise<T> {
  const { data, error } = await supabase().rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}
