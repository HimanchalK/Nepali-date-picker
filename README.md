# Nepali Date Picker

A beautiful, accessible Bikram Sambat (BS) date picker for React and Next.js applications.

![Nepali Date Picker](https://via.placeholder.com/800x400.png?text=Nepali+Date+Picker)

## Features

- 📅 **Single & Range Selection** - Pick single dates or select date ranges
- 🌐 **Multi-Locale** - Switch between English and Nepali languages
- 🌙 **Dark Mode** - Beautiful dark theme support
- ⏰ **Time Picker** - Optional time selection
- ✅ **Validation** - Min/max date validation
- 🎨 **Customizable** - Tailwind-based styling
- 📦 **TypeScript** - Full type definitions included
- ⚡ **Performant** - Memoized components for minimal re-renders

## Installation

```bash
npm install nepali-date-picker
```

## Quick Start

```tsx
import { BSDatePicker } from 'nepali-date-picker';

function App() {
  return <BSDatePicker />;
}
```

## Usage

### Uncontrolled Mode

```tsx
<BSDatePicker 
  defaultValue={{ year: 2081, month: 0, day: 1 }}
  onChange={(date) => console.log(date)}
/>
```

### Controlled Mode

```tsx
const [date, setDate] = useState({ year: 2081, month: 0, day: 1 });

<BSDatePicker 
  value={date}
  onChange={setDate}
/>
```

### With Time Selection

```tsx
<BSDatePicker withTime />
```

### Date Range

```tsx
import { BSDateRangePicker } from 'nepali-date-picker';

<BSDateRangePicker 
  onChange={({ start, end }) => {
    console.log('Start:', start);
    console.log('End:', end);
  }}
/>
```

### Validation

```tsx
<BSDatePicker 
  minDate={{ year: 2081, month: 0, day: 1 }}
  maxDate={{ year: 2082, month: 11, day: 30 }}
/>
```

## Props

### BSDatePicker

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `BSDate` | - | Controlled value |
| `defaultValue` | `BSDate` | today | Initial value (uncontrolled) |
| `onChange` | `(date: BSDate) => void` | - | Called when date changes |
| `locale` | `"en" \| "np"` | `"en"` | Display language |
| `mode` | `"inline" \| "popover"` | `"inline"` | Display mode |
| `minDate` | `BSDate` | - | Minimum selectable date |
| `maxDate` | `BSDate` | - | Maximum selectable date |
| `withTime` | `boolean` | `false` | Show time picker |
| `className` | `string` | - | Additional CSS classes |

### BSDate Type

```ts
interface BSDate {
  year: number;    // e.g., 2081
  month: number;   // 0-11 (0 = Baishakh)
  day: number;     // 1-32
  hour?: number;   // 0-23 (optional)
  minute?: number; // 0-59 (optional)
}
```

## Utility Functions

```ts
import {
  convertADToBS,     // (adDate: Date) => BSDate
  convertBSToAD,     // (bsDate: BSDate) => Date | null
  isValidBSDate,     // (date: BSDate) => boolean
  getTodayBSDate,    // () => BSDate
  formatBSDate,      // (date: BSDate) => string
  parseBSDateString, // (str: string) => BSDate | null
} from 'nepali-date-picker';
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT © Himanchal Khatiwada


