import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import BSDatePicker from '@/components/BSDatePicker/BSDatePicker';

describe('BSDatePicker', () => {
  it('renders input field', () => {
    render(<BSDatePicker mode="inline" />);
    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
  });

  it('renders calendar grid', () => {
    render(<BSDatePicker mode="inline" />);
    const grid = screen.getByRole('grid');
    expect(grid).toBeInTheDocument();
  });

  it('shows month and year in header', () => {
    render(<BSDatePicker mode="inline" defaultValue={{ year: 2081, month: 0, day: 1 }} />);
    // Should show "Baishakh" or year selector
    expect(screen.getByLabelText('Select Month')).toBeInTheDocument();
    expect(screen.getByLabelText('Select Year')).toBeInTheDocument();
  });

  it('calls onChange when date is selected', () => {
    const handleChange = jest.fn();
    render(
      <BSDatePicker 
        mode="inline" 
        defaultValue={{ year: 2081, month: 0, day: 1 }} 
        onChange={handleChange}
      />
    );
    
    // Click on day 15
    const day15 = screen.getByRole('gridcell', { name: /15/i });
    fireEvent.click(day15);
    
    expect(handleChange).toHaveBeenCalled();
  });

  it('respects controlled value', () => {
    const { rerender } = render(
      <BSDatePicker 
        mode="inline" 
        value={{ year: 2081, month: 0, day: 5 }} 
        onChange={() => {}}
      />
    );
    
    // Check that day 5 is selected
    const day5 = screen.getByRole('gridcell', { name: /5/i });
    expect(day5).toHaveAttribute('aria-selected', 'true');
    
    // Update value
    rerender(
      <BSDatePicker 
        mode="inline" 
        value={{ year: 2081, month: 0, day: 10 }} 
        onChange={() => {}}
      />
    );
    
    const day10 = screen.getByRole('gridcell', { name: /10/i });
    expect(day10).toHaveAttribute('aria-selected', 'true');
  });

  it('disables dates outside min/max range', () => {
    render(
      <BSDatePicker 
        mode="inline"
        defaultValue={{ year: 2081, month: 0, day: 15 }}
        minDate={{ year: 2081, month: 0, day: 10 }}
        maxDate={{ year: 2081, month: 0, day: 20 }}
      />
    );
    
    // Day 5 should be disabled
    const day5 = screen.getByRole('gridcell', { name: /5/i });
    expect(day5).toBeDisabled();
    
    // Day 25 should be disabled
    const day25 = screen.getByRole('gridcell', { name: /25/i });
    expect(day25).toBeDisabled();
    
    // Day 15 should be enabled
    const day15 = screen.getByRole('gridcell', { name: /15/i });
    expect(day15).not.toBeDisabled();
  });
});
