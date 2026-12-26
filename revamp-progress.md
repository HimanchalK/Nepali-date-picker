# Revamp Progress

Handoff notes. Last updated: 2026-12-26.

**Workflow:** work happens on `main`. Push only when the owner says so. No AI attribution in commits or PRs.

## Start here (2026-12-26)

- The branch `search-and-display` holds 18 new pieces, finished and tested. It is ahead of `main`, not pushed and not merged: the owner checks it, merges and pushes.
- Until it is merged, start new work from `search-and-display`, not from `main`.
- What was added and why is under "More components". What is open is under "Left to do", and what could come next under "Ideas not started".

How each component is done: its files in `src/registry/nepali/`, an entry in `registry.json`, tests in `__tests__/`, a page in `src/app/docs/components/` listed in `src/lib/docs.ts`, a scene, and a row in the README. Test it before starting the next one.

## Current state

The project is a shadcn registry (`registry.json`) served straight from GitHub. The picker is React DayPicker with a BS `dateLib` and its own look, modelled on the printed Nepali wall patro.

- `src/registry/nepali/lib/nepali-date-data.ts`: month lengths, BS 1975 to 2100.
- `src/registry/nepali/lib/nepali-date.ts`: conversion, formatting, parsing.
- `src/registry/nepali/lib/nepali-date-lib.ts`: `dateLib` for React DayPicker.
- `src/registry/nepali/ui/`: the components, one file each. `registry.json` lists all 28 items.
- `src/components/ui/`: shadcn components, used by the pickers and the site. Changed only for lint (`sidebar.tsx`) and for a gap at the screen edge (`popover.tsx`).
- `src/lib/docs.ts`: every docs page, for the sidebar, page titles, previous/next links and the sitemap.
- `src/components/site/`, `src/components/home/`, `src/components/docs/`: the website.

## Decisions

- Values are `Date`, as in shadcn. `BSDate` exists only for conversion.
- Locale codes are `en` and `ne` (was `np`).
- Each registry item lists all its files instead of depending on sibling items, so it installs from GitHub, a URL or a local file.
- Popover triggers use `buttonVariants` rather than `asChild`, so the same source works on Radix and Base UI.
- The picker no longer copies shadcn's look (owner's choice, 2026-12-22, replacing the earlier "exactly like shadcn"). It still takes its colours from the user's theme, plus `--saturday`, which the registry adds.
- Site design (2026-12-24, replacing the paper objects): calm navy on white, dark mode, and one red line. The line is the top stroke of नेपाली running across the page, and the calendar hangs from it. The logo is ने cut from the same stroke, with no tile. The owner loves the calendar itself, so leave it alone, and wants the rest calm: “it’s just a UI library”. Follow Vercel’s Web Interface Guidelines, except Title Case headings and `Intl` for Nepali digits. Anek Devanagari for text, Geist Mono for code.
- Docs: a shadcn sidebar with one page per component under `/docs/components/`. Old URLs redirect in `next.config.ts`.

