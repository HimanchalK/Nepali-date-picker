/*
 * Fills in the form of the home page the way a person would: a pointer goes to
 * a field, clicks and types. The fields are the real ones and get real events,
 * so their own lists open and their own code writes the Nepali name.
 */

/** Movement across the page starts and stops softly. */
const GLIDE_X = "cubic-bezier(0.6, 0, 0.2, 1)"
/** A little later than across, which bends the path like that of a hand. */
const GLIDE_Y = "cubic-bezier(0.75, 0, 0.25, 1)"
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)"

/** Milliseconds between keys. Nobody types to a beat. */
const RHYTHM = [70, 105, 60, 85, 125, 65, 90, 75, 140, 60]

/** What decides how wide a text is. */
const FONT = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontVariantNumeric",
  "letterSpacing",
] as const

export interface Stage {
  /** What everything is placed in. */
  root: HTMLElement
  /** Moves across; the pointer inside it moves down. */
  across: HTMLElement
  pointer: HTMLElement
  ripple: HTMLElement
  caret: HTMLElement
  /** Out of sight, to find out how wide a text is. */
  ruler: HTMLElement
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason)
    const stop = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop)
      resolve()
    }, ms)
    signal.addEventListener("abort", stop, { once: true })
  })

/** Changes a field as typing does. React listens to the event, not the value. */
function enter(input: HTMLInputElement, text: string) {
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value"
  )!.set!.call(input, text)
  input.dispatchEvent(
    new InputEvent("input", { bubbles: true, inputType: "insertText" })
  )
}

const leave = (input: HTMLInputElement) =>
  input.dispatchEvent(new FocusEvent("focusout", { bubbles: true }))

const boxOf = (input: HTMLInputElement) =>
  input.closest<HTMLElement>("[data-slot=input-group]") ?? input

/** Leaves no list open and no search half typed. */
export function tidy({ root, caret }: Stage) {
  caret.hidden = true
  root
    .querySelectorAll("[data-acting]")
    .forEach((box) => box.removeAttribute("data-acting"))
  const search = root.querySelector<HTMLInputElement>("input[role=combobox]")
  if (search?.value) enter(search, "")
  root.querySelectorAll<HTMLInputElement>("input").forEach(leave)
}

