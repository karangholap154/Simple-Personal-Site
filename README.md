# Karan Gholap — Personal Portfolio

Personal portfolio website for **Karan Gholap** ([karangholap.com](https://karangholap.com)), built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

## Features

- **Home** — Introduction, live "Now" activity section, skills overview, featured projects preview, and quick contact actions
- **Projects** — Categorized web and mobile projects fetched from Supabase with deep-linked case study drawer (`?project=<slug>`)
- **Resume** — Education, experience, certifications, and PDF download managed from Supabase
- **Private Academy** — Dedicated overview page for Private Academy Engineering
- **Gallery** — Casual photography gallery with masonry grid, lazy loading, keyboard/touch lightbox, and shareable deep links (`?photo=<name>`)
- **Contact** — Validated contact form saving messages to Supabase with honeypot spam protection
- **Support** — Support page linking to Buy Me a Coffee
- **Admin** — Authenticated control panel (`/admin`) to manage projects, resume entries, site settings, and contact messages
- **Command Palette (`⌘K`)** — Quick navigation, theme toggle, and email copy from anywhere on the site

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, React Router, Tailwind CSS, Radix UI primitives, Framer Motion
- **Data & Auth:** Supabase, TanStack Query
- **Forms & Validation:** React Hook Form, Zod
- **Deployment:** Vercel (with SPA rewrites and auto-generated sitemap on build)

## Local Development

```bash
npm install
cp .env.example .env   # add your Supabase URL and anon key
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Generate `public/sitemap.xml` and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the repository |
| `npm run generate:sitemap` | Regenerate `public/sitemap.xml` from `src/pages/` |
| `npm run optimize:images` | Optimize gallery images via `scripts/optimize-images.py` |

## Environment Variables

See [.env.example](.env.example):

- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Supabase publishable/anon key
