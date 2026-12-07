"use client";

import { FunctionsHttpError } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase/client";

/**
 * Calls a Supabase Edge Function (see supabase/functions). These replace server routes,
 * since GitHub Pages only serves static files. The user's login token is sent automatically.
 */
export async function callFunction<T>(name: string, body: unknown): Promise<T> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Accounts are not set up yet");
  const { data, error } = await supabase.functions.invoke(name, { body: body as Record<string, unknown> });
  if (error) {
    let message = error.message;
    if (error instanceof FunctionsHttpError) {
      try {
        message = (await error.context.json()).error ?? message;
      } catch {}
    }
    throw new Error(message);
  }
  return data as T;
}

/** Clean, print-ready PDF for a paid design (generated server-side). */
export async function getPaidPdf(designId: string): Promise<Blob> {
  const data = await callFunction<Blob | ArrayBuffer>("design-pdf", { designId });
  return data instanceof Blob ? data : new Blob([data], { type: "application/pdf" });
}
