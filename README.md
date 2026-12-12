# Northstar Outfitters — Checkout App

A lightweight Next.js storefront and checkout application used as a technical interview starter project.

## Tech Stack

- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS
- **Tests:** Vitest

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the storefront.

### Environment Variables

Copy `.env.example` to `.env.local` if you want to customize the store name or tax rate:

```bash
cp .env.example .env.local
```

| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_STORE_NAME` | `Northstar Outfitters` | Storefront title shown in the header |
| `TAX_RATE` | `0.0825` | Sales tax rate as a decimal (`0.0825` = 8.25%) |

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Next.js dev server |
| `npm run build` | Build the production bundle |
| `npm run start` | Run the production server locally |
| `npm test` | Run the Vitest unit test suite |
| `npm run lint` | Run ESLint |

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── checkout/route.ts   # POST to place an order, GET to list orders
│   │   └── products/route.ts   # GET product catalog
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                # Server Component loading catalog & config
├── components/
│   └── StorefrontClient.tsx    # Storefront catalog, cart, and checkout UI
└── lib/
    ├── __tests__/
    │   └── pricing.test.ts     # Unit tests for pricing logic
    ├── catalog.ts              # Static product catalog
    ├── orders.ts               # In-memory order store
    ├── pricing.ts              # Checkout pricing engine
    └── types.ts                # Shared TypeScript types
```
