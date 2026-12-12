# Krushi Gowrava

Online store and website for Krushi Gowrava's naturally farmed products, built with Next.js 16 (App Router), React 19 and Tailwind CSS 4.

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # optional, defaults work out of the box
npm run dev
```

Open http://localhost:3000.

## Configuration

All settings are optional environment variables (see `.env.example`):

| Variable | Default | What it does |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://oauth4-0.onrender.com` | Auth (login/register) and products API |
| `NEXT_PUBLIC_CHAT_API_URL` | _(unset)_ | Flask chatbot endpoint. The chat bubble is hidden when unset |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `919182345999` | Number that receives orders and contact messages |

## Pages

- `/` home, `/about`, `/services`, `/location`, `/contact`
- `/store` shop: search, filters, wishlist, cart, WhatsApp checkout, ratings and order history
- `/login`, `/signup` accounts (`/shop` redirects to `/store`)

## Scripts

- `npm run dev` start the dev server
- `npm run build` production build
- `npm run lint` ESLint
