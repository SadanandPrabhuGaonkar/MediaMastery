# Media Mastery

| Folder | What | Hosted on |
|---|---|---|
| `website/` | The website (Next.js) | Vercel |
| `cms/` | The content admin (Strapi 5) | Render, with Neon (database) and Cloudinary (pictures, videos) |

- **Editing content:** see `website/HANDOVER.md`, Part A.
- **Hosting, accounts and setup:** `website/HANDOVER.md`, Part B.
- **Developer guide:** `website/DEVELOPMENT_GUIDE.md`.

Run locally: `cd cms && npm install && npm run develop` (admin on :1337), then `cd website && npm install && npm run dev` (site on :3101).
