# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Production build
npm run lint     # ESLint
npm start        # Run production build
```

No test framework is configured.

## Architecture

**Next.js 15 App Router** e-commerce store using Sanity as headless CMS and Stripe for payments.

### Data Flow

```
Sanity CMS → GROQ queries (sanity/lib/queries.ts) → Server Components → Client Components
                                                                              ↓
Cart state (CartProvider.tsx, React Context + localStorage) → POST /api/checkout → Stripe
```

### Route Structure

- `app/(store)/` — Public storefront (route group; layout includes Header + ShoppingCart slide-over)
- `app/studio/` — Embedded Sanity Studio (CMS admin at `/studio`)
- `app/api/checkout/route.ts` — Creates Stripe checkout sessions from cart items

### Sanity Integration

- Config: `sanity.config.ts` and `sanity/env.ts` (env var assertions)
- Client: `sanity/lib/client.ts` — server-side only; uses `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`
- Queries: `sanity/lib/queries.ts` — all GROQ queries live here
- Images: `sanity/lib/image.ts` — use this helper for all Sanity image URLs
- Schemas: `sanity/schemaTypes/` — Product, Category, Ticket document types. Prices stored in **cents**.

### Cart

`components/CartProvider.tsx` exports `CartProvider` (wrap components that need cart) and `useCart` hook. Cart is persisted to `localStorage`. The `ShoppingCart` component is a slide-over panel toggled via cart context.

## Brand Guidelines

**Identity:** Ecriture Studios makes bridal garments in celebration of relationship as sanctuary and the beauty of interior worlds. The brand is a meditation on the word through garments.

**Tone/Aesthetic:** celestial · ethereal · heavenly · serene · girly · vintage · romantic · restrained · suggestive · intimate. Content and UI should feel tactile, nostalgic, and handmade — not corporate or minimal-tech.

**Typefaces:**
| Font | Role | How |
|---|---|---|
| Libre Baskerville | Headings, page titles | `font-serif` class (loaded via `next/font/google`) |
| EB Garamond | Body text, descriptions | Default `body` font (loaded via `next/font/google`) |
| Helvetica World | Nav, buttons, labels, prices | `font-sans` class (system font stack) |
| Belina | Decorative accents | `font-belina` class (self-hosted in `public/fonts/`, `@font-face` in `globals.css`) |

**Brand colours:**
| # | Hex | Description |
|---|-----|-------------|
| 1 | `#032542` | Deep navy / almost black |
| 2 | `#193B59` | Dark navy blue |
| 3 | `#56738C` | Steel blue / slate |
| 4 | `#8697A6` | Muted blue-grey |
| 5 | `#D8CBBA` | Warm sand / linen |

### Logo Assets (`media/logos/`)

Three variants — all use the gothic/blackletter wordmark in navy on sand:
1. **Horizontal wordmark** — "ecriture studios" full text, wide format
2. **Stacked lockup** — decorative leaf/script monogram mark + two-line "ecriture / studios"
3. **Monogram tile** — 4-up repeat of the standalone decorative mark (pattern use)

### Product Photography (`media/Night Dress/`)

- `DSC06814_ecom.jpg` / `DSC06815_ecom.jpg` — e-commerce pair (primary/secondary images for the product card)
- `DSC06843_3d.jpg` — 3D/structured shot
- `DSC06370_blue.jpg` — blue-toned editorial variant
- `DSC06360.jpg`, `DSC06720 copy1.jpg`, `WhatsApp Image 2026-02-24 at 10.04.32 PM.jpg` — additional editorial shots

### Key Design Details

- Custom cursor: `public/logo_cursor.png` applied globally in `globals.css`
- Glassmorphism utility classes defined in `globals.css` (e.g., `glass-card`)
- Background: `public/backgrounds/` (desktop and mobile copies of `media/background_3.jpg`), set in `globals.css`. Cached for a year, so give a replacement a new file name
- Products have `primaryImage` and `secondaryImage` (swap on hover in `ProductCard.tsx`)
- Path alias `@/*` maps to the project root
