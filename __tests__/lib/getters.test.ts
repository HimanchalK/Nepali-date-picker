import {
  addBSDays,
  convertADToBS,
  convertBSToAD,
  doesBSYearExist,
  getAvailableBSYears,
  getBSDayOfWeek,
  getDaysInBSMonth,
  getFirstDayOfWeek,
  getSupportedADRange,
  getSupportedBSRange,
  getTodayBSDate,
} from '@/lib/bs-calendar/getters';
import { BSDate } from '@/lib/bs-calendar/types';

/** Local-midnight Date from a Y-M-D (1-indexed month), independent of time zone. */
const ad = (y: number, m: number, d: number) => new Date(y, m - 1, d);
const ymd = (date: Date | null) =>
  date && [date.getFullYear(), date.getMonth() + 1, date.getDate()];

/**
 * 1 Baishakh of these BS years fell on these AD dates (published Nepali New
 * Year dates). They pin the dataset to the real calendar at several points.
 */
const NEW_YEARS: [number, [number, number, number]][] = [
  [1975, [1918, 4, 13]],
  [2000, [1943, 4, 14]],
  [2070, [2013, 4, 14]],
  [2075, [2018, 4, 14]],
  [2080, [2023, 4, 14]],
  [2081, [2024, 4, 13]],
  [2082, [2025, 4, 14]],
];

describe('convertADToBS / convertBSToAD', () => {
  it.each(NEW_YEARS)('1 Baishakh %i BS = %j AD', (bsYear, [y, m, d]) => {
    expect(convertADToBS(ad(y, m, d))).toEqual({ year: bsYear, month: 0, day: 1 });
    expect(ymd(convertBSToAD({ year: bsYear, month: 0, day: 1 }))).toEqual([y, m, d]);
  });

  it('converts a mid-year date (Vijaya Dashami 2081 = 2024-10-12)', () => {
    expect(convertADToBS(ad(2024, 10, 12))).toEqual({ year: 2081, month: 5, day: 26 });
  });

  it('ignores the time of day', () => {
    expect(convertADToBS(new Date(2024, 3, 13, 0, 0, 1))).toEqual({ year: 2081, month: 0, day: 1 });
    expect(convertADToBS(new Date(2024, 3, 13, 23, 59, 59))).toEqual({ year: 2081, month: 0, day: 1 });
  });

  it('maps every day in the range to the right AD day and back', () => {
    const { min, max } = getSupportedBSRange();
    // Independent AD counter in UTC: 1 Baishakh 1975 = 13 Apr 1918.
    const expected = new Date(Date.UTC(1918, 3, 13));
    let bs: BSDate | null = min;
    let count = 0;
    while (bs) {
      const [y, m, d] = [expected.getUTCFullYear(), expected.getUTCMonth(), expected.getUTCDate()];
      // Skip local days that never existed in this zone (e.g. Kiribati skipped 31 Dec 1994).
      if (new Date(y, m, d).getDate() === d) {
        const adDate = convertBSToAD(bs);
        const back = adDate && convertADToBS(adDate);
        const ok =
          !!adDate && ymd(adDate)!.join() === [y, m + 1, d].join() &&
          !!back && back.year === bs.year && back.month === bs.month && back.day === bs.day;
        if (!ok) {
          throw new Error(`${JSON.stringify(bs)} -> ${adDate} (expected ${y}-${m + 1}-${d}) -> ${JSON.stringify(back)}`);
        }
      }
      if (bs.year === max.year && bs.month === max.month && bs.day === max.day) break;
      bs = addBSDays(bs, 1);
      expected.setUTCDate(expected.getUTCDate() + 1);
      count++;
    }
    expect(count).toBeGreaterThan(45_000);
  });

  // Regression: the old implementation subtracted local timestamps and was off
  // by one day across DST changes (e.g. Australia/Sydney). Walking consecutive
  // local calendar days must give consecutive BS days in every time zone.
  it('consecutive AD days map to consecutive BS days (DST-safe)', () => {
    let prev = convertADToBS(ad(2023, 1, 1))!;
    for (let i = 1; i <= 3 * 366; i++) {
      const next = convertADToBS(ad(2023, 1, 1 + i));
      expect(next).toEqual(addBSDays(prev, 1));
      prev = next!;
    }
  });

  it('returns null outside the supported range instead of a made-up date', () => {
    const { min, max } = getSupportedADRange();
    expect(convertADToBS(min)).toEqual(getSupportedBSRange().min);
    expect(convertADToBS(max)).toEqual(getSupportedBSRange().max);
    expect(convertADToBS(new Date(min.getFullYear(), min.getMonth(), min.getDate() - 1))).toBeNull();
    expect(convertADToBS(new Date(max.getFullYear(), max.getMonth(), max.getDate() + 1))).toBeNull();
    expect(convertADToBS(ad(1900, 1, 1))).toBeNull();
    expect(convertADToBS(ad(2050, 1, 1))).toBeNull();
  });

  it('returns null for an invalid Date', () => {
    expect(convertADToBS(new Date('not a date'))).toBeNull();
  });

  it.each<[string, BSDate]>([
    ['day past month end', { year: 2081, month: 0, day: 40 }],
    ['day 0', { year: 2081, month: 0, day: 0 }],
    ['month 12', { year: 2081, month: 12, day: 1 }],
    ['negative month', { year: 2081, month: -1, day: 1 }],
    ['fractional day', { year: 2081, month: 0, day: 1.5 }],
    ['year before range', { year: 1974, month: 0, day: 1 }],
    ['year after range', { year: 2101, month: 0, day: 1 }],
  ])('convertBSToAD returns null for %s', (_, date) => {
    expect(convertBSToAD(date)).toBeNull();
  });
});

