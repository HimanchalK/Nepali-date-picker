import React, { useState } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import BSDatePicker from '@/components/BSDatePicker/BSDatePicker';

const cell = (label: string) => screen.getByRole('gridcell', { name: label });
const input = () => screen.getByLabelText('Date Input (BS)') as HTMLInputElement;
const typeInto = (el: HTMLInputElement, text: string) =>
  fireEvent.change(el, { target: { value: text, selectionStart: text.length } });

describe('BSDatePicker', () => {
  describe('rendering', () => {
    it('renders the input, header and grid for the given month', () => {
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} />);
      expect(input()).toHaveValue('2081/01/01');
      expect(screen.getByRole('grid', { name: 'Baishakh 2081' })).toBeInTheDocument();
      expect(screen.getByLabelText('Select Month')).toHaveValue('0');
      expect(screen.getByLabelText('Select Year')).toHaveValue('2081');
      // Baishakh 2081 has 31 days.
      expect(cell('31 Baishakh 2081')).toBeInTheDocument();
      expect(screen.queryByRole('gridcell', { name: '32 Baishakh 2081' })).toBeNull();
    });

    it('starts on the correct weekday (1 Baishakh 2081 was a Saturday)', () => {
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} />);
      const firstWeek = screen.getAllByRole('row')[1];
      const cells = Array.from(firstWeek.children);
      expect(cells).toHaveLength(7);
      expect(cells[6]).toHaveAccessibleName('1 Baishakh 2081');
      cells.slice(0, 6).forEach((c) => expect(c).toHaveAttribute('aria-hidden', 'true'));
    });

    it('labels cells with the full date and marks only the selected one', () => {
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 5 }} />);
      expect(cell('5 Baishakh 2081')).toHaveAttribute('aria-selected', 'true');
      expect(cell('6 Baishakh 2081')).toHaveAttribute('aria-selected', 'false');
    });

    it('renders an empty input when value is null', () => {
      render(<BSDatePicker value={null} onChange={() => {}} />);
      expect(input()).toHaveValue('');
      expect(screen.queryAllByRole('gridcell', { selected: true })).toHaveLength(0);
    });

    it('follows locale prop changes after mount', () => {
      const { rerender } = render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} locale="en" />);
      rerender(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} locale="np" />);
      expect(screen.getByRole('grid', { name: 'वैशाख २०८१' })).toBeInTheDocument();
      expect(cell('१ वैशाख २०८१')).toHaveTextContent('१');
    });
  });

  describe('selection', () => {
    it('calls onChange with the clicked date (no time fields without withTime)', () => {
      const onChange = jest.fn();
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} onChange={onChange} />);
      fireEvent.click(cell('15 Baishakh 2081'));
      expect(onChange).toHaveBeenCalledWith({ year: 2081, month: 0, day: 15 });
      expect(input()).toHaveValue('2081/01/15');
    });

    it('respects a controlled value', () => {
      const onChange = jest.fn();
      const { rerender } = render(<BSDatePicker value={{ year: 2081, month: 0, day: 5 }} onChange={onChange} />);
      fireEvent.click(cell('10 Baishakh 2081'));
      expect(onChange).toHaveBeenCalledWith({ year: 2081, month: 0, day: 10 });
      // Not updated until the parent passes the new value.
      expect(cell('5 Baishakh 2081')).toHaveAttribute('aria-selected', 'true');

      rerender(<BSDatePicker value={{ year: 2081, month: 3, day: 10 }} onChange={onChange} />);
      expect(cell('10 Shrawan 2081')).toHaveAttribute('aria-selected', 'true');
      expect(input()).toHaveValue('2081/04/10');
    });

    it('disables dates outside minDate/maxDate and ignores clicks on them', () => {
      const onChange = jest.fn();
      render(
        <BSDatePicker
          defaultValue={{ year: 2081, month: 0, day: 15 }}
          minDate={{ year: 2081, month: 0, day: 10 }}
          maxDate={{ year: 2081, month: 0, day: 20 }}
          onChange={onChange}
        />
      );
      expect(cell('9 Baishakh 2081')).toBeDisabled();
      expect(cell('10 Baishakh 2081')).toBeEnabled();
      expect(cell('20 Baishakh 2081')).toBeEnabled();
      expect(cell('21 Baishakh 2081')).toBeDisabled();
      fireEvent.click(cell('5 Baishakh 2081'));
      expect(onChange).not.toHaveBeenCalled();
    });

    it('starts empty, not on an out-of-bounds today, when no defaultValue is given', () => {
      render(<BSDatePicker minDate={{ year: 2081, month: 0, day: 1 }} maxDate={{ year: 2081, month: 0, day: 31 }} />);
      // Today (from the real clock) is after Baishakh 2081.
      expect(input()).toHaveValue('');
      expect(screen.getByRole('grid', { name: 'Baishakh 2081' })).toBeInTheDocument();
    });

    it('opens on the minDate month when the default is before it', () => {
      render(<BSDatePicker value={null} minDate={{ year: 2085, month: 4, day: 1 }} />);
      expect(screen.getByRole('grid', { name: 'Bhadra 2085' })).toBeInTheDocument();
    });

    it('withTime: emits the time with the date, and time changes with the date', () => {
      const onChange = jest.fn();
      render(<BSDatePicker withTime defaultValue={{ year: 2081, month: 0, day: 1 }} onChange={onChange} />);
      fireEvent.click(cell('3 Baishakh 2081'));
      expect(onChange).toHaveBeenLastCalledWith({ year: 2081, month: 0, day: 3, hour: 12, minute: 0, second: 0 });

      fireEvent.click(screen.getByRole('button', { name: 'AM' }));
      expect(onChange).toHaveBeenLastCalledWith({ year: 2081, month: 0, day: 3, hour: 0, minute: 0, second: 0 });
    });

    it('withTime and no date yet: keeps the time and applies it on date selection', () => {
      const onChange = jest.fn();
      render(<BSDatePicker withTime defaultValue={null} minDate={{ year: 2081, month: 0, day: 1 }} onChange={onChange} />);
      fireEvent.click(screen.getByRole('button', { name: 'AM' }));
      expect(onChange).not.toHaveBeenCalled();
      // Shown month is today's (or minDate's); pick its first enabled day.
      const firstEnabled = screen.getAllByRole('gridcell').find((c) => c.tagName === 'BUTTON' && !(c as HTMLButtonElement).disabled)!;
      fireEvent.click(firstEnabled);
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ hour: 0, minute: 0 }));
    });
  });

  describe('typed input', () => {
    it('auto-inserts slashes and commits a complete valid date', () => {
      const onChange = jest.fn();
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} onChange={onChange} />);
      typeInto(input(), '20810315');
      expect(input()).toHaveValue('2081/03/15');
      expect(onChange).toHaveBeenCalledWith({ year: 2081, month: 2, day: 15 });
      expect(screen.getByRole('grid', { name: 'Asar 2081' })).toBeInTheDocument();
    });

    it('accepts Devanagari digits', () => {
      const onChange = jest.fn();
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} onChange={onChange} />);
      typeInto(input(), '२०८१०३१५');
      expect(onChange).toHaveBeenCalledWith({ year: 2081, month: 2, day: 15 });
    });

    it('shows Devanagari digits in the np locale and still parses typing', () => {
      const onChange = jest.fn();
      render(<BSDatePicker locale="np" defaultValue={{ year: 2081, month: 0, day: 1 }} onChange={onChange} />);
      expect(input()).toHaveValue('२०८१/०१/०१');
      typeInto(input(), '२०८१/०३/१५');
      expect(input()).toHaveValue('२०८१/०३/१५');
      expect(onChange).toHaveBeenCalledWith({ year: 2081, month: 2, day: 15 });
    });

    it('switches input digits when the header language toggle is used', () => {
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} />);
      fireEvent.click(screen.getByLabelText('Toggle Language'));
      expect(input()).toHaveValue('२०८१/०१/०१');
    });

    it('Backspace after a slash works with Devanagari display', () => {
      render(<BSDatePicker locale="np" defaultValue={{ year: 2081, month: 0, day: 1 }} />);
      const el = input();
      el.focus();
      el.setSelectionRange(8, 8);
      fireEvent.keyDown(el, { key: 'Backspace' });
      expect(el).toHaveValue('२०८१/००/१');
    });

    it('does not commit a date that does not exist', () => {
      const onChange = jest.fn();
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} onChange={onChange} />);
      typeInto(input(), '20810132'); // Baishakh 2081 has 31 days
      expect(onChange).not.toHaveBeenCalled();
      expect(input()).toHaveAttribute('aria-invalid', 'true');
      fireEvent.blur(input());
      expect(input()).toHaveValue('2081/01/01');
    });

    it('does not commit a typed date outside minDate/maxDate', () => {
      const onChange = jest.fn();
      render(
        <BSDatePicker
          defaultValue={{ year: 2081, month: 0, day: 15 }}
          minDate={{ year: 2081, month: 0, day: 10 }}
          maxDate={{ year: 2081, month: 0, day: 20 }}
          onChange={onChange}
        />
      );
      typeInto(input(), '20810125');
      expect(onChange).not.toHaveBeenCalled();
      fireEvent.keyDown(input(), { key: 'Enter' });
      expect(onChange).not.toHaveBeenCalled();
      expect(input()).toHaveValue('2081/01/15');
    });

    it('keeps the partially typed text when the parent re-renders', () => {
      function Parent() {
        const [, setTick] = useState(0);
        return (
          <>
            <button onClick={() => setTick((t) => t + 1)}>rerender</button>
            <BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} />
          </>
        );
      }
      render(<Parent />);
      typeInto(input(), '2082');
      fireEvent.click(screen.getByText('rerender'));
      expect(input()).toHaveValue('2082');
    });

    it('Backspace right after a slash deletes the digit before it', () => {
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 1 }} />);
      const el = input();
      el.focus();
      el.setSelectionRange(8, 8); // "2081/01/|01"
      fireEvent.keyDown(el, { key: 'Backspace' });
      expect(el).toHaveValue('2081/00/1');
    });
  });

  describe('popover mode', () => {
    it('opens on click, closes after picking a date', () => {
      render(<BSDatePicker mode="popover" defaultValue={{ year: 2081, month: 0, day: 1 }} />);
      expect(screen.queryByRole('grid')).toBeNull();
      fireEvent.click(input());
      fireEvent.click(cell('2 Baishakh 2081'));
      expect(screen.queryByRole('grid')).toBeNull();
      expect(input()).toHaveValue('2081/01/02');
    });

    it('Enter on a valid typed date commits it without opening the popover', () => {
      const onChange = jest.fn();
      render(<BSDatePicker mode="popover" defaultValue={{ year: 2081, month: 0, day: 1 }} onChange={onChange} />);
      typeInto(input(), '20810205');
      fireEvent.keyDown(input(), { key: 'Enter' });
      expect(onChange).toHaveBeenLastCalledWith({ year: 2081, month: 1, day: 5 });
      expect(screen.queryByRole('grid')).toBeNull();
    });

    it('Enter closes an open popover', () => {
      render(<BSDatePicker mode="popover" defaultValue={{ year: 2081, month: 0, day: 1 }} />);
      fireEvent.click(input());
      expect(screen.getByRole('grid')).toBeInTheDocument();
      fireEvent.keyDown(input(), { key: 'Enter' });
      expect(screen.queryByRole('grid')).toBeNull();
      // And Enter while closed must not re-open it.
      fireEvent.keyDown(input(), { key: 'Enter' });
      expect(screen.queryByRole('grid')).toBeNull();
    });

    it('Escape closes the popover and returns focus to the input', () => {
      render(<BSDatePicker mode="popover" defaultValue={{ year: 2081, month: 0, day: 1 }} />);
      fireEvent.click(input());
      const day = cell('1 Baishakh 2081');
      day.focus();
      fireEvent.keyDown(day, { key: 'Escape' });
      expect(screen.queryByRole('grid')).toBeNull();
      expect(input()).toHaveFocus();
    });

    it('closes on an outside click', () => {
      render(
        <div>
          <span>outside</span>
          <BSDatePicker mode="popover" defaultValue={{ year: 2081, month: 0, day: 1 }} />
        </div>
      );
      fireEvent.click(input());
      fireEvent.mouseDown(screen.getByText('outside'));
      expect(screen.queryByRole('grid')).toBeNull();
    });
  });

  describe('keyboard navigation in the grid', () => {
    const tabbable = () => screen.getAllByRole('gridcell').filter((c) => c.getAttribute('tabindex') === '0');

    it('has exactly one tabbable cell: the selected day', () => {
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 12 }} />);
      expect(tabbable()).toEqual([cell('12 Baishakh 2081')]);
    });

    it('keeps a tabbable, enabled cell when minDate disables the 1st', () => {
      render(<BSDatePicker value={null} minDate={{ year: 2081, month: 0, day: 10 }} maxDate={{ year: 2081, month: 0, day: 20 }} />);
      expect(tabbable()).toEqual([cell('10 Baishakh 2081')]);
    });

    it('moves with the arrow keys', () => {
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 12 }} />);
      fireEvent.keyDown(cell('12 Baishakh 2081'), { key: 'ArrowRight' });
      expect(cell('13 Baishakh 2081')).toHaveFocus();
      fireEvent.keyDown(cell('13 Baishakh 2081'), { key: 'ArrowDown' });
      expect(cell('20 Baishakh 2081')).toHaveFocus();
      expect(tabbable()).toEqual([cell('20 Baishakh 2081')]);
    });

    it('crosses into the next and previous month', () => {
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 31 }} />);
      fireEvent.keyDown(cell('31 Baishakh 2081'), { key: 'ArrowRight' });
      expect(screen.getByRole('grid', { name: 'Jestha 2081' })).toBeInTheDocument();
      expect(cell('1 Jestha 2081')).toHaveFocus();

      fireEvent.keyDown(cell('1 Jestha 2081'), { key: 'ArrowLeft' });
      expect(cell('31 Baishakh 2081')).toHaveFocus();

      fireEvent.keyDown(cell('31 Baishakh 2081'), { key: 'PageDown' });
      // Jestha 2081 has 32 days, so day 31 exists.
      expect(cell('31 Jestha 2081')).toHaveFocus();
    });

    it('does not move onto days outside minDate/maxDate', () => {
      render(<BSDatePicker defaultValue={{ year: 2081, month: 0, day: 10 }} minDate={{ year: 2081, month: 0, day: 10 }} />);
      const start = cell('10 Baishakh 2081');
      start.focus();
      fireEvent.keyDown(start, { key: 'ArrowLeft' });
      fireEvent.keyDown(start, { key: 'ArrowUp' });
      expect(start).toHaveFocus();
      expect(tabbable()).toEqual([start]);
    });

    it('does not reset focus when the parent re-renders', () => {
      let rerenderParent: () => void = () => {};
      function Parent() {
        const [, setTick] = useState(0);
        rerenderParent = () => setTick((t) => t + 1);
        return <BSDatePicker defaultValue={{ year: 2081, month: 0, day: 12 }} />;
      }
      render(<Parent />);
      fireEvent.keyDown(cell('12 Baishakh 2081'), { key: 'ArrowRight' });
      act(() => rerenderParent());
      expect(tabbable()).toEqual([cell('13 Baishakh 2081')]);
    });
  });

  describe('header navigation', () => {
    it('moves between months and across the year boundary', () => {
      render(<BSDatePicker defaultValue={{ year: 2081, month: 11, day: 1 }} />);
      fireEvent.click(screen.getByLabelText('Next Month'));
      expect(screen.getByRole('grid', { name: 'Baishakh 2082' })).toBeInTheDocument();
      fireEvent.click(screen.getByLabelText('Previous Month'));
      fireEvent.click(screen.getByLabelText('Previous Month'));
      expect(screen.getByRole('grid', { name: 'Falgun 2081' })).toBeInTheDocument();
    });

    it('disables navigation past minDate/maxDate', () => {
      render(
        <BSDatePicker
          defaultValue={{ year: 2081, month: 0, day: 15 }}
          minDate={{ year: 2081, month: 0, day: 1 }}
          maxDate={{ year: 2081, month: 1, day: 10 }}
        />
      );
      expect(screen.getByLabelText('Previous Month')).toBeDisabled();
      fireEvent.click(screen.getByLabelText('Next Month'));
      expect(screen.getByLabelText('Next Month')).toBeDisabled();
    });

    it('disables navigation past the end of the supported range', () => {
      render(<BSDatePicker defaultValue={{ year: 2100, month: 11, day: 1 }} />);
      expect(screen.getByLabelText('Next Month')).toBeDisabled();
    });
  });
});
