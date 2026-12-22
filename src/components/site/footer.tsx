import { GITHUB_REPO } from "@/lib/site"

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pt-16 pb-10 sm:px-8">
      <p className="max-w-prose">
        Made by Himanchal Khatiwada and free to use under the MIT license. Found
        a wrong date?{" "}
        <a
          href={`https://github.com/${GITHUB_REPO}/issues`}
          className="font-semibold underline underline-offset-4"
        >
          Report it on GitHub
        </a>
        .
      </p>
    </footer>
  )
}
