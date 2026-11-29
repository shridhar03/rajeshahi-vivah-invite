"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

/**
 * Browser client using the PUBLIC anon key. This is safe to ship: row-level security
 * (supabase/migrations/0001_rsvp.sql) only lets anon INSERT RSVPs and look up ONE guest
 * by slug through a function. Nobody can read the RSVP list without logging in.
 */
export function supabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}
