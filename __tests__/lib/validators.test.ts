import {
  isValidBSDate,
  isDateInRange,
  isDateWithinBounds,
  isSameBSDate,
  compareBSDates,
} from '@/lib/bs-calendar/validators';
import { BSDate } from '@/lib/bs-calendar/types';

describe('validators', () => {
  describe('isValidBSDate', () => {
    it('should return true for valid date', () => {
      expect(isValidBSDate({ year: 2081, month: 0, day: 1 })).toBe(true);
    });

    it('should return true for last day of month', () => {
      expect(isValidBSDate({ year: 2081, month: 0, day: 31 })).toBe(true);
    });

    it('should return false for day 0', () => {
      expect(isValidBSDate({ year: 2081, month: 0, day: 0 })).toBe(false);
    });

    it('should return false for day exceeding month length', () => {
      expect(isValidBSDate({ year: 2081, month: 0, day: 32 })).toBe(false);
    });

    it('should return false for invalid month', () => {
      expect(isValidBSDate({ year: 2081, month: 12, day: 1 })).toBe(false);
      expect(isValidBSDate({ year: 2081, month: -1, day: 1 })).toBe(false);
    });

    it('should return false for non-existent year', () => {
      expect(isValidBSDate({ year: 1800, month: 0, day: 1 })).toBe(false);
    });

    it('should return false for non-integer parts', () => {
      expect(isValidBSDate({ year: 2081.5, month: 0, day: 1 })).toBe(false);
      expect(isValidBSDate({ year: 2081, month: 0.5, day: 1 })).toBe(false);
      expect(isValidBSDate({ year: 2081, month: 0, day: 1.5 })).toBe(false);
      expect(isValidBSDate({ year: NaN, month: 0, day: 1 })).toBe(false);
    });

    it('should return false for null or undefined', () => {
      expect(isValidBSDate(null as unknown as BSDate)).toBe(false);
      expect(isValidBSDate(undefined as unknown as BSDate)).toBe(false);
    });
  });

  describe('isDateInRange', () => {
    const testDate: BSDate = { year: 2081, month: 5, day: 15 };

    it('should return true when date is within range', () => {
      const min: BSDate = { year: 2081, month: 0, day: 1 };
      const max: BSDate = { year: 2081, month: 11, day: 30 };
      expect(isDateInRange(testDate, min, max)).toBe(true);
    });

    it('should return true when date equals min', () => {
      const min: BSDate = { year: 2081, month: 5, day: 15 };
      const max: BSDate = { year: 2081, month: 11, day: 30 };
      expect(isDateInRange(testDate, min, max)).toBe(true);
    });

    it('should return true when date equals max', () => {
      const min: BSDate = { year: 2081, month: 0, day: 1 };
      const max: BSDate = { year: 2081, month: 5, day: 15 };
      expect(isDateInRange(testDate, min, max)).toBe(true);
    });

    it('should return false when date is before min', () => {
      const min: BSDate = { year: 2081, month: 6, day: 1 };
      const max: BSDate = { year: 2081, month: 11, day: 30 };
      expect(isDateInRange(testDate, min, max)).toBe(false);
    });

    it('should return false when date is after max', () => {
      const min: BSDate = { year: 2081, month: 0, day: 1 };
      const max: BSDate = { year: 2081, month: 4, day: 30 };
      expect(isDateInRange(testDate, min, max)).toBe(false);
    });
  });

  describe('compareBSDates', () => {
    it('should return 0 for equal dates', () => {
      const a: BSDate = { year: 2081, month: 5, day: 15 };
      const b: BSDate = { year: 2081, month: 5, day: 15 };
      expect(compareBSDates(a, b)).toBe(0);
    });

    it('should return negative when a < b (year)', () => {
      const a: BSDate = { year: 2080, month: 5, day: 15 };
      const b: BSDate = { year: 2081, month: 5, day: 15 };
      expect(compareBSDates(a, b)).toBeLessThan(0);
    });

    it('should return positive when a > b (month)', () => {
      const a: BSDate = { year: 2081, month: 6, day: 15 };
      const b: BSDate = { year: 2081, month: 5, day: 15 };
      expect(compareBSDates(a, b)).toBeGreaterThan(0);
    });

    it('should return negative when a < b (day)', () => {
      const a: BSDate = { year: 2081, month: 5, day: 10 };
      const b: BSDate = { year: 2081, month: 5, day: 15 };
      expect(compareBSDates(a, b)).toBeLessThan(0);
    });
  });

  describe('isDateWithinBounds', () => {
    const date: BSDate = { year: 2081, month: 5, day: 15 };

    it('treats missing bounds as open', () => {
      expect(isDateWithinBounds(date)).toBe(true);
      expect(isDateWithinBounds(date, null, null)).toBe(true);
    });

    it('is inclusive on both ends', () => {
      expect(isDateWithinBounds(date, date, date)).toBe(true);
    });

    it('rejects dates outside either bound', () => {
      expect(isDateWithinBounds(date, { year: 2081, month: 5, day: 16 })).toBe(false);
      expect(isDateWithinBounds(date, undefined, { year: 2081, month: 5, day: 14 })).toBe(false);
    });
  });

  describe('isSameBSDate', () => {
    it('compares the calendar day and ignores time', () => {
      expect(isSameBSDate({ year: 2081, month: 0, day: 1, hour: 3 }, { year: 2081, month: 0, day: 1 })).toBe(true);
      expect(isSameBSDate({ year: 2081, month: 0, day: 1 }, { year: 2081, month: 0, day: 2 })).toBe(false);
      expect(isSameBSDate(null, { year: 2081, month: 0, day: 1 })).toBe(false);
    });
  });
});
