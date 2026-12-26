"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowLeftIcon, XIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  DISTRICTS,
  PROVINCES,
  type NepaliAddress,
  type NepaliLocale,
  type Place,
} from "@/registry/nepali/lib/nepali-address"
import {
  DISTRICT_SHAPES,
  MAP_HEIGHT,
  MAP_WIDTH,
  PROVINCE_SHAPES,
} from "@/registry/nepali/lib/nepali-map-data"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export interface NepaliMapPickerProps {
  /** Controls the map, with the ids of the address picker. */
  value?: NepaliAddress | null
  defaultValue?: NepaliAddress
  onValueChange?: (value: NepaliAddress) => void
  /** What to choose: a province, or a province and then a district of it. */
  smallest?: "province" | "district"
  /** Name in a form, which receives the ids as `name-province` and `name-district`. */
  name?: string
  /** Stops a form from submitting without a choice, and removes "Clear". */
  required?: boolean
  disabled?: boolean
  locale?: NepaliLocale
  id?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
}

const TEXT = {
  en: {
    map: "Map of Nepal",
    province: "Choose a province",
    district: "Choose a district",
    back: "All of Nepal",
    clear: "Clear",
  },
  ne: {
    map: "नेपालको नक्सा",
    province: "प्रदेश छान्नुहोस्",
    district: "जिल्ला छान्नुहोस्",
    back: "पूरै नेपाल",
    clear: "हटाउनुहोस्",
  },
}

interface Shape extends Place {
  x: number
  y: number
  room: number
  path: string
}

const toShapes = (
  rows: typeof DISTRICT_SHAPES,
  places: readonly Place[]
): Shape[] =>
  rows
    .map(([id, x, y, room, path]) => ({
      ...places.find((place) => place.id === id)!,
      x,
      y,
      room,
      path,
    }))
    // From west to east, which is the order of the Home and End keys.
    .sort((a, b) => a.x - b.x)

const PROVINCE_MAP = toShapes(PROVINCE_SHAPES, PROVINCES)
const DISTRICT_MAP = toShapes(DISTRICT_SHAPES, DISTRICTS)

const provinceOf = (district: number) =>
  DISTRICTS.find(({ id }) => id === district)?.province

/** Moves and scales the map so that a province fills it. */
function zoomTo(province: number | undefined) {
  if (!province) return { scale: 1, x: 0, y: 0 }
  // The outlines are written as one point and then the steps from it.
  let [x, y] = [0, 0]
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity]
  const { path } = PROVINCE_MAP.find(({ id }) => id === province)!
  for (const ring of path.split("z").filter(Boolean)) {
    const numbers = ring.match(/-?\d+/g)!.map(Number)
    ;[x, y] = [0, 0]
    for (let i = 0; i < numbers.length; i += 2) {
      x += numbers[i]
      y += numbers[i + 1]
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
  }
  const scale =
    0.92 * Math.min(MAP_WIDTH / (right - left), MAP_HEIGHT / (bottom - top))
  return {
    scale,
    x: MAP_WIDTH / 2 - ((left + right) / 2) * scale,
    y: MAP_HEIGHT / 2 - ((top + bottom) / 2) * scale,
  }
}

/** Size of the names, in units of the map: on a wide one, and on a phone. */
const WIDE_LABEL = 46
const NARROW_LABEL = 72

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/** The nearest place in a direction, preferring what lies straight ahead. */
function neighbour(from: Shape, shapes: Shape[], [dx, dy]: [number, number]) {
  let best: Shape | undefined
  let least = Infinity
  for (const shape of shapes) {
    const ahead = (shape.x - from.x) * dx + (shape.y - from.y) * dy
    const aside = Math.abs((shape.x - from.x) * dy + (shape.y - from.y) * dx)
    if (ahead <= 0 || ahead + 2 * aside >= least) continue
    least = ahead + 2 * aside
    best = shape
  }
  return best
}

/**
 * Chooses a province, or a district, on a map of Nepal. Shares its ids with the
 * address picker, so the two can show the same value.
 */
