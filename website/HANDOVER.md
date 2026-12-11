# Media Mastery: Handover

Two parts. **Part A** is for the client's team (filling in content). **Part B** is for whoever hosts and maintains the site.
Technical detail lives in `DEVELOPMENT_GUIDE.md`.

---

## Part A: Filling in the content (client)

Everything on the site is edited in **Strapi** (the admin panel). No code needed.
Open the admin, then **Content Manager** on the left.

### Where each thing lives

| You want to change | Go to | Notes |
|---|---|---|
| Text and sections on a page (Home, Why, Services, Work, Contact, Privacy, Terms, project page) | **Page** → pick the page | Save, then **Publish** |
| Menu, footer, intro posters, small words (buttons, hints) | **Site settings** | Save |
| Services (name, photo, description, video) | **Service** | Changes apply everywhere it appears |
| Projects / portfolio cards | **Work** | Appears on Home and Our Work |
| Numbers (key figures) | **Figure** | |
| Client logos | **Logo** | |
| Messages sent from the contact form | **Enquiry** | Tick `handled` when dealt with |

### Writing rules
- **Headlines:** one line per row. `*word*` makes it the bright accent colour, `~word~` a softer accent.
- **Lists** (tags, poster lines): one item per row.
- **Every picture has an Alt field.** Write a short description of the picture.
- Always **Publish** after saving a Page. The site updates within about a minute.

### Pictures
Upload in the Media Library (or straight into a field). Use JPG/WebP, about 2000px wide at most, under 500 KB where possible.

### Videos (paste a link, do not upload)
1. Upload the video to the company's video host (Cloudflare R2, or Cloudinary).
2. Copy the **direct link** ending in `.mp4`.
3. Paste it in the video field.

Rules:
- **Hero, service strips and reels need a direct `.mp4` link.** They autoplay silently on a loop, which YouTube and Vimeo cannot do.
- Long films can be a YouTube or Vimeo link (only once the embed player is added, see Part B).
- Google Drive and Dropbox share links do **not** work.
- Format: MP4 (H.264), 1080p or smaller, under about 15 MB for hero and reels. File names without spaces.

### Still to provide (placeholders are live right now)
- Final hero video and hero project names
- Real testimonials
- Transforming Goa website address
- WhatsApp number and Facebook page confirmation
- Real privacy and terms text (current text is a draft, needs legal review)
- The inbox where contact-form enquiries should arrive

---

## Part B: Setup and hosting (developer)

### Accounts to create (in the client's name)
Domain + DNS · Vercel (site) · Strapi host (Railway, Render or Strapi Cloud) · Cloudflare R2 (videos) · Resend (email) · GitHub (code).

### Repos
| Folder | What |
|---|---|
| `media-mastery-blocks` | the website (Next.js). Main version. |
| `media-mastery-cms` | Strapi 5 |
| `media-mastery` | original build, kept for reference only |

Neither repo has a remote yet: create the client's GitHub repos and push, with a clean commit and tag first.

### Go-live checklist
1. **Commit and tag** both repos (there is uncommitted work from the client rounds).
2. **Back up Strapi:** `npm run strapi export -- --no-encrypt` in the CMS folder.
3. **Host Strapi** with Postgres (not SQLite) and persistent storage. Create the admin account. Import the export (or run `npm run seed`).
4. **Create two API tokens** in Strapi: a read-only one (`STRAPI_TOKEN`) and a create-only one for the Enquiry type (`STRAPI_FORM_TOKEN`).
5. **Vercel project** from the site repo. Environment variables: `STRAPI_URL`, `STRAPI_TOKEN`, `STRAPI_FORM_TOKEN`, `RESEND_API_KEY`, plus the mail address settings in `lib/mail.ts`.
6. **Content refresh:** the site reads Strapi at build and revalidates about every minute. If it should update instantly, add a Strapi webhook that triggers a Vercel deploy hook.
7. **Email:** connect Resend so enquiries reach the client's inbox (enquiries are also saved in Strapi).
8. **Domain:** connect it in Vercel, set DNS.
9. **Remove `noindex`** in `app/layout.tsx`. Add sitemap and robots, check speed and SEO.
10. **Test on real phones and tablets.** The contact form, the videos, the intro and the page transitions.
11. **Fonts:** confirm the web licence for the Agency font.

### Videos: change needed before handover
Video slots are currently Strapi media fields holding files from `public/video/`. To let the client paste links:
- Change each video field to a **URL (text) field**, with the current `/video/…mp4` file as the fallback when empty.
- Add an embed player for YouTube/Vimeo links in the lightbox. Direct `.mp4` links already work in the normal player.
- Slots: hero, services (home, services, why), showreel, project reels and galleries.

### Known open items
- Legal text, testimonials, Transforming Goa link, crystal video are placeholders.
- Pastel comments 50–56 still Active; 34, 39, 40, 47 waiting on the client.
- Rate limit for the contact form is in memory (resets on restart).
- Tailwind is only converted for some blocks; the rest keep their original CSS (see the guide).

### Handing over access
Give the client: Strapi admin invite, Vercel team invite, GitHub org invite, R2 login. Walk through Part A once on a call.
