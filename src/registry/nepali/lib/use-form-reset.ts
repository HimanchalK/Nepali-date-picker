import * as React from "react"

type FormControl = HTMLElement & { form: HTMLFormElement | null }

/**
 * Runs a function after the form around a control is reset. The event comes
 * before the browser empties the fields, and would undo what React renders.
 */
export function useFormReset(
  ref: React.RefObject<FormControl | null>,
  onReset: () => void
) {
  const latest = React.useRef(onReset)
  React.useEffect(() => {
    latest.current = onReset
  })
  React.useEffect(() => {
    const form = ref.current?.form
    if (!form) return
    const reset = (event: Event) =>
      setTimeout(() => {
        if (!event.defaultPrevented) latest.current()
      })
    form.addEventListener("reset", reset)
    return () => form.removeEventListener("reset", reset)
  }, [ref])
}
