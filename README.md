# ML Productions website

> ## ⚠️ READ THIS FIRST: adding new content to the editor needs one extra step outside the code
>
> **If you add a new kind of content that Michelle edits, you must also add its name to a filter on Sanity's website.**
> **If you skip this, her edits to it will save but never appear on the live site, and nothing will show an error.**
>
> The full explanation and the exact steps are just below, in "How Michelle's edits reach the website".

---

## How Michelle's edits reach the website

This section assumes you've never used Sanity. It takes about five minutes to read.

### The pieces, in plain words

- **Sanity** is an online service that stores the website's content: Michelle's text, the posters, the FAQ and the studio logos. Think of it as a database with a friendly editing screen.
- **The Studio** is that editing screen. Michelle logs in at **https://ml-productions.sanity.studio**, changes things, and presses **Publish**.
- **The website does not talk to Sanity while visitors are on it.** Instead, every time the site is *built* (turned into finished pages by the host, Vercel or Netlify), a script copies everything from Sanity into the site first (`scripts/fetch-content.ts`). Visitors then get finished pages.
- So **a change in Sanity only shows up after the site is rebuilt.**

### The automatic rebuild

So that Michelle never has to ask anyone to rebuild, there's an automatic chain:

```
Michelle presses Publish in the Studio
        ↓
Sanity notices the change and calls a secret web address   ← the "webhook", set up on Sanity's website
        ↓
That address belongs to the host and means "rebuild now"   ← the "deploy hook" (Vercel) / "build hook" (Netlify)
        ↓
The host rebuilds the site (1–3 minutes), copying the new content from Sanity
        ↓
Her change is live
```

**None of this is in the code.** It's two settings on two websites:

| Where | What | How to find it |
|---|---|---|
| Sanity | The webhook `Rebuild website` | sanity.io/manage → project **ML Productions website** → **API** → **Webhooks** |
| Vercel (during the build) | The deploy hook `sanity-publish` | vercel.com → project → **Settings** → **Git** → **Deploy Hooks** |
| Netlify (from launch) | A build hook | Netlify → site → **Site configuration** → **Build & deploy** → **Build hooks** |

**Moving from Vercel to Netlify:** create a build hook on Netlify, then paste its address into the **URL** box of the same Sanity webhook, replacing Vercel's. Nothing else changes.

The hook address is a password-like secret: anyone who has it can trigger builds (and on Netlify each build costs credits). Keep it only in those dashboards, never in the code, chat or documents.

### 🔴 The filter: the one thing you must keep up to date

The Sanity webhook has a **filter**. It decides which changes count as "rebuild now". It is set to exactly this (decided 2026-12-14):

```
_type in ["siteText", "posterList", "faqList", "logoList"]
```

In words: **"Only rebuild when one of these four kinds of content changes."**

| Name in the filter | What Michelle sees in the Studio menu | Defined in |
|---|---|---|
| `siteText` | Website text | `src/sanity/schemaTypes/siteText.ts` |
| `posterList` | Career posters **and** ML Productions posters (one kind, used twice) | `src/sanity/schemaTypes/posterList.ts` |
| `faqList` | FAQ | `src/sanity/schemaTypes/faqList.ts` |
| `logoList` | Studio logos | `src/sanity/schemaTypes/logoList.ts` |

**Why a filter at all?** Without it, Sanity would rebuild on *every* change it stores, including hidden ones. For example, when Michelle uploads a new poster image, Sanity saves the image file straight away, before she presses Publish. That would start a wasted build. On Netlify every build costs credits (15 of the 300 a month on the free plan), so wasted builds add up.

**Why this list in particular?** It names exactly the four kinds of content the site uses, so nothing else can ever start a build. The price is the rule below.

### 🔴 The rule: when you add a new kind of content

You've added a new kind of content when you create a new file in `src/sanity/schemaTypes/` with `type: "document"` (for example, a new "Press quotes" section). When you do, **also do this**, or the new content will never update on the live site:

1. Open the new file and find its `name:`. For example, `name: "pressQuotes"`. Use this name, **not** the `title:` (the title is only what Michelle sees in the menu).
2. Go to **sanity.io/manage** → **ML Productions website** → **API** → **Webhooks** → click **Rebuild website** → **Edit**.
3. In **Filter**, add the name inside the brackets, in quotes, with a comma:
   ```
   _type in ["siteText", "posterList", "faqList", "logoList", "pressQuotes"]
   ```
4. Click **Save**.
5. Update the table and the filter line in this README.
6. Test it: change something small in the new section in the Studio, press **Publish**, and check that a new build starts in the host's **Deployments** list within a few seconds.

Removing a kind of content? Take its name out of the filter the same way.

You **don't** need to touch the filter when you only add a *field* to an existing kind (for example, a "director" box on posters). The kind's name stays the same.

### "Michelle published, but the site didn't change": checklist

