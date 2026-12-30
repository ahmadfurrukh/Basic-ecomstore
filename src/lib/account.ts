"use client";

import type { AddressOut, AppApiV1CustomerProfile } from "@commerce/sdk";

import type { ApiProblem } from "./browser";
import { friendly } from "./messages";

/** Where checkout leaves the confirmation for the "thank you" page, for this browser tab only. */
export const LAST_ORDER_KEY = "last-order";

export type Profile = AppApiV1CustomerProfile;
export type Address = AddressOut;
export type Session = { signed_in: boolean; profile?: Profile | null; needs_email_confirmation?: boolean };

/** Call this site's own /api routes (never the Commerce API directly for anything that needs a sign-in). */
export async function local<T>(
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<{ data: T | null; problem: ApiProblem | null; status: number }> {
  try {
    const response = await fetch(path, {
      method: init?.method ?? "GET",
      headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });
    if (response.status === 204) return { data: null, problem: null, status: 204 };
    const body = await response.json().catch(() => null);
    if (response.ok) return { data: body as T, problem: null, status: response.status };
    const error = body?.error ?? {};
    return {
      data: null,
      status: response.status,
      problem: {
        code: error.code ?? "unknown_error",
        message: friendly(error.code ?? "unknown_error", error.message),
        fields: error.fields ?? {},
      },
    };
  } catch {
    return {
      data: null,
      status: 0,
      problem: { code: "network", message: friendly("network"), fields: {} },
    };
  }
}

export function loadSession() {
  return local<Session>("/api/customer");
}
