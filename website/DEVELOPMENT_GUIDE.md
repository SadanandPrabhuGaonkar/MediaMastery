# Development Guide

Update this file whenever a block is added or changed.

## Run

| Command | Does |
|---|---|
| `npm run dev` | local site on port 3101 |
| `npm run build && npm start` | production build |
| `npm test` | one test per block |
| `npm run test:e2e` | browser flows (needs Chrome) |

## How a page is made

Strapi or `content/<page>.json` → `lib/content.ts` (`getPage`, `getSite`) → `utils/FullBlockRendererPages.tsx` → `components/blocks/`

- With `STRAPI_URL` and `STRAPI_TOKEN` in `.env.local`, pages and site-wide words come from Strapi. Without them, from `content/`.
- `content/` is the starting copy and the fallback. **Edits made in Strapi are not written back into it.**
- `content/shared.json`: collections used on several pages, referenced as `{ "$ref": "services" }` (relations in Strapi).
- `content/site.json`: navigation, footer, intro posters and the words inside interactive pieces. Client components read it with `useSite()`.
- Footer is placed by each page; the section hand-over effect (`Stage`) by home and why.
- `lib/countries.ts` is reference data, not CMS content.

## Strapi (`../media-mastery-cms`)

| Task | Do |
|---|---|
| Start Strapi | `cd ../media-mastery-cms && npm run develop`, then open http://127.0.0.1:1337/admin (first visit creates your admin account) |
| Start the site | `npm run dev` (edits show on refresh) or `npm run build && npm start` (edits show within about a minute; Strapi must be running to build) |
| Edit a page | Content Manager → Page → change → Save → **Publish** |
| Edit menu, footer, intro posters | Content Manager → Site settings → Save |
| Edit services, work, figures, logos | their own collections; Save applies everywhere they are used |
| Work without Strapi | remove the two lines from `.env.local` |
| Back up | `npm run strapi export -- --no-encrypt` in `../media-mastery-cms`. The database and uploads are not in Git |
| Refill an empty Strapi | `npm run build && npm run seed` (stops if content exists) |

Writing in Strapi:

- Headlines: one line per row. `*words*` are accented, `~words~` soft accent.
- Lists such as tags or poster lines: one item per row. A blank row is kept.
- Each picture has an `Alt` field beside it: that is the description screen readers use here.
- On the project page, the middle sections (overview, galleries, results) are in `projectSections`.
- A new **page address** needs a folder under `app/`; a new **block type** needs a component, an entry in the renderer and in `lib/strapi/model.json`.
- `scripts/model.mjs` in the CMS built the first model. Running it again overwrites changes made in the Content-Type Builder,
  and a field changed there must also be changed in `lib/strapi/model.json`.
- SVG uploads are allowed because the site uses SVG icons. Only give admin access to people you trust.

Before going online: Strapi needs hosting (a hosted site cannot reach Strapi on this Mac), a real database or persistent disk, and file storage.

## Styling

Tailwind v4 without preflight, configured at the top of `app/globals.css`. Variants: `tab:` (≤1024px), `phone:` (≤767px), `tiny:` (≤359px).
Converted to utilities so far: `TeamBlock`, `ManifestoBlock`, `LegalBlock`. Other sections keep their original CSS, because their
effects and breakpoint overrides depend on rule order. Unlayered CSS wins over utilities, so delete a section's rules as you convert it.

## Pictures

Content pictures use `components/ui/media-image.tsx`. Frames that exactly cover their parent use `fill`; frames that overhang for
parallax pass the file's dimensions so the stylesheet keeps control. `sizes` must allow for `object-fit: cover` crops.
Logos, interface SVGs, video posters, the gallery viewer and the canvas intro are served unoptimised or as plain files.

## Contact form

`ContactFormBlock` → `POST /api/contact` (`app/api/contact/route.ts`) → an **Enquiry** in Strapi (Content Manager → Enquiry; tick `handled` when dealt with).

- The thank-you page opens only after the enquiry is saved. If saving fails the note under the button turns into `errors.send` and the visitor stays on the form.
- The route checks everything again on the server, caps field lengths, allows 5 messages per address per 10 minutes (kept in memory, so a restart resets it), and silently drops messages that fill the hidden `website` field.
- Two Strapi keys in `.env.local`: `STRAPI_TOKEN` reads content only; `STRAPI_FORM_TOKEN` can only add enquiries. Neither is sent to the browser.
- Without `STRAPI_URL` and `STRAPI_FORM_TOKEN` the route answers 503 and the form shows the send error, so nobody is thanked for a message that went nowhere.
- Not built yet: an email when a message arrives. Enquiries wait in Strapi until someone looks.
- The e2e tests mock `/api/contact`, so they never add real enquiries.