1. **Wait 3 minutes.** A rebuild takes 1–3 minutes.
2. **Did a build start?** Check the host's **Deployments** list.
   - **No new build:** is the content's kind in the filter (above)? Is the webhook **Enabled**? Is its URL the current host's hook?
   - **A build started but failed:** open its log. If the copy script stopped with `Sanity has no "…" content`, something was deleted or unpublished. If Sanity was unreachable, the build stops on purpose and the live site stays on its last good version; rebuild once Sanity is back.
3. **Did she press Publish?** Drafts never trigger a rebuild, and the site only copies *published* content.

### Useful commands (run in this folder)

| Command | What it does |
|---|---|
| `npm run content` | Copies the latest published content from Sanity into the site (also runs automatically before `npm run dev` and `npm run build`) |
| `npx sanity deploy` | Publishes changes to the **editing screen itself** (new fields, new menu items). Needed only when files in `src/sanity/` or `sanity.config.ts` change, never for Michelle's content edits. Needs your Sanity login (`npx sanity login`). |

---

## For developers

### Running it on your computer

1. Use Node 22 (tested with 22.13).
2. `npm install`
3. Optional: copy `.env.example` to `.env.local`. Every setting is optional locally; without them the form prints messages in the terminal instead of sending them, and analytics stays off.
4. `npm run dev`, then open http://localhost:3000.

The first step of `npm run dev` and `npm run build` copies the content from Sanity, so **you need an internet connection**. If Sanity can't be reached, they stop on purpose (see the checklist above).

| Command | What it does |
|---|---|
| `npm run dev` | Copies content, then starts the site at localhost:3000 |
| `npm run build` then `npm run start` | Builds and runs the finished site, as the host does |
| `npm run lint` | Checks the code for mistakes |

### What's where

| Path | What it is |
|---|---|
| `src/app/[[...section]]/page.tsx` | One route for all the main addresses (`/`, `/services`, `/about`, `/productions`, `/contact`, `/faq`). They're the same page; each address scrolls to its section. |
| `src/app/privacy/` | The privacy policy page |
| `src/app/api/contact/route.ts` | The contact form's back end: checks the fields, limits repeat sends (Upstash), checks for spam (Cloudflare Turnstile), sends the email (Resend). The site's only server code. |
| `src/components/Chapters/` | The page's sections |
| `src/components/World/` | The 3D scene behind the page (three.js with React Three Fiber) |
| `src/content/site.ts` | All the site's text in one place: what comes from Sanity, plus interface text kept in code |
| `src/content/sections.ts` | The addresses, and the title and description Google shows for each |
| `src/content/poster-colors.json` | Hand-picked colours for each poster, keyed by its Sanity image ID. A new poster without an entry gets colours Sanity picks from the image. |
| `src/lib/` | Small shared helpers. Each file explains itself at the top. |
| `src/sanity/` | The editing screen's setup: content types (`schemaTypes/`) and menu (`structure.ts`) |
| `scripts/fetch-content.ts` | The script that copies content from Sanity before each build |
| `scripts/import-*.ts` | One-time imports into Sanity, already done. They refuse to overwrite existing content. |
| `src/content/cms.json`, `public/media/cms/` | **Made by the copy script, not by hand.** Ignored by Git; never edit them. |

### Which text Michelle edits, and which is in the code

- **In the Studio (Michelle):** the opening, services, about, section titles, contact details, footer, both poster lists, the FAQ and the studio logos.
- **In the code:** buttons, form labels and messages, and the film-slate labels (`src/content/site.ts`); the titles and descriptions Google shows (`src/content/sections.ts`); the privacy policy (`src/app/privacy/page.tsx`).

### Settings (environment variables)

Every setting is listed and explained in `.env.example`. Real values live **only** in the host's dashboard (and your own `.env.local`), never in the code.

`PREVIEW_NOINDEX=1` tells search engines to ignore a site. Set it on preview copies only, **never on the live site**, or Google will drop it.

### Hosting

- **During the build:** a Vercel preview, https://ml-productions-website.vercel.app (hidden from search engines).
- **Live:** Netlify, on Michelle's domain **mlproductions.co**. The domain and its DNS are in Michelle's Cloudflare account.
- Netlify's free plan has **300 credits a month** and each live build costs 15 (about 20 builds). When the credits run out, the site goes offline until the next month. Don't trigger builds you don't need.

### Before you change code

- **This is Next.js 16.** Some of its rules differ from older versions and from most tutorials. Its own docs are in `node_modules/next/dist/docs/`.
- **The `overrides` in `package.json`** force safe versions of three packages inside Sanity's tools. Remove them only when `npm audit` still shows 0 problems without them.
- **Changed anything in `src/sanity/` or `sanity.config.ts`?** Run `npx sanity deploy` so the Studio shows it, and check "The rule" above.