export function NepaliMapPicker(props: NepaliMapPickerProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    smallest = "district",
    name,
    required,
    disabled,
    locale = "en",
    id,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
  } = props
  const text = TEXT[locale]
  const mapRef = React.useRef<SVGSVGElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [internal, setInternal] = React.useState(defaultValue)
  const address = ("value" in props ? value : internal) ?? {}
  const province =
    address.province ??
    (address.district ? provinceOf(address.district) : undefined)
  /** Whether to go back to the whole country while a province is chosen. */
  const [zoomedOut, setZoomedOut] = React.useState(false)
  const inside = smallest === "district" && !zoomedOut ? province : undefined
  const [hovered, setHovered] = React.useState<Shape | null>(null)
  /** The place that the Tab key comes to. */
  const [current, setCurrent] = React.useState<number | null>(null)
  /** After a key has changed what there is to choose from. */
  const moveFocus = React.useRef(false)
  useFormReset(inputRef, () => {
    setInternal(defaultValue)
    setZoomedOut(false)
  })

  const shapes = React.useMemo(
    () =>
      inside
        ? DISTRICT_MAP.filter(({ id }) => provinceOf(id) === inside)
        : PROVINCE_MAP,
    [inside]
  )
  const { scale, x, y } = React.useMemo(() => zoomTo(inside), [inside])
  const chosenId = inside ? address.district : province
  const tabStop =
    shapes.find((shape) => shape.id === current) ??
    shapes.find((shape) => shape.id === chosenId) ??
    shapes[0]

  React.useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    mapRef.current?.querySelector<SVGElement>("[tabindex='0']")?.focus()
  }, [inside])

  function change(next: NepaliAddress) {
    setInternal(next)
    onValueChange?.(next)
  }

  function choose(shape: Shape) {
    if (disabled) return
    setHovered(null)
    if (inside) {
      setCurrent(shape.id)
      if (shape.id !== address.district)
        change({ province: inside, district: shape.id })
      return
    }
    setZoomedOut(false)
    setCurrent(smallest === "district" ? null : shape.id)
    if (shape.id !== province) change({ province: shape.id })
  }

  function goBack() {
    setZoomedOut(true)
    setCurrent(province ?? null)
    setHovered(null)
  }

  function handleKeyDown(event: React.KeyboardEvent, shape: Shape) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    let next: Shape | undefined
    if (event.key === "Enter" || event.key === " ") {
      moveFocus.current = !inside && smallest === "district"
      choose(shape)
    } else if (event.key === "Escape" && inside) {
      event.stopPropagation()
      moveFocus.current = true
      goBack()
    } else if (event.key in ARROWS) {
      next = neighbour(shape, shapes, ARROWS[event.key])
    } else if (event.key === "Home") {
      next = shapes[0]
    } else if (event.key === "End") {
      next = shapes[shapes.length - 1]
    } else if (event.key.length === 1) {
      // The first letter of a name, going round as in a list.
      const letter = event.key.toLowerCase()
      const at = shapes.indexOf(shape)
      next = [...shapes.slice(at + 1), ...shapes.slice(0, at)].find(
        ({ name }) =>
          name.en.toLowerCase().startsWith(letter) || name.ne.startsWith(letter)
      )
      if (!next) return
    } else return
    event.preventDefault()
    if (!next) return
    setCurrent(next.id)
    mapRef.current
      ?.querySelector<SVGElement>(`[data-place="${next.id}"]`)
      ?.focus()
  }

  const nameOf = (places: readonly Place[], id?: number) =>
    places.find((place) => place.id === id)?.name[locale]
  const chosenName = [
    smallest === "district" && nameOf(DISTRICTS, address.district),
    nameOf(PROVINCES, province),
  ]
    .filter(Boolean)
    .join(", ")
  const isChosen = smallest === "province" ? province : address.district

  // Letters stay the same size while the map around them grows.
  // On a phone they are larger beside the map, and fewer of them fit.
  const fits = (shape: Shape, size: number) =>
    shape.name[locale].replace(/[ऀ-ःऺ-्]/g, "").length * size * 0.55 <
    shape.room * scale * 1.3

  return (
    <div
      id={id}
      data-slot="nepali-map-picker"
      className={cn("@container relative w-full", disabled && "opacity-50", className)}
    >
      <div className="flex min-h-9 items-center gap-2 text-sm">
        {inside && (
          <button
            type="button"
            disabled={disabled}
            onClick={goBack}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 gap-1.5 px-2.5"
            )}
          >
            <ArrowLeftIcon aria-hidden className="size-4" />
            {text.back}
          </button>
        )}
        <p aria-live="polite" className="min-w-0 flex-1 font-medium">
          {chosenName || (
            <span className="font-normal text-muted-foreground">
              {text.province}
            </span>
          )}
          {inside && !address.district && (
            <span className="font-normal text-muted-foreground">
              {" · "}
              {text.district}
            </span>
          )}
        </p>
        {chosenName && !required && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setCurrent(null)
              setZoomedOut(false)
              change({})
            }}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "h-9 gap-1.5 px-2.5"
            )}
          >
            <XIcon aria-hidden className="size-4" />
            {text.clear}
          </button>
        )}
      </div>
      <svg
        ref={mapRef}
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="radiogroup"
        aria-label={
          ariaLabelledby
            ? undefined
            : (ariaLabel ??
              [text.map, nameOf(PROVINCES, inside)].filter(Boolean).join(", "))
        }
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-required={required}
        aria-disabled={disabled}
        className="mt-2 block w-full overflow-hidden rounded-md select-none"
        onPointerLeave={() => setHovered(null)}
      >
        <g
          className="transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={
            {
              transform: `translate(${x}px, ${y}px) scale(${scale})`,
              transformOrigin: "0 0",
              "--zoom": scale,
            } as React.CSSProperties
          }
        >
          {inside &&
            PROVINCE_MAP.filter((shape) => shape.id !== inside).map((shape) => (
              // The neighbours, as a way across for a pointer. Keys go back.
              <path
                key={shape.id}
                aria-hidden
                d={shape.path}
                vectorEffect="non-scaling-stroke"
                onClick={() => {
                  if (disabled) return
                  setCurrent(null)
                  change({ province: shape.id })
                }}
                className="cursor-pointer fill-muted stroke-background opacity-60 hover:opacity-100"
              />
            ))}
          {shapes.map((shape) => (
            <path
              key={shape.id}
              d={shape.path}
              data-place={shape.id}
              vectorEffect="non-scaling-stroke"
              role="radio"
              aria-checked={shape.id === chosenId}
              aria-label={shape.name[locale]}
              tabIndex={!disabled && shape === tabStop ? 0 : -1}
              onClick={() => choose(shape)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse" && !disabled)
                  setHovered(shape)
              }}
              onFocus={() => setCurrent(shape.id)}
              onKeyDown={(event) => handleKeyDown(event, shape)}
              className={cn(
                "stroke-background stroke-[1.5] outline-none",
                disabled ? "cursor-not-allowed" : "cursor-pointer",
                shape.id === chosenId
                  ? "fill-primary"
                  : "fill-primary/20 hover:fill-primary/35",
                "focus-visible:stroke-foreground focus-visible:stroke-[3]"
              )}
            />
          ))}
          {shapes.map(
            (shape) =>
              fits(shape, WIDE_LABEL) && (
                <text
                  key={shape.id}
                  aria-hidden
                  x={shape.x}
                  y={shape.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className={cn(
                    "pointer-events-none [font-size:calc(72px/var(--zoom))] font-medium @lg:[font-size:calc(46px/var(--zoom))]",
                    !fits(shape, NARROW_LABEL) && "hidden @lg:block",
                    shape.id === chosenId
                      ? "fill-primary-foreground"
                      : "fill-foreground"
                  )}
                >
                  {shape.name[locale]}
                </text>
              )
          )}
        </g>
      </svg>
      {hovered && (
        <p
          aria-hidden
          className="pointer-events-none absolute right-2 bottom-2 rounded-md border bg-popover px-2.5 py-1 text-sm font-medium text-popover-foreground shadow-sm"
        >
          {hovered.name[locale]}
        </p>
      )}
      {/* A real input, out of sight: browsers skip `required` on hidden ones. */}
      <input
        ref={inputRef}
        aria-hidden
        tabIndex={-1}
        autoComplete="off"
        className="sr-only right-1/2 bottom-0"
        name={name && `${name}-${smallest}`}
        value={isChosen ?? ""}
        onChange={() => {}}
        onFocus={() =>
          mapRef.current?.querySelector<SVGElement>("[tabindex='0']")?.focus()
        }
        required={required}
        disabled={disabled}
      />
      {name && smallest === "district" && (
        <input
          type="hidden"
          name={`${name}-province`}
          value={province ?? ""}
          disabled={disabled}
        />
      )}
    </div>
  )
}
