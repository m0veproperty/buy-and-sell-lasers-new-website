# Website engineering map

## Architecture
Public routes in app/ resolve published inventory on the server. Components own rendering and interaction; backend/ owns authorization, persistence, payments and notification delivery. lib/ holds typed catalogue/editorial data and pure domain helpers. Retain these boundaries rather than adding a generic service framework.

## Changes in this review
- Shared server-side enquiry formatter validates optional phone, clinic and offer-price inputs for both managed and native enquiries. Details persist with the message, so existing inbox, reply and email retry paths retain them without a database migration.
- Enquiry forms use autocomplete, native numeric validation, explicit pending feedback and a privacy link. Offers are clearly subject to agreement, not a purchase.
- Homepage budget filtering applies to every machine; unknown prices do not pass a selected price ceiling.
- Shared marketplace design tokens own the current presentation adjustments. The homepage and category artwork remain intact.
- Defensive response headers restrict framing and unused device permissions, disable MIME sniffing and limit referrer disclosure.

## Release checks and remaining verification
Run npm run check, npm run build and the backend tests. Verify mobile reflow at 320/390px, keyboard focus, gallery dismissal, menu behavior and enquiry persistence. Never send production test emails without an explicitly authorized test.

## Standards scope
The supplied handbooks are engineering references, not an AI authorship test or certification. Do not claim performance, accessibility or security compliance from a passing build. Chromium checks do not establish Safari/Firefox coverage.

## Next maintenance work
1. Consolidate historical direction-v*.css and product overrides after visual coverage is recorded. Remove only rules proven unused, preserving the scroll-driven laser position.
2. Add route-level performance measurements before changing 3D rendering, caching or image delivery. No performance gain is claimed without measurements.
3. Introduce a report-only CSP after inventorying payment, image, media and API origins; review reports before enforcement.
4. Document enquiry retention with the business owner and implement a controlled retention job. Do not invent a retention period or delete existing enquiries as part of a styling change.
5. Keep claims, product facts, sources and publication schedules separate from presentation. Preserve supported uncertainty and source attribution when editing copy.
6. Keep critical publication, payment, authorization and notification tests in CI. Do not expose secrets, private buyer data or portal PINs in logs or build output.
