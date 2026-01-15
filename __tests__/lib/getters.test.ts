import {
  convertADToBS,
  convertBSToAD,
  getTodayBSDate,
  getDaysInBSMonth,
  getFirstDayOfWeek,
  doesBSYearExist,
  getAvailableBSYears,
} from '@/lib/bs-calendar/getters';
import { BSDate } from '@/lib/bs-calendar/types';

describe('getters', () => {
  describe('convertADToBS', () => {
    it('should convert known AD date to correct BS date', () => {
      // 2024-04-13 = 2081-01-01 (Baishakh 1)
      const result = convertADToBS(new Date('2024-04-13'));
      expect(result.year).toBe(2081);
      expect(result.month).toBe(0);
      expect(result.day).toBe(1);
    });

    it('should convert another known date', () => {
      // 2018-04-14 = 2075-01-01
      const result = convertADToBS(new Date('2018-04-14'));
      expect(result.year).toBe(2075);
      expect(result.month).toBe(0);
      expect(result.day).toBe(1);
    });
  });

  describe('convertBSToAD', () => {
    it('should convert BS date back to AD date', () => {
      const bsDate: BSDate = { year: 2081, month: 0, day: 1 };
      const result = convertBSToAD(bsDate);
      expect(result).not.toBeNull();
      if (result) {
        expect(result.getFullYear()).toBe(2024);
        expect(result.getMonth()).toBe(3); // April = 3
        expect(result.getDate()).toBe(13);
      }
    });
  });

  describe('getTodayBSDate', () => {
    it('should return a valid BS date for today', () => {
      const today = getTodayBSDate();
      expect(today.year).toBeGreaterThanOrEqual(2080);
      expect(today.month).toBeGreaterThanOrEqual(0);
      expect(today.month).toBeLessThanOrEqual(11);
      expect(today.day).toBeGreaterThanOrEqual(1);
      expect(today.day).toBeLessThanOrEqual(32);
    });
  });

  describe('getDaysInBSMonth', () => {
    it('should return correct days for Baishakh 2081', () => {
      const days = getDaysInBSMonth(2081, 0);
      expect(days).toBe(31);
    });

    it('should return correct days for Chaitra 2081', () => {
      const days = getDaysInBSMonth(2081, 11);
      expect(days).toBe(30);
    });

    it('should return 0 for non-existent year', () => {
      const days = getDaysInBSMonth(1900, 0);
      expect(days).toBe(0);
    });
  });

  describe('getFirstDayOfWeek', () => {
    it('should return a number between 0 and 6', () => {
      const firstDay = getFirstDayOfWeek(2081, 0);
      expect(firstDay).toBeGreaterThanOrEqual(0);
      expect(firstDay).toBeLessThanOrEqual(6);
    });
  });

  describe('doesBSYearExist', () => {
    it('should return true for year 2081', () => {
      expect(doesBSYearExist(2081)).toBe(true);
    });

    it('should return false for year 1800', () => {
      expect(doesBSYearExist(1800)).toBe(false);
    });
  });

  describe('getAvailableBSYears', () => {
    it('should return an array of years', () => {
      const years = getAvailableBSYears();
      expect(Array.isArray(years)).toBe(true);
      expect(years.length).toBeGreaterThan(50);
      expect(years).toContain(2081);
    });
  });
});
