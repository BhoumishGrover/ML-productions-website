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

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
