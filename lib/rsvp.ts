"use client";
import { z } from "zod";
import { invite } from "@/invite.config";
import { supabase } from "./supabaseClient";

const eventIds = invite.events.map((e) => e.id) as [string, ...string[]];

export const RsvpSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().regex(/^[0-9+\-\s]{7,20}$/),
  email: z.email().max(200).optional(),
  attending: z.boolean(),
  guests: z.number().int().min(0).max(invite.rsvp.maxGuests),
  events: z.array(z.enum(eventIds)).max(eventIds.length),
  message: z.string().trim().max(1000).optional(),
  guestSlug: z.string().regex(/^[a-z0-9-]{1,64}$/).optional(),
  locale: z.enum(["mr", "en", "hi"]).default("mr"),
  website: z.string().max(0).optional().nullable(), // honeypot must stay empty
});

/**
 * Inserts the RSVP straight into Supabase with the anon key (GitHub Pages has no server).
 * The database re-validates everything (CHECK constraints + RLS), so this client-side
 * validation is only for friendly errors. Confirmation emails are sent by the
 * optional Supabase Edge Function in supabase/functions/rsvp-email.
 */
export async function submitRsvp(input: unknown) {
  const r = RsvpSchema.parse(input);
  if (new Date() > new Date(invite.rsvp.deadline)) throw new Error("closed");
  const db = supabase();
  if (!db) {
    console.warn("[rsvp] Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY). Demo mode: nothing saved.");
    await new Promise((res) => setTimeout(res, 600));
    return;
  }
  const { error } = await db.from("rsvps").insert({
    name: r.name,
    phone: r.phone,
    email: r.email ?? null,
    attending: r.attending,
    guest_count: r.attending ? Math.max(1, r.guests) : 0,
    events: r.events,
    message: r.message ?? null,
    guest_slug: r.guestSlug ?? null,
    locale: r.locale,
  });
  if (error) throw new Error(error.message);
}
