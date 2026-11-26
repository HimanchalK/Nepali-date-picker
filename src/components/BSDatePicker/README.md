# Nepali Date Picker (BSDatePicker)

A highly reusable, accessible, and customizable Nepali (Bikram Sambat) Date Picker for React and Next.js applications.

## Features
- 📅 **BS Calendar Support**: BS 1975–2100 (AD 1918-04-13 – 2044-04-12). BS 2096 data is pending verification.
- ⌨️ **Input Masking**: Smart input field with auto-formatting (YYYY/MM/DD); accepts ASCII or Devanagari digits.
- ♿ **Accessible**: Arrow keys (across months), Home/End, PageUp/PageDown, Escape, labelled grid cells.
- 🌍 **Locale Support**: Toggle between English (EN) and Nepali (NP) UI.
- 💅 **Ready for Styling**: Tailwind CSS friendly and fully customizable.
- 🛡️ **Validation**: Min/Max date limits and basic validation.

## Installation

Ensure you have the required dependencies (icons, etc.):
```bash
npm install lucide-react
```
Tailwind CSS with shadcn/ui-style theme tokens (`primary`, `background`, `border`, `muted`, …) is required for styling.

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
  // Use `null` for "no date selected".
  const [date, setDate] = useState<BSDate | null>({ year: 2081, month: 0, day: 1 });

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
By default, the picker is **inline** (always visible). Use **popover** for a dropdown that opens on click or ↓ and closes on selection, Escape, Enter or an outside click.
```tsx
{/* Always Visible (Default) */}
<BSDatePicker mode="inline" />

{/* Dropdown */}
<BSDatePicker mode="popover" />
```

### 6. Custom Styling
Pass standard `className` to style the wrapper. The component uses Tailwind classes internally but accepts overrides.
```tsx
<BSDatePicker className="border-red-500 shadow-lg" />
```

## Props API

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `BSDate \| null` | `undefined` | The currently selected date (Controlled mode); `null` = no date. |
| `defaultValue` | `BSDate \| null` | Today | The initial date if `value` is not provided (Uncontrolled mode). Empty if today is outside min/max. |
| `onChange` | `(date: BSDate) => void` | `undefined` | Callback fired when a date (or time) is chosen. |
| `locale` | `'en' \| 'np'` | `'en'` | Language of the calendar text and digits (input included). |
| `mode` | `'popover' \| 'inline'` | `'inline'` | Display mode. |
| `minDate` | `BSDate` | `undefined` | The earliest selectable date (inclusive; applies to typing too). |
| `maxDate` | `BSDate` | `undefined` | The latest selectable date (inclusive; applies to typing too). |
| `withTime` | `boolean` | `false` | Show the time picker; emitted dates then include hour/minute/second. |
| `timeZone` | `string` | device zone | IANA zone that decides "today", e.g. `"Asia/Kathmandu"`. |
| `className` | `string` | `""` | Additional CSS classes for the container. |

## Data Structure
The `BSDate` object structure:
```ts
interface BSDate {
  year: number;  // e.g. 2081
  month: number; // 0-11 (0 = Baishakh)
  day: number;   // 1-32
  hour?: number;   // 0-23, only with withTime
  minute?: number; // 0-59
  second?: number; // 0-59
}
```

Conversion and validation helpers live in `@/lib/bs-calendar` and return `null` (never a made-up date) for invalid or out-of-range input. See the root README for the full list.
