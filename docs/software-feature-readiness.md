# HyperCode Software — Feature Readiness & Content Verification

_Status: LOCAL PREVIEW ONLY · not deployed · awaiting management review._
_Prepared with AI assistance; every item below needs confirmation from the HyperCode product team._

## Why this document exists

The new `/software` section describes four flagship products and 30 industry
software solutions. The website must never advertise a feature that does not
exist today. Every capability in the catalog therefore carries an explicit
status. Until a product owner confirms it, the site shows the cautious public
label **"Available through custom development"**.

| Status (`FeatureStatus`) | Public label on site | Meaning | Who may set it |
| --- | --- | --- | --- |
| `verified` | _(no label: shown as a standard capability)_ | Exists in the shipped product today and can be demonstrated | Product owner, after a demo |
| `customization` | "Available through custom development" | HyperCode can build or configure it for a client project | Default for all items today |
| `in-development` | "In development" | Actively being built, with an agreed delivery plan | Product owner + management |
| `planned` | _(hidden from the public site)_ | Idea or roadmap item | Anyone. Never rendered publicly |

**Current state: all 137 capability entries are `customization`. None are `verified` and none are `planned`.**

## How to promote a capability to `verified`

1. Demonstrate the feature in a running HyperCode product build.
2. Edit the item's `status` in `lib/software/products/*.ts`, `lib/software/categories.ts` or `lib/software/capabilities.ts`.
3. Re-run the local build and review the page before any deployment approval.

## Where the content lives (single source of truth)

| File | Holds |
| --- | --- |
| `lib/software/categories.ts` | 4 categories / flagship products (Retail ERP, Distribution ERP, Manufacturing ERP, Healthcare PMS) |
| `lib/software/products/retail.ts` | 10 retail entries (8 dedicated pages, 2 consolidated) |
| `lib/software/products/distribution.ts` | 7 distribution pages |
| `lib/software/products/manufacturing.ts` | 8 manufacturing pages |
| `lib/software/products/healthcare.ts` | Healthcare PMS + 4 entries consolidated into PMS sections; the 10 PMS modules |
| `lib/software/capabilities.ts` | The 20 "Powerful Capabilities" items |
| `lib/software/links.ts` | Client-safe URLs, demo links, footer links, industry→software links |
| `lib/software/catalog.ts` | Server-side helpers, redirects, demo-form options |
| `lib/software/seo.ts` | Metadata, breadcrumbs, FAQ / WebPage JSON-LD |

## Consolidated menu entries (to avoid thin or duplicate pages)

| Menu label | URL it resolves to | Reason |
| --- | --- | --- |
| Retail Management Software | `/software/retail` (308) | Same scope as the Retail ERP category page |
| Chemist Software | `/software/pharmacy-software` (308) | Same product as Pharmacy Software |
| Patient Management Software | `/software/healthcare-pms#patients` (308) | Module of Healthcare PMS |
| Clinic Management Software | `/software/healthcare-pms#clinic-operations` (308) | Module of Healthcare PMS |
| Appointment Management Software | `/software/healthcare-pms#appointments` (308) | Module of Healthcare PMS |
| Medical Billing Software | `/software/healthcare-pms#billing` (308) | Module of Healthcare PMS |

## Items that need a product or legal decision before launch

1. **Healthcare PMS feature list:** confirm each of the 10 modules and 12 capabilities against the real product.
2. **Compliance wording:** the site makes **no** HIPAA, GMP, FSSAI, AYUSH, 21 CFR Part 11 or GST-certification claims. Any compliance statement needs written legal sign-off first.
3. **Integrations:** payment gateways, Tally, WhatsApp, e-invoicing, barcode/RFID and similar items are all labelled as custom development. Mark them verified only after a working connector exists.
4. **Platforms:** cloud, web and mobile statements are framed as delivery options, not app-store listings.
5. **Pricing:** no prices appear anywhere, and `SoftwareApplication` structured data is intentionally **not rendered** because it would need verified offers or ratings.
6. **Reviews and ratings:** `VERIFIED_REVIEW_PROFILES` in `lib/software/catalog.ts` is empty. Add a platform (e.g. Google, Clutch) only with a verified profile URL and permission to use the platform's branding.
7. **Spanish copy:** `/es/software/*` pages render, but product copy is English-only. They are `noindex`, canonical to English and excluded from the sitemap until Spanish copy is approved.
8. **Product imagery:** all product visuals are code-rendered concept illustrations labelled "Product concept · sample data". Replace them with real screenshots (WebP/AVIF, with alt text) once they are available and contain no real patient or customer data.

## Demo-request pipeline

* Form: `components/software/demo-request-form.tsx`, page `/software/request-demo`, plus an embedded form on every software page.
* API: `app/api/demo-request/route.ts`, with validation (zod), honeypot, minimum fill time, rate limit (5/min/IP) and a duplicate guard (10 min).
* **Delivery:** live on the Vercel production deployment, storing to Supabase `contact_inquiries` with `source = 'software_demo_request'` and sending a Resend email to hello@hypercodeit.com (the same backend as the contact form). Local development and Vercel preview deployments only validate and log a redacted summary. `DEMO_REQUEST_DELIVERY=live|dry-run` overrides this.
* If storing the lead fails, the visitor sees an error and can retry. If only the notification email fails, the lead is kept and the failure is logged.
