# domidev.net

Domenico Valentino’s portfolio. Next.js exports the site as static HTML.

## Develop

```bash
npm ci
npm run dev
```

## Build (static)

```bash
npm run build
```

The exported site lands in `out/`.

Run `node --test tests/field.test.mjs` with Node 22.18 or newer to check the ASCII grid, pointer interaction and wave cycle.

## Portfolio content

- Projects and public links: `components/work.tsx`
- About, contact and CV links: `app/page.tsx`
- Intro and motion controls: `components/hero.tsx`
- ASCII animation: `lib/field.ts`. Move the pointer to shift the waves or tap to send a pulse. The waves compress into a pointer-responsive strip on scroll. Pausing or using reduced motion keeps the art in the intro.
- Downloadable CVs: `public/cv/`
- Search and social metadata: `app/layout.tsx`

Keep confidential project methods and partner details out of the public copy.
Updating a CV means replacing its PDF in `public/cv/`.

## Posting a set

1. Drop the recording in `public/sets/` (e.g. `public/sets/basement-tape-001.mp3`).
   YouTube and SoundCloud links work too, no file needed.
2. Add an entry to `SETS` in [`lib/sets.ts`](lib/sets.ts):

```ts
{
  title: "Basement Tape 001",
  date: "2026-09-01",
  style: "late night",
  length: "1:14:20",
  media: { kind: "audio", src: "/sets/basement-tape-001.mp3" },
  // or: media: { kind: "video", src: "/sets/basement-tape-001.mp4" },
  // or: media: { kind: "youtube", id: "abc123xyz" },
  // or: media: { kind: "soundcloud", url: "https://soundcloud.com/…" },
}
```

3. Place the newest entry first. The section is hidden while the list is empty.