## Differences from the scaffold skill

Pages keep fixed folders under `app/` (no `[slug]` route). GSAP, Lenis and the custom effects stay. No Arabic or mega menu on this site.
Not every rule is applied yet: most styles are CSS, some CSS uses physical `left`/`right` and `px`, and some effects keep state inside blocks.

## Blocks Index

| Block | Component | Strapi string | Page(s) | Test |
|---|---|---|---|---|
| Hero | `HeroBlock.tsx` | `blocks.hero` | home | `HeroBlock.test.tsx` |
| Figures | `FiguresBlock.tsx` | `blocks.figures` | home, why | `FiguresBlock.test.tsx` |
| Services | `ServicesBlock.tsx` | `blocks.services` | home, services | `ServicesBlock.test.tsx` |
| FeaturedWork | `FeaturedWorkBlock.tsx` | `blocks.featured-work` | home | `FeaturedWorkBlock.test.tsx` |
| Partners | `PartnersBlock.tsx` | `blocks.partners` | home, why | `PartnersBlock.test.tsx` |
| Cta | `CtaBlock.tsx` | `blocks.cta` | home, privacy, terms, why, work, services | `CtaBlock.test.tsx` |
| PageHead | `PageHeadBlock.tsx` | `blocks.page-head` | contact, why, work, services | `PageHeadBlock.test.tsx` |
| WorkList | `WorkListBlock.tsx` | `blocks.work-list` | work | `WorkListBlock.test.tsx` |
| WhyFrames | `WhyFramesBlock.tsx` | `blocks.why-frames` | why | `WhyFramesBlock.test.tsx` |
| Manifesto | `ManifestoBlock.tsx` | `blocks.manifesto` | why | `ManifestoBlock.test.tsx` |
| Process | `ProcessBlock.tsx` | `blocks.process` | why, services | `ProcessBlock.test.tsx` |
| Showreel | `ShowreelBlock.tsx` | `blocks.showreel` | home, why, services | `ShowreelBlock.test.tsx` |
| PosterPull | `PosterPullBlock.tsx` | `blocks.poster-pull` | home | `PosterPullBlock.test.tsx` |
| Testimonials | `TestimonialsBlock.tsx` | `blocks.testimonials` | home, why, services | `TestimonialsBlock.test.tsx` |
| Team | `TeamBlock.tsx` | `blocks.team` | why | `TeamBlock.test.tsx` |
| ContactForm | `ContactFormBlock.tsx` | `blocks.contact-form` | contact | `ContactFormBlock.test.tsx` |
| ServiceMenu | `ServiceMenuBlock.tsx` | `blocks.service-menu` | services | `ServiceMenuBlock.test.tsx` |
| ContactWays | `ContactWaysBlock.tsx` | `blocks.contact-ways` | contact | `ContactWaysBlock.test.tsx` |
| ProjectHead | `ProjectHeadBlock.tsx` | `blocks.project-head` | transforming-goa | `ProjectHeadBlock.test.tsx` |
| ProjectHero | `ProjectHeroBlock.tsx` | `blocks.project-hero` | transforming-goa | `ProjectHeroBlock.test.tsx` |
| ProjectBody | `ProjectBodyBlock.tsx` | `blocks.project-body` | transforming-goa | `ProjectBodyBlock.test.tsx` |
| ProjectOverview | `ProjectOverviewBlock.tsx` | `blocks.project-overview` | transforming-goa | `ProjectOverviewBlock.test.tsx` |
| ProjectGallery | `ProjectGalleryBlock.tsx` | `blocks.project-gallery` | transforming-goa | `ProjectGalleryBlock.test.tsx` |
| ProjectResults | `ProjectResultsBlock.tsx` | `blocks.project-results` | transforming-goa | `ProjectResultsBlock.test.tsx` |
| Campaign | `CampaignBlock.tsx` | `blocks.campaign` | transforming-goa | `CampaignBlock.test.tsx` |
| SimilarWork | `SimilarWorkBlock.tsx` | `blocks.similar-work` | transforming-goa | `SimilarWorkBlock.test.tsx` |
| NextProject | `NextProjectBlock.tsx` | `blocks.next-project` | transforming-goa | `NextProjectBlock.test.tsx` |
| Legal | `LegalBlock.tsx` | `blocks.legal` | privacy, terms | `LegalBlock.test.tsx` |
| ThankYou | `ThankYouBlock.tsx` | `blocks.thank-you` | thank-you | `ThankYouBlock.test.tsx` |
| NotFound | `NotFoundBlock.tsx` | `blocks.not-found` | not-found | `NotFoundBlock.test.tsx` |

