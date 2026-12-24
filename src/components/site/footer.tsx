import { GITHUB_URL } from "@/lib/site"

/** The darker band painted along the bottom of the wall. */
export function Footer() {
  return (
    <footer className="mt-20 border-t-6 border-saturday bg-dado">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-10 gap-y-5 px-4 py-10 sm:px-8">
        <p className="text-lg leading-snug">
          Made in Nepal by{" "}
          <a
            href="https://himanchalk.com.np"
            rel="author"
            className="rounded-sm underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring"
          >
            Himanchal Khatiwada
          </a>
          .
          <br />
          Free to use under the MIT license.
        </p>
        <a
          href={`${GITHUB_URL}/issues`}
          className="press inline-flex h-12 items-center rounded-lg bg-[#17215a] px-5 pt-1 text-lg font-bold text-white outline-none hover:bg-[#223080] focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Report a wrong date
        </a>
      </div>
    </footer>
  )
}
