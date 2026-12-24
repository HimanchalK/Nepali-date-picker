# Revamp Progress

Handoff notes. Last updated: 2026-12-24.

**Workflow:** work happens on `main`; the revamp branch is merged and deleted. Push only when the owner says so. No AI attribution in commits or PRs.

## Current state

The project is a shadcn registry (`registry.json`) served straight from GitHub. The picker is React DayPicker with a BS `dateLib` and its own look, modelled on the printed Nepali wall patro.

- `src/registry/nepali/lib/nepali-date-data.ts`: month lengths, BS 1975 to 2100.
- `src/registry/nepali/lib/nepali-date.ts`: conversion, formatting, parsing.
- `src/registry/nepali/lib/nepali-date-lib.ts`: `dateLib` for React DayPicker.
- `src/registry/nepali/ui/`: calendar, date and range picker, typed input.
- `src/components/ui/`: unmodified shadcn components, used by the pickers and the site.
- `src/components/site/`, `src/components/docs/`: the website.

## Decisions

- Values are `Date`, as in shadcn. `BSDate` exists only for conversion.
- Locale codes are `en` and `ne` (was `np`).
- Each registry item lists all its files instead of depending on sibling items, so it installs from GitHub, a URL or a local file.
- Popover triggers use `buttonVariants` rather than `asChild`, so the same source works on Radix and Base UI.
- The picker no longer copies shadcn's look (owner's choice, 2026-12-22, replacing the earlier "exactly like shadcn"). It still takes its colours from the user's theme, plus `--saturday`, which the registry adds.
- Site design: a patro hanging on a mint wall. The owner loves the calendar itself, so leave it alone. Everything around it is a familiar object doing its usual job: taped install slip with a "Copied" stamp, bus ticket, school form, leave letter, shop bill and wedding card with working pickers, code in a ruled school copy, a light switch for dark mode, folder tabs for the docs. Avoid plain web UI. The masthead is a calm hill morning (Machhapuchhre, terraces, a stupa) with "It’s 2083 in Nepal"; the owner found the earlier crimson one too much like Hamro Patro, so keep it soft and let the calendar be the loudest thing. Page headings use `font-title`, not `font-poster`. Kalam is for anything filled in by pen, Anek Devanagari for the rest, Geist Mono for code.
- Docs are three pages: `/docs`, `/docs/examples`, `/docs/reference`. Old URLs redirect in `next.config.ts`.

