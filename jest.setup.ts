import '@testing-library/jest-dom';

// Used by Radix Popover; missing in jsdom.
global.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
