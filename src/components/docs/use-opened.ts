import * as React from "react"

let opened = 0

/**
 * When the page was opened, or null. The pages are prerendered, and the time is
 * only known in the browser.
 */
export const useOpened = () =>
  React.useSyncExternalStore(
    () => () => {},
    () => (opened ||= Date.now()),
    () => null
  )