## Block Details

### HeroBlock

`blocks.hero` on home

| Field | Type |
|---|---|
| `image` | `StrapiMedia` |
| `video` | `StrapiMedia \| null` |
| `titleLines` | `string[]` |
| `accentFrom` | `number` |
| `lead` | `string` |
| `previousLabel` | `string` |
| `nextLabel` | `string` |
| `previousCaseLabel` | `string` |
| `nextCaseLabel` | `string` |
| `cardLabelSuffix` | `string` |
| `works` | `WorkItem[]` (portfolio projects, picked from the Work collection) |

Sample data: `content/home.json`

### FiguresBlock

`blocks.figures` on home, why

| Field | Type |
|---|---|
| `title` | `TitleLines` |
| `figures` | `Figure[]` |

Sample data: `content/home.json`

### ServicesBlock

`blocks.services` on home, services. Items: Strips share one row (stacked below 1025px)

| Field | Type |
|---|---|
| `anchor` | `string` |
| `title` | `TitleLines` |
| `services` | `Service[]` |

Sample data: `content/home.json`

### FeaturedWorkBlock

`blocks.featured-work` on home. Items: Wrap (two staggered columns; swipe row on phones)

| Field | Type |
|---|---|
| `title` | `TitleLines` |
| `linkLabel` | `string` |
| `linkHref` | `string` |
| `works` | `WorkItem[]` |

Sample data: `content/home.json`

### PartnersBlock

`blocks.partners` on home, why. Items: Drifting columns

| Field | Type |
|---|---|
| `title` | `TitleLines` |
| `logos` | `StrapiMedia[]` |

Sample data: `content/home.json`

### CtaBlock

`blocks.cta` on home, privacy, terms, why, work

| Field | Type |
|---|---|
| `lines` | `string[]` |
| `inputPlaceholder` | `string` |
| `inputLabel` | `string` |
| `noteEmpty` | `string` |
| `noteFilled` | `string` |
| `buttonLabel` | `string` |

Sample data: `content/home.json`

### PageHeadBlock

`blocks.page-head` on contact, why, work

| Field | Type |
|---|---|
| `title` | `string` |
| `lead` | `string` |

Sample data: `content/contact.json`

### WorkListBlock

`blocks.work-list` on work. Items: Wrap, loads in batches of 4

| Field | Type |
|---|---|
| `works` | `WorkItem[]` |
| `allLabel` | `string` |
| `sectorLabel` | `string` |
| `emptyText` | `string` |
| `resetLabel` | `string` |
| `searchPlaceholder` | `string` |
| `searchLabel` | `string` |

Sample data: `content/work.json`

### WhyFramesBlock

`blocks.why-frames` on why

| Field | Type |
|---|---|
| `label` | `string` |
| `frames` | `{ image: StrapiMedia; parallax: string; drift: number; order: number }[]` |

Sample data: `content/why.json`

### ManifestoBlock

`blocks.manifesto` on why

| Field | Type |
|---|---|
| `text` | `string` |

Sample data: `content/why.json`

### ProcessBlock

`blocks.process` on why

| Field | Type |
|---|---|
| `title` | `TitleLines` |
| `steps` | `{ name: string; line: string; image: StrapiMedia }[]` |

Sample data: `content/why.json`

### TeamBlock

`blocks.team` on why. Items: Wrap (4 / 2 columns)

| Field | Type |
|---|---|
| `title` | `TitleLines` |
| `people` | `{ name: string; role: string; image: StrapiMedia }[]` |

Sample data: `content/why.json`

### ContactFormBlock

`blocks.contact-form` on contact

| Field | Type |
|---|---|
| `services` | `Service[]` |
| `legend` | `string` |
| `fields` | `Record<"name" \| "brand" \| "email" \| "message", string>` |
| `errors` | `Record<"name" \| "brand" \| "email" \| "phone", string>` |
| `requiredNote` | `string` |
| `submitLabel` | `string` |
| `preview` | `{ opening: string; fallbackBrand: string; closing: string; emptyServices: string }` |

Sample data: `content/contact.json`

### ContactWaysBlock

`blocks.contact-ways` on contact

| Field | Type |
|---|---|
| `label` | `string` |
| `icon` | `StrapiMedia` |
| `ways` | `{ label: string; value: string; href: string; note?: string }[]` |

Sample data: `content/contact.json`

### ProjectHeadBlock

`blocks.project-head` on transforming-goa

| Field | Type |
|---|---|
| `breadcrumb` | `LinkItem[]` |
| `title` | `string` |
| `logo` | `StrapiMedia` |

Sample data: `content/transforming-goa.json`

