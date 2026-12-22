# Revamp Progress

Handoff notes. Last updated: 2026-12-22.

**Workflow:** work happens on `main`; the revamp branch is merged and deleted. Push only when the owner says so. No AI attribution in commits or PRs.

## Current state

The npm package is gone. The project is now a shadcn registry (`registry.json`) served straight from GitHub, and the picker is shadcn's own Calendar with a BS `dateLib`.

- `src/registry/nepali/lib/nepali-date-data.ts`: month lengths, BS 1975 to 2100.
- `src/registry/nepali/lib/nepali-date.ts`: conversion, formatting, parsing.
- `src/registry/nepali/lib/nepali-date-lib.ts`: `dateLib` for React DayPicker.
- `src/registry/nepali/ui/`: calendar, date and range picker, typed input.
- `src/components/ui/`: unmodified shadcn components, used by the site.

## Decisions

- Values are `Date`, as in shadcn. `BSDate` exists only for conversion.
- Locale codes are `en` and `ne` (was `np`).
- Each registry item lists all its files instead of depending on sibling items, so it installs from GitHub, a URL or a local file.
- Popover triggers use `buttonVariants` rather than `asChild`, so the same source works on Radix and Base UI.
- The site uses shadcn's neutral theme and Geist, so the demos look like stock shadcn.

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

## Verified after the merge (2026-12-22)

- All four items install from GitHub `main` into a new Vite project, which builds and works in a browser.
- `nepali-date-input` (which includes the pickers) installs into a new Next.js project, keeps `"use client"` and builds.

## Left to do

- [ ] Production domain from the owner: then set `homepage` in package.json, and `metadataBase` and `openGraph.url` in `src/app/layout.tsx`. The preview image (`public/og-image.png`) needs `metadataBase` for its absolute URL.
- [ ] BS 1991 is only backed by two npm datasets. Check it against a published calendar if one turns up.
