# Engineering review and release checks

Reviewed against the supplied Modern Web Guidance Handbook and Technical Website Engineering Standards, December 2, 2026.

## Page and copy review
- Homepage, about/how-it-works, contact, seller packages and listing drafts: clearer task-oriented wording and existing navigation preserved.
- Seven equipment categories: individual introductions focused on relevant buying checks.
- Twenty editorial articles: topic-specific openings, readable paragraphs, corrected contents numbering and publication dates drawn from article data. Existing source links and keywords retained.
- Legacy buying/selling guides: wording reviewed and titles clarified.
- Product pages: 22 legacy descriptions now have reviewed public copy that removes unsupported treatment guarantees. Original descriptions and media remain in the operator inventory. The source-reference sanitizer still excludes old-site product links.
- Privacy page and portal: enquiries stay until manually deleted, including after being marked replied. Portal deletion does not remove copies already delivered to email inboxes.

## Architecture and maintenance
Public app routes resolve published inventory on the server. Components handle presentation and interaction. backend/ owns authorization, payments, persistence and notification delivery. lib/ contains typed editorial data and pure domain helpers. Reviewed public product copy is separate from original seller records.

Shared enquiry validation handles optional phone, clinic and GBP offer values consistently. It preserves these in the stored message and notification flow. Authenticated deletion validates the record key and removes compatibility duplicates and reply status in a database transaction. There is no automatic expiry job.

## Semantics, interaction and accessibility
Native form labels and autocomplete remain in place. Enquiry submission reports pending/error states. The form remains collapsed until requested. Native dialog behavior supports photograph viewing and Escape dismissal. Mobile menus now close with Escape and restore focus. Unique disclosure IDs avoid duplicate controls. Focus-visible and forced-colors styles cover interactive elements. Reduced-motion rules remain in place. Saving reports browser-storage failures rather than falsely reporting success. Missing photographs have a readable fallback.

## SEO and delivery
Server-rendered content, route titles/descriptions, category and article canonicals remain in place. Added canonicals to support and dynamic product routes and product-specific sharing metadata. Existing favicon and sharing image retained. Thumbnails load lazily; videos defer loading until requested.

Security headers include nosniff, framing restrictions, referrer policy and disabled unused device permissions. CSP is report-only, for browser diagnostics; it is not an enforced policy or a central reporting service. Payment/image/media origins need observation before enforcement.

## Verification evidence
- Production build and TypeScript check passed.
- Backend suite: 22 tests passed, covering permissions, payments before approval, notifications, publication scheduling, validation and enquiry lifecycle. Manual-delete assertions cover unauthorized access, malformed/missing IDs, import duplicate cleanup and preservation of unrelated enquiries.
- npm production dependency audit: zero reported vulnerabilities at review time.
- HTTP audit: 54 public routes returned 200, one H1, nonempty title/description and nosniff. The framework internal error route was excluded. Unauthenticated enquiry deletion returned 403.
- Chromium browser: product gallery opens and dismisses with Escape; Message seller expands the labeled optional phone, clinic and price fields; mobile menu Escape restores focus. Product/seller pages at 320px and homepage at 390px had no document horizontal overflow. Homepage browser error log was empty in the checked session.
- No production test emails or actual enquiry deletions were performed.

## Explicit limits and ongoing maintenance
These handbooks are engineering references, not certification or proof of authorship. Safari/Firefox, assistive-technology sessions and real-user Core Web Vitals were not measured in this environment. Narrow reflow checks are not a complete accessibility audit. No performance score or improvement is claimed from the loading changes alone.

Historical CSS layers remain; removing them without broader visual regression coverage would risk changing the approved homepage animation. Consolidate incrementally when component coverage exists. Keep CI checks on each change and review evolving device claims against manufacturer documentation. External policy documents still provide the full published terms; the new-site enquiry practices are documented locally.