### ProjectHeroBlock

`blocks.project-hero` on transforming-goa

| Field | Type |
|---|---|
| `image` | `StrapiMedia` |
| `parallax` | `string` |

Sample data: `content/transforming-goa.json`

### ProjectBodyBlock

`blocks.project-body` on transforming-goa

| Field | Type |
|---|---|
| `navLabel` | `string` |
| `name` | `string` |
| `sector` | `string` |
| `logo` | `StrapiMedia` |
| `ctaLabel` | `string` |
| `ctaHref` | `string` |
| `sections` | `{ anchor: string; label: string }[]` |
| `blocks` | `DynamicZoneProps[]` |

Sample data: `content/transforming-goa.json`

### ProjectOverviewBlock

`blocks.project-overview` on transforming-goa

| Field | Type |
|---|---|
| `anchor` | `string` |
| `title` | `string` |
| `facts` | `{ term: string; value: string }[]` |
| `scopeTerm` | `string` |
| `scope` | `string[]` |

Sample data: `content/transforming-goa.json`

### ProjectGalleryBlock

`blocks.project-gallery` on transforming-goa. Items: Grid with +N viewer, or slider rail

| Field | Type |
|---|---|
| `anchor` | `string` |
| `title` | `string` |
| `lead` | `string` |
| `body` | `string` |
| `bodyLang` | `string` |
| `layout` | `"rail" \| "grid"` |
| `shape` | `"tall" \| "wide"` |
| `label` | `string` |
| `items` | `Asset[]` |

Sample data: `content/transforming-goa.json`

### ProjectResultsBlock

`blocks.project-results` on transforming-goa

| Field | Type |
|---|---|
| `anchor` | `string` |
| `title` | `string` |
| `lead` | `string` |
| `figures` | `Figure[]` |

Sample data: `content/transforming-goa.json`

### CampaignBlock

`blocks.campaign` on transforming-goa. Items: Slider rail

| Field | Type |
|---|---|
| `tag` | `string` |
| `title` | `TitleLines` |
| `body` | `string` |
| `railLabel` | `string` |
| `items` | `Asset[]` |

Sample data: `content/transforming-goa.json`

### SimilarWorkBlock

`blocks.similar-work` on transforming-goa. Items: Scrolling row

| Field | Type |
|---|---|
| `title` | `TitleLines` |
| `logos` | `StrapiMedia[]` |

Sample data: `content/transforming-goa.json`

### NextProjectBlock

`blocks.next-project` on transforming-goa

| Field | Type |
|---|---|
| `eyebrow` | `string` |
| `title` | `string` |
| `href` | `string` |
| `image` | `StrapiMedia` |
| `parallax` | `string` |

Sample data: `content/transforming-goa.json`

### LegalBlock

`blocks.legal` on privacy, terms

| Field | Type |
|---|---|
| `title` | `string` |
| `homeLabel` | `string` |
| `sections` | `{ heading: string; body: LegalPart[] }[]` |
| `note` | `string` |

Sample data: `content/privacy.json`

### ThankYouBlock

`blocks.thank-you` on thank-you

| Field | Type |
|---|---|
| `title` | `TitleLines` |
| `lead` | `string` |
| `links` | `LinkItem[]` |
| `fallbackBrand` | `string` |
| `onWall` | `string` |
| `stamp` | `string` |

Sample data: `content/thank-you.json`

### NotFoundBlock

`blocks.not-found` on not-found

| Field | Type |
|---|---|
| `title` | `TitleLines` |
| `lead` | `string` |
| `links` | `LinkItem[]` |
| `bareTitle` | `string` |
| `restoreLabel` | `string` |
| `pullLabel` | `string` |
| `icon` | `StrapiMedia` |
| `posters` | `{ paper: string; lines: string[]; foot: string }[]` |
| `exits` | `LinkItem[]` |

Sample data: `content/not-found.json`

### ServiceMenuBlock

`blocks.service-menu` on services. Ticks travel to `/contact?service=…`.

| Field | Type |
|---|---|
| `title` | `TitleLines` |
| `services` | `Service[]` (uses each service’s `includes`) |
| `emptyText` | `string` |
| `sendLabel` | `string` |

Sample data: `content/services.json`

## Enquiry emails

`lib/mail.ts` emails the team (MAIL_TO, default hello@mediamastery.in) and sends the sender a thank-you through Resend.
Off until `RESEND_API_KEY` is set; `MAIL_FROM` must be on a domain verified in Resend.

## Hover effects

Every `:hover` style applies from 1025px up (`postcss-desktop-hover.cjs`). Pointer effects in components check `hoverScreen()` from `lib/pointer.ts`.
