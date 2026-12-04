# Editorial and SEO publishing

The December 4, 2026 release expands all 24 guides, introduces Karolina Nowak's author profile and applies the relevant requirements from https://website-seo-and-implementation-requ.vercel.app/. Existing marketplace, payment and operator workflows remain in place.

## Editing an article

1. Edit the article's paragraphs in `lib/guide-content.json`. Body prose must contain 1,100–1,500 whitespace-delimited words; headings, captions, sources and biographies do not count. Avoid adding repetitive text simply to reach a threshold.
2. Maintain the headline (`title`), concise search title (`seoTitle`), topic-specific meta description (`description`), visible standfirst (`subtitle`), source IDs and dates in `lib/guide-metadata.json`. Metadata, sharing cards and article schema use the description; the standfirst remains a separate editorial introduction. Change `modifiedAt` only after a material article update, not a metadata-only edit. Preserve known `publishedAt` dates. Four migrated guides have no reliable original publication date, so they intentionally omit it.
3. Put a distinct, appropriately licensed image in `public/images/guides/` using the article slug. Supply dimensions, meaningful alternative text and an accurate illustrative/archive caption in `lib/guide-media.json`. Use WebP or another supported modern format. Preserve original licensed assets and provenance separately; do not remove attribution or rights metadata to obscure ownership.
4. `lib/authors.ts` is the single author record. The supplied biography and portrait identify Karolina as Marketing and Brand Manager, with a De Montfort University master's degree in Computer Sciences. Do not add clinical qualifications or endorsements without evidence.
5. Source IDs resolve through `lib/editorial-articles.ts`. Prefer current manufacturer documents and primary UK guidance. Verify factual claims and distinguish asking prices, quotes and hypothetical examples.
6. Run `npm run test:seo`, `npm run check`, `npm run test:backend` and `npm run build`. The build automatically runs the editorial/SEO gate. Existing GitHub Actions also run the checks.

The gate checks word bounds, image uniqueness by SHA-256, minimum image dimensions, missing assets, captions, author linkage, date ordering, canonical formatting, XML escaping, and redirect loops. It does not establish factual accuracy, image rights or clinical appropriateness; those remain editorial responsibilities.

## Crawl and metadata architecture

The canonical origin is the verified `https://www.buyandselllasers.com`. URLs omit trailing slashes except the root. Production canonicals never derive from a Vercel preview hostname or a stale environment variable. Preview deployments are noindex and disallow crawling.

`/sitemap.xml` indexes five sections: pages, articles, categories, authors and equipment. Equipment uses the public publication rules, excludes private drafts and operator-classified Placeholder inventory, and deduplicates canonical URLs. Placeholder inventory remains accessible by its existing URL but is noindex; it must not re-enter the sitemap through the homepage feed. Only evidence-backed last-modified dates are emitted. Article and author image URLs appear in the XML image extension. Robots.txt references the index.

Per-page metadata supplies canonical URLs, titles, descriptions and sharing cards. JSON-LD includes Organization, WebSite, BlogPosting, Person/ProfilePage, BreadcrumbList, the blog collection and factual Product records. Product records intentionally omit unverified offers, ratings and reviews. Rich-result eligibility is not guaranteed.

Known legacy paths are permanent redirects in `lib/legacy-redirects.json`. Do not redirect every unknown URL to the homepage: unknown pages must return a real 404. Redirect a retired page only to a relevant replacement. Sitemap alias URLs and the singular author URL redirect to their canonical equivalents.

## Images, caching and security

The release reuses 24 distinct existing project images, exported as descriptive WebP files, plus the user-supplied author portrait. Original assets remain in the repository. Article images use responsive Next Image delivery, explicit dimensions and a prioritised lead image. Decorative author thumbnails have empty alt text where the adjacent linked name supplies the accessible label.

Vercel serves images and static assets through its CDN. Unversioned `/images/` files receive a one-hour revalidation policy; framework-hashed assets retain framework caching. Private API data remains no-store. The framework identification header is disabled. An enforced CSP restricts objects, base URIs and framing; the broader script/connect policy remains report-only pending complete payment-provider observation. Do not claim full CSP enforcement.

No optional tracking integration was introduced. Reassess consent before adding analytics, advertising cookies or third-party marketing scripts. Existing essential account cookies and device-local saved listings do not justify inventing a nonfunctional consent banner.

## Browser checks

`scripts/audit-site.mjs` discovers all sitemap URLs as well as the core public routes, then checks internal links, images, unique titles/descriptions, metadata, JSON-LD, article body counts, mobile reflow and a genuine 404. `scripts/accessibility-audit.mjs` checks 12 representative templates, including the homepage, with axe WCAG 2 A/AA and 2.1 A/AA rules and exercises keyboard/menu/gallery/enquiry behavior. Both fail with a nonzero exit code when an assertion fails. They use locally installed Microsoft Edge through Playwright. Set `AUDIT_BASE` to a local or deployed URL and `AUDIT_OUTPUT` to an audit directory. Defaults write outside the repository to `../audit`.

`scripts/functional-audit.mjs` checks 19 browsing, filtering, sorting, saved-listing, gallery, validation, seller-draft, keyboard and responsive interactions. It blocks non-read marketplace API requests and fails if one is attempted. It never submits an enquiry, creates an account or charges a payment. `AUDIT_INVENTORY_URL` optionally supplies the public inventory feed for a local-only test fixture; omit it when validating production.

The homepage initially displays a WebP captured from its existing machine artwork, loading the interactive Three.js scene after scrolling. Reduced-motion visits retain the image. Decorative opening rings use SVG. Equipment, inspection and seller images use responsive delivery. Latin font subsets preserve the original font names, licensing metadata and variable weights; full font files remain as fallback for characters outside the subset. Recreate subsets with fontTools pyftsubset using `U+0000-024F,U+2000-206F,U+20A0-20CF,U+2100-214F,U+2190-21FF`, all layout features and all name records.

`scripts/check-external.mjs` checks article source URLs. A 403 may indicate automated-request blocking rather than a removed resource; inspect before replacing a valid citation.

After release, crawl every sitemap URL on production, check redirect destinations and confirm the deployed commit in Vercel. Search Console indexing, real-user Core Web Vitals, assistive-technology sessions, legal review and email/payment delivery require their own evidence; local browser tests do not establish these outcomes.
