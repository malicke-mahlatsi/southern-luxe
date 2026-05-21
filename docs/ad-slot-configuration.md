# Southern Luxe Sponsored Placement Configuration

Sponsored placements are direct-sold, native, and premium by default. They should feel like useful concierge recommendations, never cheap banners.

## Current Configuration

Source file: `sponsored-placements.js`

Each placement supports:

- `id`
- `placement`
- `label`
- `title`
- `sponsorName`
- `description`
- `ctaText`
- `ctaUrl`
- `metric`
- `categoryTargeting`
- `regionTargeting`
- `active`

## Active Placements

| Placement | Surface | Purpose |
| --- | --- | --- |
| `home.hero` | Homepage sponsor suite | Premium partner spotlight |
| `category.native` | Listing grid native ad | Category-targeted sponsor card |
| `detail.sidebar` | Experience detail sidebar | Contextual sponsor CTA |
| `profile.sidebar` | Profile/trips area | Partner suggestion for high-intent users |

## Tracking

Click events are stored locally under `southern-luxe-ad-events` as a placeholder:

```json
{
  "id": "seasonal-campaign",
  "type": "click",
  "at": "2026-05-21T00:00:00.000Z",
  "route": "/eat"
}
```

Production tracking should move to a server-side table with fraud checks, campaign IDs, and privacy-friendly analytics.

## Production Tables

Recommended future tables:

- `ad_placements`
- `ad_campaigns`
- `ad_impressions`
- `ad_clicks`
- `partner_accounts`

Ad labels must remain visible as “Sponsored”, “Partner Placement”, or a similarly clear disclosure.
