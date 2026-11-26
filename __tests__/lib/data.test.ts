import bsMonthDays from '@/lib/bs-calendar/data/bs-month-days.json';

const data = bsMonthDays as Record<string, number[]>;

/**
 * Years whose month lengths don't add up to a real year (365 or 366 days).
 * These rows need checking against an authoritative calendar. When one is
 * corrected, remove it here; the test fails if this list goes stale.
 */
const KNOWN_SUSPECT_YEARS = ['2096'];

describe('bs-month-days.json', () => {
  it('has 12 months of 29-32 days for every year', () => {
    for (const [year, months] of Object.entries(data)) {
      expect({ year, length: months.length }).toEqual({ year, length: 12 });
      for (const days of months) {
        expect(Number.isInteger(days) && days >= 29 && days <= 32).toBe(true);
      }
    }
  });

  it('every year totals 365 or 366 days (except known suspect rows)', () => {
    const bad = Object.entries(data)
      .filter(([, months]) => {
        const total = months.reduce((a, b) => a + b, 0);
        return total !== 365 && total !== 366;
      })
      .map(([year]) => year);
    expect(bad).toEqual(KNOWN_SUSPECT_YEARS);
  });
});
