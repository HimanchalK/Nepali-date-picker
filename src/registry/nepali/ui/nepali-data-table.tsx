"use client"

import * as React from "react"
import { cn } from "cn"
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { formatAmount } from "@/registry/nepali/lib/nepali-amount"
import {
  formatBSDate,
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  readDate,
  type DateValue,
} from "@/registry/nepali/lib/nepali-relative-time"
import {
  createSearchIndex,
  searchIndex,
} from "@/registry/nepali/lib/nepali-search"
import { compareNepali } from "@/registry/nepali/lib/nepali-sort"
import { NepaliAmount, NepaliDate } from "@/registry/nepali/ui/nepali-display"
import { NepaliRelativeTime } from "@/registry/nepali/ui/nepali-relative-time"

export interface NepaliColumn<Row> {
  /** Name of the property to show, or any name if there is a `value`. */
  key: string
  header: string
  /**
   * What is in it: text by default. Dates are shown in BS, "ago" as "3 days
   * ago", amounts in rupees with lakh commas, and numbers in the digits of the
   * language.
   */
  type?: "text" | "date" | "ago" | "amount" | "number"
  /** What to show, sort and search by, if it isn't a property. */
  value?: (row: Row) => unknown
  /** Draws the cell yourself, such as a badge or a link. */
  cell?: (row: Row) => React.ReactNode
  /** Turn off for a column of buttons. */
  sortable?: boolean
  /** Adds up the column in a last row. For amounts and numbers. */
  total?: boolean
  /** date-fns tokens of a date, shown in BS. */
  dateFormat?: string
}

export interface TableSort {
  key: string
  direction: "asc" | "desc"
}

export interface NepaliDataTableProps<Row> {
  /** Keep the array the same between renders. */
  columns: readonly NepaliColumn<Row>[]
  /** Keep the array the same between renders. */
  rows: readonly Row[]
  /** An id for each row. Its `id` by default, or its place in the list. */
  getRowId?: (row: Row, index: number) => string | number
  /** Names the table, for screen readers. */
  caption: string
  /** A field to search all columns, in either script. */
  search?: boolean
  /** Rows on a page. Without it they are all shown. */
  pageSize?: number
  defaultSort?: TableSort
  /** What to say when there are no rows. */
  emptyText?: string
  locale?: NepaliLocale
  className?: string
}

const TEXT = {
  en: {
    search: "Search in English or Nepali",
    empty: "No rows.",
    notFound: "Nothing found. Try another spelling.",
    total: "Total",
    previous: "Previous page",
    next: "Next page",
    range: (from: string, to: string, all: string) => `${from}–${to} of ${all}`,
  },
  ne: {
    search: "नेपाली वा अङ्ग्रेजीमा खोज्नुहोस्",
    empty: "कुनै विवरण छैन।",
    notFound: "केही भेटिएन। अर्को हिज्जे प्रयास गर्नुहोस्।",
    total: "जम्मा",
    previous: "अघिल्लो पृष्ठ",
    next: "अर्को पृष्ठ",
    range: (from: string, to: string, all: string) =>
      `${all} मध्ये ${from}–${to}`,
  },
}

const isNumeric = (type?: string) => type === "amount" || type === "number"

/** What a column holds in a row. */
function read<Row>(column: NepaliColumn<Row>, row: Row): unknown {
  return column.value
    ? column.value(row)
    : (row as Record<string, unknown>)[column.key]
}

/** Something to sort by, or null for a cell that is empty. */
function sortValue(type: string | undefined, value: unknown) {
  if (value == null || value === "") return null
  if (type === "date" || type === "ago")
    return readDate(value as DateValue)?.moment.getTime() ?? null
  if (isNumeric(type)) {
    const number = Number(value)
    return Number.isNaN(number) ? null : number
  }
  return String(value)
}

/** The text of a cell as it can be searched: dates in both languages. */
function searchText(type: string | undefined, value: unknown) {
  if (value == null) return ""
  if (type === "date" || type === "ago") {
    const date = readDate(value as DateValue)?.local
    return [
      formatBSDate(date, "yyyy-MM-dd MMMM"),
      formatBSDate(date, "MMMM", "ne"),
    ].join(" ")
  }
  return String(value)
}

/**
 * Table that sorts क to ज्ञ, finds names typed in English letters, and shows BS
 * dates and lakh and crore.
 */