describe('addBSDays', () => {
  it('crosses month and year boundaries both ways', () => {
    expect(addBSDays({ year: 2081, month: 11, day: 31 }, 1)).toEqual({ year: 2082, month: 0, day: 1 });
    expect(addBSDays({ year: 2082, month: 0, day: 1 }, -1)).toEqual({ year: 2081, month: 11, day: 31 });
    expect(addBSDays({ year: 2081, month: 0, day: 1 }, 366)).toEqual({ year: 2082, month: 0, day: 1 });
    expect(addBSDays({ year: 2081, month: 0, day: 15 }, 0)).toEqual({ year: 2081, month: 0, day: 15 });
  });

  it('returns null when leaving the range or given invalid input', () => {
    expect(addBSDays(getSupportedBSRange().min, -1)).toBeNull();
    expect(addBSDays(getSupportedBSRange().max, 1)).toBeNull();
    expect(addBSDays({ year: 2081, month: 0, day: 40 }, 1)).toBeNull();
    expect(addBSDays({ year: 2081, month: 0, day: 1 }, 0.5)).toBeNull();
  });
});

describe('getTodayBSDate', () => {
  afterEach(() => jest.useRealTimers());

  it('returns today for the local time zone', () => {
    const now = new Date();
    expect(getTodayBSDate()).toEqual(convertADToBS(now));
  });

  it('uses the requested time zone', () => {
    jest.useFakeTimers();
    // 20:00 UTC on 12 Apr 2024 is already 01:45 on 13 Apr in Kathmandu (UTC+5:45).
    jest.setSystemTime(new Date('2024-04-12T20:00:00Z'));
    expect(getTodayBSDate({ timeZone: 'Asia/Kathmandu' })).toEqual({ year: 2081, month: 0, day: 1 });
    expect(getTodayBSDate({ timeZone: 'UTC' })).toEqual({ year: 2080, month: 11, day: 30 });
  });
});

describe('getDaysInBSMonth', () => {
  it('returns month lengths from the dataset', () => {
    expect(getDaysInBSMonth(2081, 0)).toBe(31);
    expect(getDaysInBSMonth(2081, 1)).toBe(32);
    // 2081 BS has 366 days (2024-04-13 .. 2025-04-13), so Chaitra has 31.
    expect(getDaysInBSMonth(2081, 11)).toBe(31);
  });

  it('returns null for an unknown year or invalid month', () => {
    expect(getDaysInBSMonth(1900, 0)).toBeNull();
    expect(getDaysInBSMonth(2081, 12)).toBeNull();
    expect(getDaysInBSMonth(2081, -1)).toBeNull();
    expect(getDaysInBSMonth(2081, 1.5)).toBeNull();
  });
});

describe('weekdays', () => {
  it('1 Baishakh 2081 was a Saturday', () => {
    expect(getFirstDayOfWeek(2081, 0)).toBe(6);
  });

  it('agrees with the AD weekday for every month in the dataset', () => {
    for (const year of getAvailableBSYears()) {
      for (let month = 0; month < 12; month++) {
        expect(getFirstDayOfWeek(year, month)).toBe(convertBSToAD({ year, month, day: 1 })!.getDay());
      }
    }
  });

  it('getBSDayOfWeek matches the AD weekday', () => {
    const date = { year: 2081, month: 5, day: 26 };
    expect(getBSDayOfWeek(date)).toBe(convertBSToAD(date)!.getDay());
  });

  it('returns null for invalid input', () => {
    expect(getFirstDayOfWeek(1900, 0)).toBeNull();
    expect(getFirstDayOfWeek(2081, 12)).toBeNull();
    expect(getBSDayOfWeek({ year: 2081, month: 0, day: 40 })).toBeNull();
  });
});

describe('years', () => {
  it('doesBSYearExist', () => {
    expect(doesBSYearExist(2081)).toBe(true);
    expect(doesBSYearExist(1800)).toBe(false);
    expect(doesBSYearExist(2081.5)).toBe(false);
  });

  it('getAvailableBSYears is a sorted, contiguous copy', () => {
    const years = getAvailableBSYears();
    expect(years[0]).toBe(1975);
    expect(years[years.length - 1]).toBe(2100);
    years.forEach((y, i) => expect(y).toBe(1975 + i));
    years.push(9999);
    expect(getAvailableBSYears()).not.toContain(9999);
  });
});
