// Central place for every external URL and setting the site depends on.
// Override any of these in .env.local (see .env.example).

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://oauth4-0.onrender.com"
).replace(/\/+$/, "");

export const PROJECT_KEY = "krushigowrava";

export const PRODUCTS_URL = `${API_BASE_URL}/api/products`;
export const LOGIN_URL = `${API_BASE_URL}/api/users/login`;
export const REGISTER_URL = `${API_BASE_URL}/api/users/register`;

export const CHAT_API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL || "";

// wa.me links need the full international number without "+" or spaces.
export const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919182345999"
).replace(/\D/g, "");

export const PRICE_MAX = 1000;
