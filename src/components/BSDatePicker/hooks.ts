import { useState } from "react";

/**
 * Runs `onChange` during render whenever `key` changes (compared with
 * Object.is), so derived state can follow props without an extra effect pass.
 * `onChange` may call state setters of the same component.
 * See https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
 */
export function useOnChange<K>(key: K, onChange: (key: K) => void): void {
  const [prev, setPrev] = useState(key);
  if (!Object.is(prev, key)) {
    setPrev(key);
    onChange(key);
  }
}
