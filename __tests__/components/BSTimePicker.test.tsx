import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import BSTimePicker, { to12h, to24h } from '@/components/BSDatePicker/BSTimePicker';

describe('12h/24h conversion', () => {
  it.each([
    [0, '12', 'AM'],
    [1, '1', 'AM'],
    [11, '11', 'AM'],
    [12, '12', 'PM'],
    [13, '1', 'PM'],
    [23, '11', 'PM'],
  ] as const)('%i:00 <-> %s %s', (h24, h12, ampm) => {
    expect(to12h(h24, 0)).toEqual({ hour: h12, minute: '00', ampm });
    expect(to24h(Number(h12), ampm)).toBe(h24);
  });
});

describe('BSTimePicker', () => {
  it('shows the given time and emits 24h values', () => {
    const onChange = jest.fn();
    render(<BSTimePicker value={{ hour: 13, minute: 5 }} onChange={onChange} />);
    expect(screen.getByLabelText('Hour')).toHaveValue('1');
    expect(screen.getByLabelText('Minute')).toHaveValue('05');

    fireEvent.click(screen.getByRole('button', { name: 'AM' }));
    expect(onChange).toHaveBeenLastCalledWith({ hour: 1, minute: 5 });

    fireEvent.change(screen.getByLabelText('Minute'), { target: { value: '75' } });
    fireEvent.blur(screen.getByLabelText('Minute'));
    expect(onChange).toHaveBeenLastCalledWith({ hour: 1, minute: 59 });
  });

  it('follows value changes from the parent', () => {
    const { rerender } = render(<BSTimePicker value={{ hour: 9, minute: 0 }} onChange={() => {}} />);
    rerender(<BSTimePicker value={{ hour: 0, minute: 30 }} onChange={() => {}} />);
    expect(screen.getByLabelText('Hour')).toHaveValue('12');
    expect(screen.getByLabelText('Minute')).toHaveValue('30');
  });
});
