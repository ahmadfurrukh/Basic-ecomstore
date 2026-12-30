"use client";

import { configureStorefront, createCart } from "@commerce/sdk";

import { friendly } from "./messages";

// The publishable key: it only works from an address registered for this store in the platform console.
configureStorefront({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
  storeKey: process.env.NEXT_PUBLIC_STORE_KEY ?? "",
});

const CART_KEY = "cart-token";

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function cartToken(): string | null {
  return storage()?.getItem(CART_KEY) ?? null;
}

export function forgetCart(): void {
  storage()?.removeItem(CART_KEY);
}

/** The shopper's cart token, making a cart the first time. */
export async function ensureCart(): Promise<string> {
  const existing = cartToken();
  if (existing) return existing;
  const { data, error } = await createCart();
  if (!data) throw new Error(errorCode(error));
  storage()?.setItem(CART_KEY, data.token);
  return data.token;
}

export type ApiProblem = { code: string; message: string; fields: Record<string, string> };

/** The stable error code, the message (safe to show) and any per-field details from an SDK error. */
export function problem(error: unknown): ApiProblem {
  const body = (error as { error?: { code?: string; message?: string; fields?: Record<string, string> } })?.error;
  return {
    code: body?.code ?? "unknown_error",
    message: friendly(body?.code ?? "unknown_error", body?.message),
    fields: body?.fields ?? {},
  };
}

export function errorCode(error: unknown): string {
  return problem(error).code;
}
