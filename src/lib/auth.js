"use client";

// Client-side session for the Krushi Gowrava auth server.
// The session lives in localStorage so it survives reloads and new tabs, and
// components subscribe to it with useSession() so the navbar, store and login
// pages always agree on who is signed in.

import { useSyncExternalStore } from "react";
import { apiFetch } from "./api";
import { LOGIN_URL, REGISTER_URL, PROJECT_KEY } from "./config";

const SESSION_KEY = "kg_session";
const DEVICE_IDS_KEY = "kg_user_ids";
const listeners = new Set();
let cachedRaw;
let cachedSession = null;

function read() {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedSession = raw ? JSON.parse(raw) : null;
    } catch {
      cachedSession = null;
    }
  }
  return cachedSession;
}

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (e) => e.key === SESSION_KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSession() {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function getSession() {
  return read();
}

const isObjectId = (v) => typeof v === "string" && /^[a-f0-9]{24}$/i.test(v);

function generateObjectId() {
  const hex = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  return Math.floor(Date.now() / 1000).toString(16).padStart(8, "0") + hex(16);
}

// Ratings need a 24-char user id. Prefer the one the server returns; if it
// returns none, keep one stable id per username on this device (the old code
// made a new random id every session, so users could never edit their rating).
function resolveUserId(data, username) {
  const fromServer = [data?.userId, data?.user_id, data?._id, data?.id, data?.user?._id, data?.user?.id].find(isObjectId);
  if (fromServer) return fromServer;

  let ids = {};
  try {
    ids = JSON.parse(localStorage.getItem(DEVICE_IDS_KEY) || "{}");
  } catch {}
  if (!isObjectId(ids[username])) {
    ids[username] = generateObjectId();
    localStorage.setItem(DEVICE_IDS_KEY, JSON.stringify(ids));
  }
  return ids[username];
}

export async function login({ email, password }) {
  const data = await apiFetch(LOGIN_URL, {
    method: "POST",
    body: { email: email.trim().toLowerCase(), password, project: PROJECT_KEY },
  });
  if (!data || data.success === false) {
    throw new Error(data?.error || data?.message || "Invalid email or password.");
  }
  const username = data.username || data.user?.username || email.split("@")[0];
  const session = {
    username,
    email: email.trim().toLowerCase(),
    userId: resolveUserId(data, username),
    token: data.token || data.accessToken || null,
    loggedInAt: Date.now(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  // Clean up keys from the old sessionStorage-based login.
  sessionStorage.removeItem("username");
  sessionStorage.removeItem("userId");
  emit();
  return { session, redirect: data.project_url };
}

export async function register({ name, username, email, password }) {
  const data = await apiFetch(REGISTER_URL, {
    method: "POST",
    body: {
      name: name.trim(),
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: "user",
      projects: [PROJECT_KEY],
    },
  });
  if (!data || data.success === false) {
    throw new Error(data?.message || data?.error || "Registration failed. Please try again.");
  }
  return data;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  emit();
}

// Only allow redirects to pages on this site, never to another domain.
export function safeRedirect(target, fallback = "/store") {
  if (typeof target !== "string" || !target.startsWith("/") || target.startsWith("//")) return fallback;
  return target;
}
