# Adding a completed move to /moving-projects

Every case is one JSON file in `src/content/projects/`. Nothing is published until
its `status` is `"published"` and the change is pushed.

## The 3-to-5-minute way

1. Put the job's photos in one folder: only photos you may publish. No faces
   without permission, no house numbers, no car plates, no documents.
2. Run, from the project folder:

       npm run case:new -- "C:\path\to\photos"

   It asks for the facts one at a time: the two cities, the date, the type,
   the home size, movers, hours, the receipt number, the total and whether the
   price may be shown, cost lines, services, COI, elevator, stairs, a short
   note. The folder is optional: without photos the page simply has no gallery.
3. The script converts the photos to WebP, removes all EXIF data (GPS, phone
   model, time), names them after the move, and writes
   `src/content/projects/<slug>.json` as a **draft**, linked to the city pages
   that exist.
4. Open the JSON and finish it:
   - replace each photo's `alt` with what the photo shows;
   - optional: `challenges`, `solutions`, `result`, in your own words;
   - `review` only with the customer's permission (`"permission": true`).
   - no photos of this job? `illustration` may hold one neutral photo from
     `/images/Real/` (boxes, a loaded truck), never `8.jpg`. The card and the
     page then say "Photo from another Easy Move Florida job, not from this
     move." It never goes in the gallery, the schema or the share preview.
5. Preview: `npm run dev`, then open `http://localhost:3000/moving-projects/<slug>`.
   Drafts show only under `npm run dev`, with a red "Draft preview" bar.
6. Publish: set `"status": "published"`, run `npm run build` (it fails on a
   mistake and says which), commit, push.

Or send Claude the photos and the receipt: the same steps, done for you.

## What the build refuses

`scripts/projects.test.ts` runs on every build and fails on:

- a published case with no receipt or invoice number in `source`;
- a date in the future;
- cost lines that do not add up to the total;
- a city page or photo that does not exist, or a photo without real alt text;
- an `illustration` outside `/images/Real/`, or the hero photo `8.jpg`;
- a review without permission;
- a street address, unit number, phone, email or ZIP code anywhere in the case.

## Where a case appears by itself

- `/moving-projects`, with filters by city, type and size;
- its own page, with the cost table, FAQ, links and JSON-LD;
- "Recent moves completed in <City>" on the city page of either end;
- the matching service pages (residential, packing, COI, storage...), from
  `servicePagesFor()` in `src/lib/data/projects.ts`;
- the homepage block (the three newest);
- `sitemap.xml` and `llms.txt`;
- a blog post named in `relatedPost` links to the case and back.

## Statuses

- `draft`: dev preview only, never built for production.
- `published`: live and in the sitemap.
- `archived`: kept in the folder, shown nowhere.

## Analytics

Events sent to Vercel Analytics and the GTM dataLayer, with no personal data:
`case_study_view`, `case_study_gallery_open`, `case_study_quote_click`,
`case_study_phone_click`, `case_study_form_submit`. The last case viewed is
also printed in the owner's lead alert ("viewed case /moving-projects/..."),
so a lead can be traced back to the case. `case_study_booking_conversion` is
not built: the site has no record of a confirmed booking. It needs the CRM.
