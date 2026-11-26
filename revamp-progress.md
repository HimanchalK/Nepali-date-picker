# Revamp Progress

Context file for humans and AI agents picking up this work. Branch: `fix/core-logic-and-tests` (commits `8f4cb55`, `f025cb6`). Last updated: 2026-11-26.

## What was asked

1. Audit the repo (no edits): conversion data, picker architecture/deps, bugs, tests; propose a fix plan ordered by risk.
2. Phase 1 (current): fix core conversion logic and picker functionality, with proper tests.
3. Phase 2 (next): revamp the UI. **The owner will provide UI guidelines; do not restyle before receiving them.**

## Key facts

- Data: `src/lib/bs-calendar/data/bs-month-days.json` — `{ "<BS year>": [12 month lengths] }`, BS 1975–2100 (AD 1918-04-13 → 2044-04-12). Month index 0 = Baishakh.
- Anchor: 1 Baishakh 2081 BS = 2024-04-13 AD (Saturday).
- Library entry `nepali-date-picker` = server-safe utilities (`src/lib/bs-calendar`). Entry `nepali-date-picker/components` = React components (`src/components/BSDatePicker`), bundled with a `"use client"` banner.
- Components: `BSDatePicker` (input + header + grid + optional time), `BSDateRangePicker`, `BSTimePicker`. Hand-rolled React, Tailwind classes with shadcn-style tokens, `lucide-react` icon. No date library.

## Decisions made

- **Invalid / out-of-range → `null`**, never throw, never fabricate. Applies to `convertADToBS`, `convertBSToAD`, `getTodayBSDate`, `addBSDays`, `getDaysInBSMonth`, `getFirstDayOfWeek`. (Breaking type change, accepted.)
- **Conversion counts calendar days via `Date.UTC(y, m, d)`** of the Date's *local* calendar day; time of day ignored. `convertBSToAD` returns local midnight.
- **"Today" defaults to the runtime's local zone**; opt-in `timeZone` option/prop (e.g. `"Asia/Kathmandu"`).
- **Selected value can be `null`** (`value={null}` / `defaultValue={null}` = empty). Without `defaultValue`, start on today, or empty if today is outside `minDate`/`maxDate`. `onChange` still only emits `BSDate` (no clearing).
- **Time fields (`hour/minute/second`) are emitted only when `withTime`** is set.
- **Range picker** gained optional `value`/`defaultValue`; `onChange` optional.
- **Input text is stored as ASCII**; Devanagari is display-only for `locale="np"`. Typing accepts both scripts.
- **Styling untouched** in Phase 1 (existing classNames kept) because the UI will be redone.
- **BS 2096 data row not edited** (sums to 364 days) — no authoritative source yet. Flagged in `__tests__/lib/data.test.ts` (`KNOWN_SUSPECT_YEARS`).
- **Props-to-state sync uses `useOnChange`** (`src/components/BSDatePicker/hooks.ts`, "adjust state during render") instead of `useEffect` + `setState` (React Compiler lint rule).
- **Not done on purpose**: moving docs-only deps out of `dependencies` (needs lockfile decision, see below).

## Done (Phase 1)

Conversion (`src/lib/bs-calendar`):
- DST/timezone off-by-one fixed; precomputed year offsets + binary search.
- Out-of-range/invalid inputs return `null`.
- New: `addBSDays`, `getBSDayOfWeek`, `getSupportedBSRange`, `getSupportedADRange`, `isDateWithinBounds`, `isSameBSDate`, `toDevanagariDigits`/`fromDevanagariDigits`, `formatBSDate(date, { locale })`.
- Strict `parseBSDateString` (regex, accepts Devanagari); integer checks in validators.

Picker (`src/components/BSDatePicker`):
- Typed input respects min/max; Enter commits + closes (no toggle); caret preserved mid-edit; partial text survives re-renders; Backspace/Delete across slashes.
- Grid: arrows/Home/End/PageUp/PageDown, crosses months, never focuses disabled days, one tabbable cell, focus stable across parent re-renders; `role="row"` structure.
- Escape closes popover and refocuses input; outside click closes.
- Aria: full-date cell labels, `aria-selected` only when selected, `aria-current="date"` for today, combobox role in popover mode.
- Range picker no longer marks today as selected; uses shared `compareBSDates`.
- `"use client"` in component files + tsup banner on the components bundle only.

Build/docs:
- tsup DTS build fixed (TS5074, `incremental: false`); `"types"` export condition first; split tsup config (lib vs components).
- READMEs rewritten for current API; docs-site snippets fixed to import components from `nepali-date-picker/components`.
- `next build` passes; pages checked via headless Chromium screenshots.

Tests (124 passing):
- `__tests__/lib/`: getters (anchors, full-range day-by-day check vs independent UTC counter, DST-safe consecutive days, nulls, weekdays), data integrity, dateUtils, validators.
- `__tests__/components/`: BSDatePicker, BSDateRangePicker, BSTimePicker (behavior + a11y + keyboard).
- `npm run test:tz` (`scripts/test-timezones.mjs`) runs lib tests under UTC, Asia/Kathmandu, America/New_York, Australia/Sydney, Pacific/Kiritimati, Pacific/Pago_Pago. Jest cannot change TZ in-process; one process per zone.

## Left to do

Blocked on owner:
- [ ] **BS 2096 data**: verify against an authoritative patro and correct; then remove it from `KNOWN_SUSPECT_YEARS`. Consider re-verifying all years > ~2090 (projections).
- [ ] **Package manager**: choose npm or pnpm. Repo has tracked `package-lock.json` and untracked `pnpm-lock.yaml` + `pnpm-workspace.yaml` (contains unfilled `set this to true or false` placeholders).
- [ ] **Dependencies** (after the above): move `next`, `next-themes`, `framer-motion`, `@radix-ui/*`, `class-variance-authority`, `clsx`, `tailwind-merge` to devDependencies; remove `react`/`react-dom` from `dependencies` (keep as peers); add `lucide-react` as a peer; regenerate lockfile.
- [ ] **UI guidelines** for Phase 2.

Phase 2 (UI revamp), when guidelines arrive:
- [ ] Restyle components per guidelines; keep behavior covered by existing tests (update label/role queries only if markup changes intentionally).
- [ ] Decide default value: empty by default would remove the SSR/client "today" hydration-mismatch risk.
- [ ] Decide whether components should ship their own CSS instead of requiring Tailwind + shadcn tokens.
- [ ] Make `BSDatePickerCell`'s `React.memo` effective (stable callbacks) or drop it.

Minor / pre-existing:
- [ ] Lint errors in untouched files: `src/components/theme-toggle.tsx`, `src/components/docs/code-block.tsx`, `src/app/docs/installation/page.tsx`.
- [ ] Docs site metadata warning: `metadataBase` not set.
- [ ] `package.json` repository/bugs URLs are placeholders (`yourusername`).

## How to verify

```bash
npm test            # 124 tests
npm run test:tz     # calendar tests in 6 time zones
npx tsc --noEmit -p .
npx eslint src __tests__ scripts
npm run build:lib   # tsup; components bundle must start with "use client"
npx next build
```
