# WordPress retirement review — December 2, 2026

## Completed in the Vercel application
- Full published privacy policy and terms copied into local structured content, preserving the original wording and effective/update dates. Existing enquiry retention clarification remains in the privacy page.
- Removed old-site policy, original-article and WordPress administration/product links from rendered pages and the portal.
- Added permanent redirects for known legacy product and support/package paths that have replacements. These apply when requests reach Vercel; they do not change DNS or redirect traffic at the old host.
- Inventory uses a saved snapshot. Media, enquiries, accounts and new payment processing do not fetch WordPress at runtime.
- Email and DNS settings unchanged. Old WordPress remains online and unchanged.

## Historical data must be preserved before deleting the old host
Read-only WordPress database counts: 223 users, 13,988 Gravity Forms entries, 56 Laser Market listings and 18 Laser Market transactions. WooCommerce HPOS orders and lasermarket_payments tables were empty. These counts do not establish that all entries are valid customers or successful payments.

These historical accounts, entries and transactions have NOT been migrated into the new application's account/enquiry/payment tables. Do not import payment records as new transactions or assume old passwords work in the new site.

A full hosting backup (database plus wp-content/uploads, plugins, themes and relevant configuration) and a restore check are still required before deleting WordPress. The connected API provides reads and limited commands, not a verified hosting snapshot/restore workflow. Policy source captures are under tmp/policy-migration locally; these are not a full backup.

## Domain cutover
No domain change has been performed. When moving the website hostname to Vercel, preserve email records, confirm HTTPS, set SITE_URL and APP_ORIGIN for the chosen hostname and verify PayPal webhook/return configuration and notification URLs. Old baskets, sessions and WordPress admin URLs are not portable to the new application.

This migration preserves published legal text; it is not a legal review. Existing invoice/refund wording has not been expanded or rewritten.
