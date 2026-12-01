# Keshari Travels — Next.js Frontend

A modern Next.js (App Router) frontend for Keshari Travels. This repository provides the client-facing website, reusable UI components, and API routes used by the frontend for enquiries, hotels, blogs, packages, media and admin flows.

## Quick Start

Prerequisites:
- Node.js 18+ (or compatible)
- npm, yarn, or pnpm

Install dependencies:

```bash
npm install
# or pnpm install
# or yarn
```

Run development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
npm run start
```

Lint/format (if configured):

```bash
npm run lint
npm run format
```

## Project Overview

- **App entry & routing**: [app](app)
- **React UI components**: [components](components)
- **Shared libraries & helpers**: [lib](lib)
- **API routes (serverless endpoints)**: [app/api](app/api) and [api](api)
- **Public assets**: [public](public)
- **Scripts & tooling**: [scripts](scripts)
- **Type definitions**: [types](types)

Key frontend features:
- Uses Next.js App Router with server components and client components where needed.
- Form handling with server actions and client-side helpers (see components/contact/EnquiryForm.tsx).
- Built-in API routes for enquiries, hotels, media, packages, blogs, careers, banners and authentication under `app/api` and `api` folders.

Notable files:
- Enquiry form UI: [components/contact/EnquiryForm.tsx](components/contact/EnquiryForm.tsx)
- Global styles and layout: [app/layout.tsx](app/layout.tsx)
- Site configuration: [lib/site-config.ts](lib/site-config.ts) and [data/site-config.json](data/site-config.json)

## Environment & Secrets

This project keeps environment variables in `vercel-env-vars.txt` for reference. When deploying (e.g., to Vercel), add the required environment variables via your host's dashboard or use the file as a reference.

Typical env values:
- `NEXT_PUBLIC_API_URL` — if the frontend talks to a separate API
- Any storage, auth or media service keys used by the API routes

## Running & Testing Locally

1. Install dependencies.
2. Add required environment variables (see `vercel-env-vars.txt`).
3. Run `npm run dev` and open http://localhost:3000.

There are lightweight scripts in the `scripts` folder for common tasks (seeding, admin unlock, diagnostics).

## Deployment

This project is ready for Vercel deployment (Next.js first-class). Typical steps:

1. Connect the repository to Vercel.
2. Add environment variables shown in `vercel-env-vars.txt`.
3. Use the default build command: `npm run build` and `npm start` or let Vercel handle it.

## Guide: Update Banners (Except Home Page)

This section is for how to update the other pages banners and data.

Important:
- **Home page banner is NOT managed here.** Home page banners are managed from Admin Panel (database banners).
- This guide is only for **other page hero banners** like Packages, Hotels, Blogs, About, Career.

### Where to update

You need to update this file:
- [data/site-config.json](data/site-config.json)

Inside this file, go to:
- `pages -> <pageName> -> hero`

Example page names already available:
- `packages`
- `hotels`
- `blogs`
- `about`
- `career`

### Where to keep images

Upload banner images in:
- [public/images](public/images)

Then use image path like:
- `/images/your-image-name.jpg` or png whatever is your extension

Do not use local system path like `C:\...`.

### What fields to change in hero

Under each page hero, update these keys:
- `img.sm` -> mobile image
- `img.md` -> tablet image
- `img.lg` -> desktop image
- `bg_image` -> optional background image (if used by that page)
- `badge` -> small top label text
- `title` -> main heading
- `subtitle` -> supporting text

### Example

If you want to update Hotels hero banner, edit:
- `pages.hotels.hero`

Sample structure:

```json
"hotels": {
	"hero": {
		"bg_image": "/images/hotels-hero-desktop.jpg",
		"img": {
			"sm": "/images/hotels-hero-mobile.jpg",
			"md": "/images/hotels-hero-tablet.jpg",
			"lg": "/images/hotels-hero-desktop.jpg"
		},
		"badge": "Premium Stays",
		"title": "Luxury Hotels & Resorts",
		"subtitle": "Book your stay at premium properties with world-class amenities."
	}
}
```

### Quick checklist before finalizing

1. Image is placed in [public/images](public/images)
2. JSON path is correct: `pages.<page>.hero`
3. Image paths start with `/images/`
4. Commas and quotes are valid in JSON
5. Open page in browser and verify mobile/tablet/desktop banner

### Home page banner note (for clarity)

Home page hero banner is dynamic and comes from Admin Panel banners (database).
- If at least one active banner exists in backend, home page shows backend banner(s).
- Default home banner is used only when backend has zero active banners (or API fetch fails).

## Contributing

- Follow existing code patterns (App Router, server/client component split).
- Run lint and format before opening PRs.
- Add brief notes to `docs/implementation-log.md` when you change architecture or key behavior.

## Where to Look Next

- Pages & routes: [app](app)
- Reusable components: [components](components)
- API routes & backend helpers: [app/api](app/api) and [api](api)
- Scripts: [scripts](scripts)

## License

Specify your project's license here (e.g., MIT) or add a `LICENSE` file.

3/22/2026
3/26/2026
