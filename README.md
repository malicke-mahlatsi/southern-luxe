# Southern Luxe

Discover South Africa, beautifully.

Southern Luxe is a premium tourism directory concept for South Africa, designed for travellers discovering elite stays, restaurants, safari lodges, wine estates, wellness destinations, attractions, and experiences.

## Current Prototype

The current build is a static front-end prototype with:

- Premium Southern Luxe brand direction.
- Light mode inspired by airy white, green, and gold travel UI.
- Dark mode inspired by deep blue and gold luxury UI.
- Category navigation for Eat, Stay, Visit, Safari, Wine, and Wellness.
- Search, location filters, price filters, rating filters, and open-now filtering.
- Listing cards with ratings, SA Select badges, tags, pricing, and save states.
- Sponsored ad placements and business spotlight panels.
- Responsive desktop-to-mobile layout.
- Modern interaction pass: SVG icons, Axis-inspired glass navigation, Dot Matrix-style loading state, color-panel ambience, spotlight cards, floating quick-action dock, Ctrl/Cmd+K command palette, and smoother iOS-inspired transitions.
- Cinematic Southern Luxe intro with a Skiper-style clipped safari frame, rotating South African imagery, click-to-enter transition, and keyboard entry support.
- Native CSS liquid-metal treatment inspired by Metal FX, applied to the brand mark, intro title, call-to-action surfaces, ad modules, badges, and glass panels.

Note: the current project is static HTML/CSS/JS. The `metal-fx` package and shadcn Axis registry are React/shadcn-oriented, so this prototype adapts those visual ideas natively. A future Next.js conversion can install those packages directly.

## Open Locally

Open `index.html` in a browser.

Optional local server:

```bash
node serve.cjs
```

Then visit:

```text
http://127.0.0.1:4173
```

## Design References

The selected and supporting concept images are saved in `design-concepts/`:

- `southern-luxe-accepted.png`
- `option-1-light-reference.png`
- `option-2-dark-reference.png`

## Next Build Phase

1. Convert this prototype into a Next.js + TypeScript app.
2. Add Supabase schema for listings, categories, regions, users, saved places, and ads.
3. Build admin tools for creating and approving listings.
4. Add business claim flow and paid featured placement packages.
5. Add SEO landing pages for Cape Town, Johannesburg, Durban, Kruger, Winelands, and Garden Route.
6. Add analytics, lead tracking, ad reporting, and production deployment.