- Forms (2026-12-24): `name` submits the AD date (`yyyy-MM-dd`), never BS text. `NepaliDateInput` used to submit its text. Clicking the chosen day again keeps it; clearing is a button.
- `nepali-picker-parts.tsx` holds what the pickers share, so the fiscal year picker installs without the calendar.
- A fiscal year is identified by its starting year (2083 is 2083/84). A period is `{ from, to }`, both days included.
- The project now covers form fields for Nepal, not only dates. The name, repo and domain stay "Nepali Date Picker"; the site's title and description are in `src/lib/site.ts`.
- Address values are ids, so names can be corrected. Selects are native: they work on phones and in forms as they are.
- Don't use `toLocaleString("ne")`: Chrome has no Nepali data and falls back to English digits, while Node has it, so tests pass.
- Amounts are numbers in rupees, up to 99 kharab. Text that is not an amount is refused while typing, never reinterpreted: a pasted "-500" must not become 500.
- Phone numbers are checked by shape, not against a list of operator prefixes, because new ones keep appearing and installed copies don't update. Landline area codes are from Google's libphonenumber.
- No PAN field (owner's choice, 2026-12-24): with no published checksum, all it could do was count nine digits.
- Native lists open through `open-on-click.ts`. Chromium on Linux drops a long list under the pointer when it fits neither above nor below, and the release of the opening click then picks an entry. In the calendar that changed the month and led to the popover closing.
- No width axis on Anek Devanagari: it nearly tripled the font files.

## Data corrections (2026-12-22)

Compared with four published npm datasets, then with calendar sites:

| Year | Change | Source |
| --- | --- | --- |
| 2083 | Aswin 31, Mangsir 29, Poush 30, Magh 29 | Hamro Patro |
| 2062 | Baishakh 30, Jestha 32 | Hamro Patro |
| 2087 | Mangsir 30, Poush 29 | Hamro Patro |
| 1993 | Asar 31, Shrawan 32 | nepalicalendar.rat32.com |
| 1991 | Mangsir 29, Poush 30 | two npm datasets only, no calendar found |

2096 (364 days) and 2099 match Hamro Patro and were left alone.

## Address data (2026-12-24)

- From `sagautam5/local-states-nepal` (MIT). Compared with `nepali-geo-pro-max` and Wikipedia: all 753 local levels match, and the total of 6,743 wards is the official one.
- Two ward counts are disputed: Janakpurdham (25, `nepali-geo-pro-max` has 24) and Ilam (12, Wikipedia has 10).
- About 100 English and Nepali spellings were corrected, mostly after Wikipedia. Not checked against a government list.
- Mergers of local levels were being discussed in 2026. Add new ids; never reuse old ones.

## Verified after the merge (2026-12-22)

- All four items install from GitHub `main` into a new Vite project, which builds and works in a browser.
- `nepali-date-input` (which includes the pickers) installs into a new Next.js project, keeps `"use client"` and builds.

## Next.js `cacheComponents` (2026-12-22)

New Next.js apps turn it on, and `next build` then fails on `new Date()` in a prerendered client component.

- `NepaliCalendar` wraps itself in `Suspense`, because DayPicker reads the current date.
- Docs use `disabled={(date) => date > new Date()}`, which only runs when the calendar renders. Don't go back to `{ after: new Date() }`.
- Checked in a new Next.js app: builds, and all pickers work in a browser.

## Hosted registry and the shadcn directory (2026-12-24)

- `pnpm build` runs `shadcn build` first, which writes `public/r/` (ignored by git). The site serves it at `/r/{name}.json`, with the list at `/r/registry.json`.
- Namespace: `@nepali`, free in the directory on 2026-12-24. To claim it, open a pull request to `shadcn-ui/ui` that adds this to `apps/v4/registry/directory.json`:

```json
{
  "name": "@nepali",
  "homepage": "https://nepali-ui.vercel.app",
  "url": "https://nepali-ui.vercel.app/r/{name}.json",
  "description": "Form fields for Nepal: Bikram Sambat date pickers, a fiscal year picker, an address picker down to the ward, and rupee and phone inputs.",
  "author": "Himanchal Khatiwada",
  "logo": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' fill='none' stroke='var(--foreground)' stroke-width='2.4' stroke-linecap='round'><rect x='3' y='3' width='26' height='26' rx='3'/><path d='M4 8h24' stroke-width='5' stroke-linecap='butt'/><path d='M19 14c-5-2-9 0-9 5s4 7 8 6 5-5 4-7-4-4-8-3'/></svg>"
}
```

- Once it is merged, `npx shadcn add @nepali/...` works without any setup, and can become the main command in `addCommand`.

## Left to do

- [ ] Directory entry submitted 2026-12-24: https://github.com/shadcn-ui/ui/pull/13359. Once merged, make `@nepali/...` the main install command.

- [x] Domain for now: `nepali-ui.vercel.app`. If it changes, update `SITE_URL` in `src/lib/site.ts`, `homepage` in package.json and registry.json, the README, `public/robots.txt` and the shadcn directory entry.
- [ ] BS 1991 is only backed by two npm datasets. Check it against a published calendar if one turns up.
- [ ] BS 1989: `bikram-sambat` and `@sbmdkl/nepali-date-converter` disagree with our table. Check it too.
- [ ] BS 2084 onwards is not official yet (2084 expected around late January 2027). Check the table when it is published; it also sets the end of fiscal year 2083/84.
- [ ] Check address spellings against a government list.
- [ ] Have a Nepali speaker read the number words in `nepali-amount.ts`. Two npm packages agree on every number, but spell some differently.