- Forms (2026-12-24): `name` submits the AD date (`yyyy-MM-dd`), never BS text. `NepaliDateInput` used to submit its text. Clicking the chosen day again keeps it; clearing is a button.
- `nepali-picker-parts.tsx` holds what the pickers share, so the fiscal year picker installs without the calendar.
- A fiscal year is identified by its starting year (2083 is 2083/84). A period is `{ from, to }`, both days included.
- The project covers form fields for Nepal, not only dates, and is called Nepali UI. The site's title and description are in `src/lib/site.ts`.
- Address values are ids, so names can be corrected. Selects are native: they work on phones and in forms as they are.
- Don't use `toLocaleString("ne")`: Chrome has no Nepali data and falls back to English digits, while Node has it, so tests pass.
- Amounts are numbers in rupees, up to 99 kharab. Text that is not an amount is refused while typing, never reinterpreted: a pasted "-500" must not become 500.
- Phone numbers are checked by shape, not against a list of operator prefixes, because new ones keep appearing and installed copies don't update. Landline area codes are from Google's libphonenumber.
- No PAN field (owner's choice, 2026-12-24): with no published checksum, all it could do was count nine digits.
- `NepaliDateInput` stops clicks in its popover from bubbling. React passes them through the portal to `InputGroupAddon`, which focuses the text field, and the popover closed whenever its month or year list was clicked.
- In a range, days outside a month are only shown. The same day could be picked in two places.
- Native lists open through `open-on-click.ts`. Chromium on Linux drops a long list under the pointer when it fits neither above nor below, and the release of the opening click then picks an entry. In the calendar that changed the month and led to the popover closing.
- No width axis on Anek Devanagari: it nearly tripled the font files.

## Typing, search and forms (2026-12-26)

- `nepali-text-input`: a word stays in English letters until it ends, then the first suggestion is written with `execCommand("insertText")`, the only way that keeps Ctrl+Z. Known words are matched by a folded spelling worked out from the Nepali one, so `nepali-words.ts` is a plain word list. No model, no network.
- `NepaliAddressPicker search` finds places by name (`nepali-address-search.ts`). Typing mistakes are only considered when nothing matches as typed.
- `nepali-layout.ts` is the Romanized Unicode layout as on sajilotyping.com, the third state of the text input's button.
- Birtamod is बिर्तामोड in the address data, at the owner's choice. The source had विर्तामोड.
- `nepali-application-form` is the first block, and the home page's demo.
- Fields take `null` as empty, because React Hook Form replaces `undefined` with the default value. They still emit `undefined`.
- `use-form-reset.ts`: uncontrolled fields return to `defaultValue` when their form is reset. It waits with `setTimeout`: the event fires before the browser resets, which emptied the address again. jsdom with `act` hides this.
- The range picker renders one month on phones. Hiding the second with CSS trapped the arrow keys.
- No holiday list: the official one covers a single year, leaves some dates open and is added to during the year.
- Another project, `sandeshthapa07/nepali-ui-kit` (`@nepali-ui/*` on npm, since 2026-11-30), has the same name and similar fields.

## Site design (2026-12-26, branch `site-motion`)

- Everything moves the way Devanagari is written: things hang from the headline bar. No video files and no motion library. `src/components/scenes/scenes.tsx` draws each film from a step number with the library's own functions, in em tied to the width of the stage.
- The film on the home page plays by itself and has a pause button. Cards play under the pointer or focus. A docs page plays its scene once. With reduced motion they all show the last frame.
- Themes are in `lib/themes.ts` and again in `globals.css`. Each is a pair: `--primary` for the fields, `--brand` for the bar. `--deep` is the stage in both modes.
- Headings and buttons are in Title Case, after Vercel's Web Interface Guidelines. The docs do it with `titleCase`.
- Nothing in `src/registry` changed.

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

## More components (2026-12-26, branch `search-and-display`)

- Added: search, name pair, display, range shortcuts, avatar, map picker, data table, wheel picker, receipt, event calendar, timeline, activity graph, date filter, form steps, code input, countdown, and `nepali-digits`, `nepali-preeti`, `nepali-slug`.
- `nepali-map-data.ts` comes from Acesmndr/nepal-geojson (MIT), simplified with mapshaper to 6%. It includes Limpiyadhura. mesaugat/geoJSON-Nepal does not.
- `nepali-sort.ts` puts क्ष, त्र and ज्ञ after ह, as taught in school. Some dictionaries put them under क, त and ज.
- `use-now.ts` is the one clock for relative times, countdowns and today. It is null on a server.
- The event calendar has no holidays of its own; people pass theirs with `holiday: true`.
- The countdown rounds down, so that nobody counts on time that isn't there.
- The receipt is a drawing of a bill, not billing software approved by the Inland Revenue Department. The docs say so.
- `nepali-preeti.ts` is our own, because the `preeti` package is non-commercial. It reads back 1,589 words written by an independent MIT encoder without a mistake.
- `nepali-slug.ts`: the rules for silent vowels were measured on the place names of the address data. About 82% come out as they are written, apart from v/w and the like.
- Fixed on the way: `timeZone` marked the wrong day as today, and typed dates ignored `startMonth` and `endMonth`.
- Checked: 673 tests in 28 suites, types, lint, `shadcn registry validate` and `pnpm build`. The date tests also pass in UTC, Kathmandu, New York, Sydney, Kiritimati and Pago Pago.
- Checked in a desktop browser at desktop and phone sizes, and by installing all 28 items in a new Vite project with Base UI. Not checked on a real phone.
- If new Tailwind classes don't show up in `next dev`, stop it and delete `.next/dev/cache`.

## Ideas not started

From the owner's list. None is decided or designed.

- School kit
- Payment QR screen
- Citizenship details
- Permanent and temporary address
- Preeti paste button (`nepali-preeti.ts` already does the conversion)
- Number plate

## Left to do

- [ ] Owner: check `search-and-display`, merge and push.
- [ ] Have a Nepali speaker read the Nepali words in the new components (`TEXT` at the top of each file).
- [ ] Try the wheel picker, code input and map on a real Android phone and an iPhone.

- [ ] Have a Nepali speaker read `nepali-words.ts`.
- [ ] Try the text input on a real Android phone and an iPhone.
- [ ] Known: the year dropdown ends at the current year unless `endMonth` is set.

- [ ] Directory entry submitted 2026-12-24: https://github.com/shadcn-ui/ui/pull/13359. Once merged, make `@nepali/...` the main install command.

- [x] Domain for now: `nepali-ui.vercel.app`. If it changes, update `SITE_URL` in `src/lib/site.ts`, `homepage` in package.json and registry.json, the README, `public/robots.txt` and the shadcn directory entry.
- [ ] BS 1991 is only backed by two npm datasets. Check it against a published calendar if one turns up.
- [ ] BS 1989: `bikram-sambat` and `@sbmdkl/nepali-date-converter` disagree with our table. Check it too.
- [ ] BS 2084 onwards is not official yet (2084 expected around late January 2027). Check the table when it is published; it also sets the end of fiscal year 2083/84.
- [ ] Check address spellings against a government list.
- [ ] Have a Nepali speaker read the number words in `nepali-amount.ts`. Two npm packages agree on every number, but spell some differently.
