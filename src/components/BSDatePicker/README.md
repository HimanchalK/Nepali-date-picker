# Nepali Date Picker (BSDatePicker)

A highly reusable, accessible, and customizable Nepali (Bikram Sambat) Date Picker for React and Next.js applications.

## Features
- 📅 **Full BS Calendar Support**: Accurate days calculation from 1970-2100+ BS.
- ⌨️ **Input Masking**: Smart input field with auto-formatting (YYYY/MM/DD).
- ♿ **Accessible**: Keyboard navigation support (Arrow keys, Tab).
- 🌍 **Locale Support**: Toggle between English (EN) and Nepali (NP) UI.
- 💅 **Ready for Styling**: Tailwind CSS friendly and fully customizable.
- 🛡️ **Validation**: Min/Max date limits and basic validation.

## Installation

Ensure you have the required dependencies (icons, etc.):
```bash
npm install lucide-react
```
*(Tailwind CSS is assumed for styling)*

## Usage

### 1. Basic Uncontrolled Usage
The simplest way to use the picker. It manages its own state.
```tsx
import BSDatePicker from "@/components/BSDatePicker";

export default function MyPage() {
  return (
    <div className="p-10">
      <BSDatePicker 
        onChange={(date) => console.log("Selected:", date)} 
      />
    </div>
  );
}
```

### 2. Controlled Usage
Control the state from the parent component.
```tsx
import { useState } from "react";
import BSDatePicker from "@/components/BSDatePicker";
import { BSDate } from "@/lib/bs-calendar/types"; // Import type if needed

export default function ControlledExample() {
  const [date, setDate] = useState<BSDate>({ year: 2081, month: 0, day: 1 });

  return (
    <BSDatePicker 
      value={date} 
      onChange={setDate} 
      locale="en"
    />
  );
}
```

### 3. Locale Toggle (English / Nepali)
You can switch the language of the interface (Months, Year, Days).
```tsx
<BSDatePicker locale="np" />
```

### 4. Min & Max Dates
Restrict the selectable range.
```tsx
<BSDatePicker 
  minDate={{ year: 2080, month: 0, day: 1 }} 
  maxDate={{ year: 2082, month: 11, day: 30 }} 
/>
```

### 5. Popover vs Inline Mode
By default, the picker acts as a **popover** (dropdown). You can force it to be **inline** (always visible).
```tsx
{/* Dropdown (Default) */}
<BSDatePicker mode="popover" />

{/* Always Visible */}
<BSDatePicker mode="inline" />
```

### 6. Custom Styling
Pass standard `className` to style the wrapper. The component uses Tailwind classes internally but accepts overrides.
```tsx
<BSDatePicker className="border-red-500 shadow-lg" />
```

## Props API

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `BSDate` | `undefined` | The currently selected date (Controlled mode). |
| `defaultValue` | `BSDate` | `Today` | The initial date if `value` is not provided (Uncontrolled mode). |
| `onChange` | `(date: BSDate) => void` | `undefined` | Callback fired when a date is selected. |
| `locale` | `'en' \| 'np'` | `'en'` | Language of the calendar text (Months, numerals). |
| `mode` | `'popover' \| 'inline'` | `'inline'`* | Display mode. *Note: Logic might default based on implementation.* |
| `minDate` | `BSDate` | `undefined` | The earliest selectable date. |
| `maxDate` | `BSDate` | `undefined` | The latest selectable date. |
| `className` | `string` | `""` | Additional CSS classes for the container. |

## Data Structure
The `BSDate` object structure:
```ts
interface BSDate {
  year: number;  // e.g. 2081
  month: number; // 0-11 (0 = Baishakh)
  day: number;   // 1-32
}
```
