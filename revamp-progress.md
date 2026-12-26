# Revamp Progress

Handoff notes. Last updated: 2026-12-26.

**Workflow:** work happens on `main`. Push only when the owner says so. No AI attribution in commits or PRs.

## Start here (2026-12-26)

- The 18 new pieces, the Sky redesign with the new receipt, and the language switch with motion are finished, tested and merged into `main`. Start new work from `main`.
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
- Site design: see "Sky (2026-12-26)". The owner loves the calendar itself, so leave it alone. Follow Vercel's Web Interface Guidelines, with Title Case headings and `Intl` never used for Nepali digits. Anek Devanagari for text, Geist Mono for code.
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
- Fonts (2026-12-26): Figtree for English, Noto Sans Devanagari for Nepali, in `layout.tsx`. `globals.css` makes semibold 500 and bold 600, so everything is a step lighter, and `font-language-override: "NEP"` gives the Nepali shapes of झ, ५ and ८ (Safari needs `lang="ne"` for them). Hind and Poppins draw Nepali digits as 1, 2, 3.

## Typing, search and forms (2026-12-26)

- `nepali-text-input`: a word stays in English letters until it ends, then the first suggestion is written with `execCommand("insertText")`, the only way that keeps Ctrl+Z. Known words are matched by a folded spelling worked out from the Nepali one, so `nepali-words.ts` is a plain word list. No model, no network.
- `NepaliAddressPicker search` finds places by name (`nepali-address-search.ts`). Typing mistakes are only considered when nothing matches as typed.
- `nepali-layout.ts` is the Romanized Unicode layout as on sajilotyping.com, the third state of the text input's button.
- Birtamod is बिर्तामोड in the address data, at the owner's choice. The source had विर्तामोड.
- `nepali-application-form` is the first block.
- Fields take `null` as empty, because React Hook Form replaces `undefined` with the default value. They still emit `undefined`.
- `use-form-reset.ts`: uncontrolled fields return to `defaultValue` when their form is reset. It waits with `setTimeout`: the event fires before the browser resets, which emptied the address again. jsdom with `act` hides this.
- The range picker renders one month on phones. Hiding the second with CSS trapped the arrow keys.
- No holiday list: the official one covers a single year, leaves some dates open and is added to during the year.
- Another project, `sandeshthapa07/nepali-ui-kit` (`@nepali-ui/*` on npm, since 2026-11-30), has the same name and similar fields.

## Sky (2026-12-26, merged from `sky-home`)

Replaces the blue and crimson design. The owner rejected flat, saturated colour and chose this from the mockups in `.claude/mockups/` (ignored by git).

- A morning sky behind the header and first screen, an evening sky in dark mode (`--sky`, `--sky-middle`, `--sky-low`). The header has the colour the gradient starts with, so there is no seam.
- The line on top of ने runs across the page in the header, and the form on the home page hangs from a bar a little wider than itself. The logo sits at the same place on every page, at the left edge, with the docs menu button after it (at the right end on a phone).
- `self-filling-form.tsx` is the film of the home page: a pointer fills in real fields once, when they come into view. `play-form.ts` moves the pointer and sends the fields real input events, so their own lists open and their own code writes the Nepali name. The fields are inert while it plays. It stops, filled in, as soon as someone presses a field, and that press is passed on to the field. With reduced motion it only plays when asked, and the pointer jumps.
- `comparison.tsx` works out both columns with real code, so it cannot claim what is not so.
- `/docs/sources` lists what the facts are based on, from `src/lib/sources.ts`. Every new component or tool that states a rate, a rule or a list adds its sources there. Finance tools and others are planned.
- The facts under "Checked Against Published Sources" are written by hand in `page.tsx`. Correct them when the data changes.
- Search (`site/search.tsx`, Ctrl K or ⌘K, and the list on the home page) is the library's own `nepali-search.ts` over `lib/docs.ts`. Each page has `keywords` in Nepali and in English letters, and a `sample`. Give a new component both.
- The docs are grouped by what a component is for: dates, people, places, money, lists, forms, functions.
- Themes (`lib/themes.ts`, and again in `globals.css`) set `--primary` and `--brand` (ने, the line on top, the bar of the form). Only the default Sky has two colours, blue and red. The sky itself stays.
- `src/components/scenes/scenes.tsx` draws a small film for each component, in em tied to the width of the stage. Cards play under the pointer or focus, a docs page plays its scene once, and with reduced motion they show the last frame.
- Nothing in `src/registry` changed, except the receipt.
- Checked with axe on every page in light and dark, and with every theme on the home page. What it still reports is in the registry: the calendar's day buttons, whose names are dates in words and leave out the small AD number.
- Not checked on a real phone.

## Language, motion and speed (2026-12-26, merged from `language`)

- "ENG | NP" in the header is the language of the components, not of the site. The site itself is in English. (A version that translated the whole site was turned down.) The choice is `data-language` on `<html>`, kept in `localStorage` and set by a script in the layout before the first paint.
- Every live example, its code and the form on the home page follow it: `useLanguage()` (`lib/language.ts`) gives `locale`, `t(en, ne)` and `say(word)`.
- Words of the examples are in `lib/samples.ts`, once for each language. A new demo takes `locale` and `say` from `useLanguage()`. `codeIn()` writes the example code from the same list: it adds `locale="ne"` and swaps whole strings. Every Nepali word there may stand for only one English word; a test checks it. `<Example fixed>` keeps an example that is about one language, and `en` gives code that differs more.
- Names in lists that are searched or sorted stay in Nepali in both, because that is what the examples show.
- `nepali-text-input`: the ने button that went round three ways of typing was not understood. It is now a menu that names each way and shows what it does. A hint, "Type “namaste” to write नमस्ते", shows in an empty field until the first word was written (`hint={false}` turns it off).
- Motion follows Emil Kowalski's rules: strong ease-out, under 300 ms, only `translate`, `scale` and `opacity`, nothing on what is opened by keyboard many times (search). In `globals.css`: `press` for buttons (scale 0.97 while pressed), `lift` for cards that are links, `settle` for the first screen, `reveal` for sections, tied to the scrolling by CSS alone. With reduced motion only fades are left. Changes of colour theme go through `smoothly()`.
- No underline appears under the pointer. Links in text always have a faint one, which gets darker.
- Demos are one file for each page in `components/docs/demos/`, so a page loads only its own. Don't gather them in one file again.
- Drawings of the scenes are rendered on the server (`StillScene`) and the player (`scenes/scene.tsx`) is loaded when one plays. Drawings out of sight are not laid out (`content-visibility`). "All Components" went from 2.0 to 0.7 s to its largest text, on a throttled phone profile in headless Chromium.
- The Nepali words of the examples have not been read by a second native speaker.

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
- Receipt (2026-12-26): the `sheet` layout follows अनुसूची ५ in the department's notice on the 26th amendment of the VAT Rules (2081). Rice is exempt from VAT, so examples must not tax it. The paper is white with black ink in every theme, because dark mode printed pale text. `printReceipt` hides the rest of the page with `:has()`.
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
