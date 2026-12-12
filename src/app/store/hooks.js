"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

// ---------- localStorage-backed state ----------
// Reads go through useSyncExternalStore, so the server render and the first
// client render use the default value (no hydration mismatch), the saved value
// appears right after, and other tabs stay in sync. The old store page loaded
// and saved in two effects and could overwrite a saved cart with an empty one.

const listeners = new Map(); // key -> Set<listener>
const cache = new Map(); // key -> { raw, value }

function emit(key) {
  listeners.get(key)?.forEach((l) => l());
}

function readKey(key, fallback) {
  let raw = null;
  try {
    raw = localStorage.getItem(key);
  } catch {}
  if (raw == null) return fallback;
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value;
  let value = fallback;
  try {
    value = JSON.parse(raw);
  } catch {}
  cache.set(key, { raw, value });
  return value;
}

export function useLocalStorageState(key, initial) {
  const [fallback] = useState(initial);

  const subscribe = useCallback(
    (listener) => {
      if (!listeners.has(key)) listeners.set(key, new Set());
      listeners.get(key).add(listener);
      const onStorage = (e) => e.key === key && listener();
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.get(key)?.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
    [key]
  );

  const value = useSyncExternalStore(
    subscribe,
    () => readKey(key, fallback),
    () => fallback
  );

  const setValue = useCallback(
    (next) => {
      const current = readKey(key, fallback);
      const resolved = typeof next === "function" ? next(current) : next;
      if (Object.is(resolved, current)) return;
      try {
        const raw = JSON.stringify(resolved);
        localStorage.setItem(key, raw);
        cache.set(key, { raw, value: resolved });
      } catch {}
      emit(key);
    },
    [key, fallback]
  );

  return [value, setValue];
}

// ---------- Toasts (replace blocking alert() popups) ----------

export function useToasts() {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((text, kind = "info") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t.slice(-2), { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return [toasts, push];
}

// ---------- Escape to close ----------

export function useEscape(active, onEscape) {
  useEffect(() => {
    if (!active) return;
    const h = (e) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active, onEscape]);
}
