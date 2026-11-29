"use client";
import { invite, t } from "@/invite.config";
import { supabase } from "./supabaseClient";

export interface Guest { slug: string; name: string; maxGuests: number }

const SLUG = /^[a-z0-9-]{1,64}$/;

/** Personalised links: ?g=<slug>. Supabase `guests` table first, then invite.config.ts. */
export async function resolveGuest(slug: string | null, locale: string): Promise<Guest | null> {
  if (!slug || !SLUG.test(slug)) return null;
  const db = supabase();
  if (db) {
    const { data } = await db.rpc("get_guest", { p_slug: slug });
    const row = Array.isArray(data) ? data[0] : data;
    if (row) {
      const name = locale === "en" && row.display_name_en ? row.display_name_en : row.display_name;
      return { slug, name, maxGuests: row.max_guests ?? invite.rsvp.maxGuests };
    }
  }
  const local = invite.guests[slug];
  return local ? { slug, name: t(local, locale), maxGuests: invite.rsvp.maxGuests } : null;
}
