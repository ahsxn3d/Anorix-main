# Calculator storage plan (no migration in this step)

This is the wire-up plan for when calculator submissions should appear in Cortex. Nothing in this file is applied now. No migration is run. The Request button stays a no-op until Ahsan approves a later wire-up.

## What already exists on anorix.dev (`ep-shy-sun-bdw0dx9w`)

### `QuoteRequest` — recommended store (from migration `7_quote_builder`)

Already on Neon. Fields:

- `id`, `selections` (Json), `ideaMode`, `ideaText`
- `name`, `email`, `phone`, `contactPref`, `company`
- `budgetRange`, `timeline`, `referenceLinks`, `attachmentName`
- `primaryGoal`, `contentReady`
- `status` (default `"NEW"`), `createdAt`, `updatedAt`
- Indexes: `status`, `createdAt`, `email`

This is the right model: structured `selections`, contact fields, and a status Cortex can update. Today nothing in the app writes or reads it. The older `QuoteBuilder` posts to `/api/quote`, which does not exist.

`selections` can already hold the new calculator payload with no schema change:

```json
{
  "packageId": "pro",
  "type": "business",
  "pages": 8,
  "sections": 5,
  "feats": ["cms", "seo"],
  "scenes": 1,
  "stack": "next",
  "design": "custom",
  "extras": ["care"],
  "intent": "estimate",
  "offerAmount": null,
  "estimateRange": null
}
```

`budgetRange` and `timeline` map to the existing columns. `status` starts at `NEW`. Cortex later updates it (for example `IN_REVIEW`, `PROPOSAL_SENT`, `WON`, `LOST` — or the same vocabulary already used on `ContactSubmission`).

### `ContactSubmission` — current inquiries list, not the primary store

Used by `/api/contact` and `submitContactBrief`. The in-repo inquiry list (`getInquiriesData()`) reads this table. It has `status`, `projectType`, `budget`, `timeline`, and a free-text `message`, but no structured selections, intent, or offer amount. Fine as a lead inbox, weak as the calculator record.

### `CustomerOrder` — do not use

This is a paid/confirmed client order (`packageTier`, `amountCents`, `timelineStep`, invoices, files). A calculator request is not an order.

### `QuoteOption` — catalog only

Priced option rows for the unused QuoteBuilder. Not a submission.

There is no `StudioOrder` model in this schema.

## Reuse vs migration

**Reuse `QuoteRequest`.** A migration is not required to start storing requests: intent, offer, package, and the displayed range snapshot can live in `selections`.

**Optional, minimal additive migration later** (only with Ahsan's yes, and only on `ep-shy-sun-bdw0dx9w`). No drops:

- `intent` `String?` — `estimate` | `quote` | `offer` (easier to filter in Cortex than JSON)
- `offerAmountCents` `Int?`
- `packageId` `String?`
- `customerId` `String?` — optional FK to `Customer` when the client is signed in
- `estimateMinCents` `Int?` / `estimateMaxCents` `Int?` — the range shown at submit time, if pricing is set

## How Cortex should read it

This public-site repo has no Cortex UI. In-repo "inquiries" today are `ContactSubmission` via `getInquiriesData()`. Cortex / admin.anorix.dev should, in wire-up:

1. List `QuoteRequest` by `createdAt` desc as dashboard entries, titled from `intent`:
   - `estimate` → "Someone requested an estimate"
   - `quote` → "Someone requested a final quote"
   - `offer` → "Someone made an offer"
2. Show name, email, phone, company, package, the brief selections, timeline, budget comfort, the estimate range (or "pricing not set"), and the offer amount when present.
3. Let Ahsan change `status` on that row. The client-facing order timeline is a separate field on `CustomerOrder` and is not used until a request becomes a real order.
4. Optional convenience: also insert a short `ContactSubmission` pointer (`sourcePage: "/pricing#configure"`, message linking the `QuoteRequest` id) so the existing inquiries list is not empty while the Cortex view is built. Dual-write is wire-up only, not required to store the request.

Until that wire-up ships, the calculator Request button is disabled with "Coming in wire-up".
