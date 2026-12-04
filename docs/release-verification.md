# December 2026 catalogue and browser safeguards

The catalogue renders twelve cards at a time. Search, category, manufacturer, condition, price and sort still apply to the complete inventory. Show more adds twelve; changing a filter or resetting starts at twelve again. An empty successful feed is an empty catalogue, while a failed request retains the bundled selection with an explanation. The public inventory fixture is a snapshot for deterministic tests, not the live inventory source.

Currency formatting reuses one Intl formatter. Normalised card data and filter options are memoised, and live inventory updates use a React transition. No inventory classification or publication status is changed by this release.

The homepage equipment rail starts loading when it comes within 800 pixels of the viewport. Its scroll controls update React state only when their enabled state changes, avoiding repeated full-rail renders while scrolling. The shop itself continues to load current inventory immediately.

The first-visit indicator is decorative, adds no network request, never intercepts input, and is limited to 800 milliseconds. Session storage prevents repeats within a tab. Reduced motion, unavailable storage and disabled JavaScript skip it. CSS supplies a dismissal fallback if application scripts fail. The privacy page explains browser storage.

The enforced CSP restricts external resource origins and disallows script attributes, objects and framing. Inline scripts and styles remain permitted to support the statically generated Next.js pages; this is not a nonce-based strict CSP. PayPal destinations are allowlisted. No marketing or analytics services were added.

Production APP_ORIGIN must match the canonical origin in lib/site.ts. The prebuild gate rejects drift because it breaks form-origin validation and payment return URLs. Deployment verification sends only invalid empty contact input: the canonical origin must reach validation (400), while a foreign origin must be forbidden (403). These checks create no contact and send no message.

## Repeatable checks

- `npm run check`, `npm run test:backend` and `npm run build` validate types, domain behavior, content and SEO contracts.
- `scripts/functional-audit.mjs` exercises twenty public journeys without submitting forms. Set AUDIT_BASE, AUDIT_OUTPUT and optionally AUDIT_BROWSER (chromium, firefox or webkit). For a local server set AUDIT_INVENTORY_FILE to tests/fixtures/public-inventory.json. Production checks should use the actual feed.
- `scripts/browser-safeguards.mjs` exercises first visits, storage/JavaScript failures, reduced motion and enforced CSP. It intentionally attempts one inert external script to prove blocking.
- CI installs Chromium and runs both browser suites against the production build. Reports are retained as workflow artifacts.
- `scripts/accessibility-audit.mjs` checks twelve public templates and interaction states. `scripts/verify-deployment.mjs` checks the production sitemap, redirects, HTTP headers and form origin.
- `scripts/audit-image-metadata.mjs` reads every public image with Sharp and an optional audit-only ExifTool installation. Set EXIFTOOL_MODULE_PATH to that installation's entry point. It records tag names and hashes without changing original images or disclosing sensitive metadata values.

Real mailbox receipt, an actual PayPal capture, assistive-technology usability and real-user Core Web Vitals require separate evidence. Do not substitute passing mocks or lab scores for those checks. Google Search Console is deliberately deferred.
