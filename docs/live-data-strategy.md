# Southern Luxe Live Data Strategy

Southern Luxe should use a compliant, attribution-first data stack. The site must not scrape Tripadvisor, Google, Booking, or private venue content unless a source explicitly permits it and the implementation respects robots.txt, terms, rate limits, and copyright.

## Recommended Source Mix

| Source | Data available | Cost | Compliance risk | Quality | Complexity | Best use |
| --- | --- | --- | --- | --- | --- | --- |
| OpenStreetMap / Overpass API | Names, coordinates, categories, addresses when mapped | Free, public infrastructure limits | Low if ODbL attribution and usage limits are respected | Good coverage, uneven luxury metadata | Medium | Base place discovery and coordinates |
| Wikidata / Wikipedia / Wikimedia Commons | Landmarks, notable venues, coordinates, summaries, licensed images | Free | Low for Wikidata CC0; check Commons image licenses individually | Excellent for attractions, weaker for restaurants/hotels | Medium | Visit/culture/nature enrichment |
| Google Places API | Places, hours, ratings, photos, reviews snippets under Google terms | Free monthly SKU calls, then paid | Medium: strict display/storage and billing requirements | High for business freshness | Medium | Production enrichment with budget controls |
| Tripadvisor Content API | Location content and review data for approved B2C travel apps | Approval required | Medium/high: API approval, display requirements, limited dev access | High travel trust | Medium/high | Later trusted review layer after launch |
| Manual CSV import | Any curated Southern Luxe editorial fields | Free | Low if original/licensed data is used | Highest editorial control | Low | MVP population and partner onboarding |
| Partner submission form | Venue-provided listing, images, offers, ad assets | Free/internal | Low with consent and terms | High for sponsor inventory | Medium | Monetization and direct-sold listings |
| Compliant public scraping | Only explicitly permitted public pages | Variable | High unless terms/robots allow it | Unstable | High | Avoid by default |

## Primary Source Notes

- OpenStreetMap data is open under the ODbL, with required attribution and share-alike obligations for derived databases: https://www.openstreetmap.org/copyright
- OSM's own policy clarifies the core editing API is not for read-only projects, and points read-only usage toward services such as Overpass with their own limitations: https://operations.osmfoundation.org/policies/api/
- Wikidata data access guidance states Wikidata data is CC0 and asks projects to use responsible access patterns such as good User-Agent headers and honoring `429` responses: https://www.wikidata.org/wiki/Wikidata:Data_access
- Wikidata Query Service supports programmatic GET/POST access and SPARQL workflows: https://www.wikidata.org/wiki/Help:SPARQL
- Google Maps Platform pricing changed from a monthly credit model to free monthly calls per SKU across Essentials, Pro, and Enterprise; use field masks and billing alerts before integrating: https://mapsplatform.google.com/pricing/
- Tripadvisor Content API requires qualification, approval, and is intended for consumer-facing travel websites/apps, not B2B/reputation tools: https://developer-tripadvisor.com/content-api/FAQ/

## Architecture

The current static app now has:

- `place-service.js` for normalized `PlaceRecord` output and future source adapters.
- `data/place-import-template.csv` for curated import.
- `schemas/place.schema.json` for validation.
- `scripts/convert-places-csv.mjs` for CSV-to-JSON conversion.
- `sponsored-placements.js` for direct-sold ad slot configuration.

Future production stack:

1. Supabase Auth for real users.
2. Supabase Postgres tables for places, reviews, saved items, collections, ad placements, impressions, and clicks.
3. Scheduled ingestion jobs for OSM/Wikidata/Google where approved.
4. Manual editorial review queue before live publication.
5. Attribution component rendered anywhere third-party data appears.

## No-Cost MVP Plan

1. Keep the current seed data as editorial baseline.
2. Use manual CSV imports for curated venues and partner-submitted listings.
3. Add Overpass API only for coordinates/category discovery and always store `source` plus attribution.
4. Add Wikidata for attractions and cultural landmarks.
5. Add Google Places only after billing limits, field masks, and storage/display rules are configured.
6. Avoid Tripadvisor/Booking scraping; apply for official API access after the public site and traffic profile are ready.
