import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const AUTH_NEXT_COOKIE = "svdn_auth_next";

function sanitizeNextPath(rawNext: string | null | undefined): string {
  if (!rawNext) return "/";
  let decoded = rawNext.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Keep raw value if decoding fails
  }
  if (!decoded.startsWith("/") || decoded.startsWith("//")) {
    return "/";
  }
  return decoded;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextFromQuery = searchParams.get("next");
  const nextFromCookie = request.cookies.get(AUTH_NEXT_COOKIE)?.value;
  const next = sanitizeNextPath(nextFromQuery || nextFromCookie);

  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const isLocalHost =
    (forwardedHost || origin).includes("localhost") ||
    (forwardedHost || origin).includes("127.0.0.1");

  const redirectBase =
    forwardedHost && !isLocalHost
      ? `${forwardedProto || "https"}://${forwardedHost}`
      : origin;

  let response: NextResponse;

  if (code && isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        response = NextResponse.redirect(`${redirectBase}${next}`);
        response.cookies.delete(AUTH_NEXT_COOKIE);
        return response;
      }
    } catch {
      // Fallback to error redirect below
    }
  }

  const separator = next.includes("?") ? "&" : "?";
  response = NextResponse.redirect(
    `${redirectBase}${next}${separator}auth_error=1`
  );
  response.cookies.delete(AUTH_NEXT_COOKIE);
  return response;
}
