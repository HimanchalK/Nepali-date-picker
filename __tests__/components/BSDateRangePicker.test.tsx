import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import BSDateRangePicker, { nextRange } from '@/components/BSDatePicker/BSDateRangePicker';

const cell = (label: string) => screen.getByRole('gridcell', { name: label });
const d = (year: number, month: number, day: number) => ({ year, month, day });

describe('nextRange', () => {
  it('starts, completes, and restarts a range', () => {
    const empty = { start: null, end: null };
    const started = nextRange(empty, d(2081, 0, 10));
    expect(started).toEqual({ start: d(2081, 0, 10), end: null });
    expect(nextRange(started, d(2081, 0, 20))).toEqual({ start: d(2081, 0, 10), end: d(2081, 0, 20) });
    expect(nextRange({ start: d(2081, 0, 10), end: d(2081, 0, 20) }, d(2081, 1, 1))).toEqual({
      start: d(2081, 1, 1),
      end: null,
    });
  });

  it('orders the ends when the second click is earlier', () => {
    expect(nextRange({ start: d(2081, 1, 5), end: null }, d(2080, 11, 30))).toEqual({
      start: d(2080, 11, 30),
      end: d(2081, 1, 5),
    });
  });

  it('allows a single-day range', () => {
    expect(nextRange({ start: d(2081, 0, 5), end: null }, d(2081, 0, 5))).toEqual({
      start: d(2081, 0, 5),
      end: d(2081, 0, 5),
    });
  });
});

describe('BSDateRangePicker', () => {
  it('selects a range with two clicks and highlights it', () => {
    const onChange = jest.fn();
    render(<BSDateRangePicker defaultValue={{ start: d(2081, 0, 1), end: d(2081, 0, 1) }} onChange={onChange} />);

    fireEvent.click(cell('10 Baishakh 2081'));
    expect(onChange).toHaveBeenLastCalledWith({ start: d(2081, 0, 10), end: null });

    fireEvent.click(cell('12 Baishakh 2081'));
    expect(onChange).toHaveBeenLastCalledWith({ start: d(2081, 0, 10), end: d(2081, 0, 12) });

    expect(cell('10 Baishakh 2081')).toHaveAttribute('aria-selected', 'true');
    expect(cell('12 Baishakh 2081')).toHaveAttribute('aria-selected', 'true');
    expect(cell('11 Baishakh 2081')).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByText('2081/01/10')).toBeInTheDocument();
    expect(screen.getByText('2081/01/12')).toBeInTheDocument();
  });

  it('does not show any day as selected before a range is chosen', () => {
    render(<BSDateRangePicker />);
    expect(screen.queryAllByRole('gridcell', { selected: true })).toHaveLength(0);
  });

  it('is controllable', () => {
    const onChange = jest.fn();
    render(<BSDateRangePicker value={{ start: d(2081, 0, 3), end: d(2081, 0, 6) }} onChange={onChange} />);
    fireEvent.click(cell('20 Baishakh 2081'));
    expect(onChange).toHaveBeenCalledWith({ start: d(2081, 0, 20), end: null });
    // Value is unchanged until the parent updates it.
    expect(cell('3 Baishakh 2081')).toHaveAttribute('aria-selected', 'true');
  });

  it('ignores days outside minDate/maxDate', () => {
    const onChange = jest.fn();
    render(
      <BSDateRangePicker
        defaultValue={{ start: d(2081, 0, 10), end: d(2081, 0, 10) }}
        minDate={d(2081, 0, 5)}
        onChange={onChange}
      />
    );
    expect(cell('4 Baishakh 2081')).toBeDisabled();
    fireEvent.click(cell('4 Baishakh 2081'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
