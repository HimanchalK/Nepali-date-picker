import {
  formatBSDate,
  fromDevanagariDigits,
  parseBSDateString,
  toDevanagariDigits,
} from '@/lib/bs-calendar/dateUtils';

describe('formatBSDate', () => {
  it('formats with zero padding and a 1-indexed month', () => {
    expect(formatBSDate({ year: 2081, month: 0, day: 5 })).toBe('2081/01/05');
    expect(formatBSDate({ year: 2081, month: 11, day: 31 })).toBe('2081/12/31');
  });

  it('supports Devanagari digits', () => {
    expect(formatBSDate({ year: 2081, month: 0, day: 5 }, { locale: 'np' })).toBe('२०८१/०१/०५');
  });

  it('returns an empty string for null/undefined', () => {
    expect(formatBSDate(null)).toBe('');
    expect(formatBSDate(undefined)).toBe('');
  });
});

describe('parseBSDateString', () => {
  it.each([
    ['2081/01/05', { year: 2081, month: 0, day: 5 }],
    ['2081-12-31', { year: 2081, month: 11, day: 31 }],
    ['2081-1-5', { year: 2081, month: 0, day: 5 }],
    ['  2081/01/05  ', { year: 2081, month: 0, day: 5 }],
    ['२०८१/०१/०५', { year: 2081, month: 0, day: 5 }],
  ])('parses %j', (input, expected) => {
    expect(parseBSDateString(input)).toEqual(expected);
  });

  it.each(['', '2081', '2081/01', '2081/01/05/', '2081/01/05abc', 'abcd/01/05', '81/01/05', '2081/001/05', '2081.01.05'])(
    'rejects %j',
    (input) => {
      expect(parseBSDateString(input)).toBeNull();
    }
  );

  it('round-trips with formatBSDate', () => {
    const date = { year: 2082, month: 6, day: 14 };
    expect(parseBSDateString(formatBSDate(date))).toEqual(date);
    expect(parseBSDateString(formatBSDate(date, { locale: 'np' }))).toEqual(date);
  });
});

describe('digit conversion', () => {
  it('converts both ways and leaves other characters alone', () => {
    expect(toDevanagariDigits(2081)).toBe('२०८१');
    expect(toDevanagariDigits('a1/2')).toBe('a१/२');
    expect(fromDevanagariDigits('२०८१/०१')).toBe('2081/01');
  });
});