export async function playForm(
  stage: Stage,
  {
    empty,
    signal,
    still,
  }: {
    /** Empties the form. */
    empty: () => void
    signal: AbortSignal
    /** Without movement: the pointer jumps from field to field. */
    still: boolean
  }
) {
  const { root, across, pointer, ripple, caret, ruler } = stage
  const pause = (ms: number) => sleep(ms, signal)
  const at = { x: 0, y: 0 }

  async function find<T extends HTMLElement>(selector: string) {
    // The calendar is loaded after the page, and lists open after a key.
    for (let tries = 0; tries < 40; tries++) {
      const element = root.querySelector<T>(selector)
      if (element) return element
      await pause(75)
    }
    throw new Error(`Nothing to play at ${selector}`)
  }

  function place(x: number, y: number, duration: number) {
    const from = { ...at }
    at.x = x
    at.y = y
    across.style.transform = `translateX(${x}px)`
    pointer.style.transform = `translateY(${y}px)`
    if (!duration) return
    across.animate?.(
      [{ transform: `translateX(${from.x}px)` }, {}],
      { duration, easing: GLIDE_X }
    )
    pointer.animate?.(
      [{ transform: `translateY(${from.y}px)` }, {}],
      { duration, easing: GLIDE_Y }
    )
  }

  /** `part` is how far into the target to go, from its left edge. */
  async function goTo(target: HTMLElement, part = 0.5) {
    const outer = root.getBoundingClientRect()
    const box = target.getBoundingClientRect()
    const x = box.left - outer.left + box.width * part
    const y = box.top - outer.top + box.height * 0.55
    const distance = Math.hypot(x - at.x, y - at.y)
    // Far is faster, but still takes longer.
    const duration = still ? 0 : Math.min(850, 320 + distance * 0.9)
    place(x, y, duration)
    await pause(duration + 90)
  }

  async function press(target?: HTMLElement) {
    if (!still) {
      const shape = pointer.firstElementChild
      shape?.animate?.(
        [{}, { transform: "scale(0.82)", offset: 0.4 }, {}],
        { duration: 220, easing: EASE_OUT }
      )
      ripple.animate?.(
        [
          { opacity: 0.45, transform: "scale(0.35)" },
          { opacity: 0, transform: "scale(1)" },
        ],
        { duration: 450, easing: EASE_OUT }
      )
      target?.animate?.(
        [{}, { transform: "scale(0.97)", offset: 0.4 }, {}],
        { duration: 220, easing: EASE_OUT }
      )
    }
    await pause(90)
  }

  function showCaret(input: HTMLInputElement) {
    const style = getComputedStyle(input)
    // The `font` shorthand is empty for a field with figures of one width.
    for (const key of FONT) ruler.style[key] = style[key]
    ruler.textContent = input.value
    const outer = root.getBoundingClientRect()
    const box = input.getBoundingClientRect()
    const start = box.left - outer.left + (parseFloat(style.paddingLeft) || 0)
    const end = box.right - outer.left - 4
    const x = Math.min(start + ruler.offsetWidth + 1, end)
    caret.style.transform = `translate(${x}px, ${box.top - outer.top + box.height / 2}px)`
    // Starts to blink again, so that it is always seen right after a key.
    caret.getAnimations?.().forEach((blink) => (blink.currentTime = 0))
    caret.hidden = false
  }

  async function type(input: HTMLInputElement, text: string) {
    await goTo(input, 0.3)
    await press()
    boxOf(input).setAttribute("data-acting", "")
    showCaret(input)
    await pause(220)
    for (let i = 0; i < text.length; i++) {
      enter(input, input.value + text[i])
      showCaret(input)
      // The field may write something else than was typed, such as a comma.
      await pause(16)
      showCaret(input)
      await pause(RHYTHM[i % RHYTHM.length])
    }
  }

  function done(input: HTMLInputElement) {
    caret.hidden = true
    boxOf(input).removeAttribute("data-acting")
    leave(input)
  }

  // Clear the table first, in one soft sweep from top to bottom.
  const fields = [...root.querySelectorAll<HTMLElement>("[data-part]")]
  if (!still) {
    fields.forEach((field, i) =>
      field.animate?.([{}, { opacity: 0.25, offset: 0.45 }, {}], {
        duration: 420,
        delay: i * 45,
        easing: "ease",
      })
    )
    await pause(200)
  }
  empty()
  place(root.offsetWidth * 0.12, root.offsetHeight * 0.45, 0)
  across.style.opacity = "1"
  await pause(350)

  const name = await find<HTMLInputElement>("[data-part=name] input")
  await type(name, "Sita Shrestha")
  await pause(450)
  done(name)

  const day = await find("[data-part=date] [data-today] button")
  await goTo(day)
  await press()
  day.click()
  await pause(650)

  const search = await find<HTMLInputElement>("[data-part=address] input")
  await type(search, "pokhara 6")
  await pause(350)
  const option = await find("[data-part=address] [role=option]")
  await goTo(option, 0.35)
  await press()
  option.click()
  done(search)
  if (!still) {
    // Province, district, municipality and ward follow from that one choice.
    root
      .querySelectorAll("[data-part=address] select")
      .forEach((select, i) =>
        select.animate?.(
          [{ opacity: 0, transform: "translateY(-0.4rem)" }, {}],
          {
            duration: 380,
            delay: i * 95,
            easing: EASE_OUT,
            fill: "backwards",
          }
        )
      )
  }
  await pause(850)

  const amount = await find<HTMLInputElement>("[data-part=amount] input")
  await type(amount, "150000")
  await pause(500)
  done(amount)

  const send = await find("button[type=submit]")
  await goTo(send, 0.6)
  await press(send)
  send.click()
  await pause(700)
}
