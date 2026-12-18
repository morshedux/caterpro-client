"use client";
import { authClient } from "./auth-client";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

let cached = { token: null, exp: 0 };

/** Gets a short-lived BetterAuth JWT (cached until ~1 min before expiry) */
export async function getToken(force = false) {
  if (!force && cached.token && Date.now() < cached.exp - 60_000) return cached.token;
  const { data } = await authClient.token();
  if (!data?.token) {
    cached = { token: null, exp: 0 };
    return null;
  }
  let exp = Date.now() + 10 * 60_000;
  try {
    exp = JSON.parse(atob(data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp * 1000;
  } catch {}
  cached = { token: data.token, exp };
  return data.token;
}

export const clearToken = () => (cached = { token: null, exp: 0 });

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

/**
 * fetch wrapper for the Express API.
 * auth: true attaches "Authorization: Bearer <jwt>" (retries once with a fresh token on 401).
 */
export async function api(path, { method = "GET", body, auth = false, query, signal } = {}, retry = true) {
  const url = new URL(API_URL + path);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
  }
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = await getToken();
    if (!token) throw new ApiError("Please log in to continue", 401);
    headers.Authorization = `Bearer ${token}`;
  }
  let res;
  try {
    res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, signal });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth && retry) {
    clearToken();
    await getToken(true);
    return api(path, { method, body, auth, query, signal }, false);
  }
  if (!res.ok) throw new ApiError(data.message || `Request failed (${res.status})`, res.status, data);
  return data;
}