export function NepaliDataTable<Row>({
  columns,
  rows,
  getRowId = (row, index) =>
    (row as { id?: string | number }).id ?? index,
  caption,
  search = false,
  pageSize,
  defaultSort,
  emptyText,
  locale = "en",
  className,
}: NepaliDataTableProps<Row>) {
  const text = TEXT[locale]
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<TableSort | undefined>(defaultSort)
  const [page, setPage] = React.useState(0)
  const digits = (value: number) => {
    const grouped = formatAmount(value)
    return locale === "ne" ? toDevanagariDigits(grouped) : grouped
  }

  const index = React.useMemo(
    () =>
      createSearchIndex(
        search
          ? rows.map((row, at) => ({
              value: String(at),
              label: columns
                .filter(({ type = "text" }) => type === "text")
                .map((column) => searchText("text", read(column, row)))
                .join(" "),
              keywords: columns
                .filter(({ type = "text" }) => type !== "text")
                .map((column) => searchText(column.type, read(column, row))),
            }))
          : []
      ),
    [search, rows, columns]
  )

  const found = React.useMemo(() => {
    const all = rows.map((row, at) => ({ row, id: getRowId(row, at) }))
    const matches = query.trim()
      ? searchIndex(index, query).map(({ value }) => all[Number(value)])
      : all
    const column = columns.find(({ key }) => key === sort?.key)
    if (!sort || !column) return matches
    const sign = sort.direction === "asc" ? 1 : -1
    return matches
      .map((item) => ({
        item,
        by: sortValue(column.type, read(column, item.row)),
      }))
      .sort((a, b) => {
        // Empty cells stay at the end, whichever way it is sorted.
        if (a.by === null || b.by === null)
          return Number(a.by === null) - Number(b.by === null)
        return typeof a.by === "string"
          ? sign * compareNepali(a.by, String(b.by))
          : sign * (a.by - Number(b.by))
      })
      .map(({ item }) => item)
    // `getRowId` is usually written inline, and gives the same ids each time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, columns, index, query, sort])

  // Rows may have gone since the page was turned.
  const size = pageSize ?? Math.max(1, found.length)
  const lastPage = Math.max(0, Math.ceil(found.length / size) - 1)
  const at = Math.min(page, lastPage)
  const shown = found.slice(at * size, (at + 1) * size)

  function turn(column: NepaliColumn<Row>) {
    setPage(0)
    setSort((sort) =>
      sort?.key !== column.key
        ? { key: column.key, direction: "asc" }
        : sort.direction === "asc"
          ? { key: column.key, direction: "desc" }
          : undefined
    )
  }

  function draw(column: NepaliColumn<Row>, row: Row): React.ReactNode {
    if (column.cell) return column.cell(row)
    const value = read(column, row)
    switch (column.type) {
      case "date":
        return (
          <NepaliDate
            value={value as DateValue}
            dateFormat={column.dateFormat}
            locale={locale}
          />
        )
      case "ago":
        return <NepaliRelativeTime value={value as DateValue} locale={locale} />
      case "amount":
      case "number":
        return (
          <NepaliAmount
            value={sortValue("number", value) as number | null}
            locale={locale}
            sign={false}
            paisa={column.type === "amount"}
          />
        )
      default:
        return value == null || value === "" ? "–" : String(value)
    }
  }

  const hasTotal = columns.some(({ total }) => total)
  const pageButton = cn(buttonVariants({ variant: "outline" }), "size-9 p-0")

  return (
    <div
      data-slot="nepali-data-table"
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
    >
      {search && (
        <InputGroup className="max-w-sm">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label={text.search}
            placeholder={text.search}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(0)
            }}
          />
        </InputGroup>
      )}
      <div
        role="region"
        aria-label={caption}
        // So that a wide table can be scrolled with the keyboard.
        tabIndex={0}
        className="relative w-full overflow-x-auto rounded-md border bg-card text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <table className="w-full text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="border-b bg-muted/50">
            <tr>
              {columns.map((column) => {
                const direction =
                  sort?.key === column.key ? sort.direction : undefined
                const Icon =
                  direction === "asc"
                    ? ArrowUpIcon
                    : direction === "desc"
                      ? ArrowDownIcon
                      : ArrowUpDownIcon
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={
                      direction &&
                      (direction === "asc" ? "ascending" : "descending")
                    }
                    className={cn(
                      "h-10 px-3 font-medium whitespace-nowrap",
                      isNumeric(column.type) ? "text-right" : "text-left"
                    )}
                  >
                    {column.sortable === false ? (
                      column.header
                    ) : (
                      <button
                        type="button"
                        onClick={() => turn(column)}
                        className="-mx-1.5 inline-flex h-8 items-center gap-1.5 rounded-sm px-1.5 outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {column.header}
                        <Icon
                          aria-hidden
                          className={cn(
                            "size-3.5",
                            !direction && "text-muted-foreground opacity-60"
                          )}
                        />
                      </button>
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y">
            {shown.map(({ row, id }) => (
              <tr key={id} className="hover:bg-muted/50">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      "h-11 px-3 py-1.5 whitespace-nowrap",
                      isNumeric(column.type) && "text-right tabular-nums"
                    )}
                  >
                    {draw(column, row)}
                  </td>
                ))}
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="h-24 px-3 text-center text-muted-foreground"
                >
                  {query.trim() ? text.notFound : (emptyText ?? text.empty)}
                </td>
              </tr>
            )}
          </tbody>
          {hasTotal && found.length > 0 && (
            <tfoot className="border-t bg-muted/50 font-medium">
              <tr>
                {columns.map((column, i) => (
                  <td
                    key={column.key}
                    className={cn(
                      "h-11 px-3 whitespace-nowrap",
                      isNumeric(column.type) && "text-right"
                    )}
                  >
                    {column.total ? (
                      <NepaliAmount
                        // Of every page, in paisa: 0.1 + 0.2 is not 0.3.
                        value={
                          found.reduce(
                            (sum, { row }) =>
                              sum +
                              Math.round(
                                100 *
                                  Number(
                                    sortValue("number", read(column, row)) ?? 0
                                  )
                              ),
                            0
                          ) / 100
                        }
                        locale={locale}
                        sign={false}
                        paisa={column.type === "amount"}
                      />
                    ) : (
                      i === 0 && text.total
                    )}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {(pageSize || search) && (
        <div className="flex min-h-9 items-center justify-end gap-2 text-sm">
          <p role="status" className="mr-auto text-muted-foreground tabular-nums">
            {found.length > 0 &&
              text.range(
                digits(at * size + 1),
                digits(at * size + shown.length),
                digits(found.length)
              )}
          </p>
          {lastPage > 0 && (
            <>
              <button
                type="button"
                aria-label={text.previous}
                title={text.previous}
                disabled={at === 0}
                onClick={() => setPage(at - 1)}
                className={pageButton}
              >
                <ChevronLeftIcon aria-hidden className="size-4" />
              </button>
              <button
                type="button"
                aria-label={text.next}
                title={text.next}
                disabled={at === lastPage}
                onClick={() => setPage(at + 1)}
                className={pageButton}
              >
                <ChevronRightIcon aria-hidden className="size-4" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
