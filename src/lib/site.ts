/** Production address. Also in package.json and public/robots.txt. */
export const SITE_URL = "https://nepali-ui.vercel.app"

export const SITE_NAME = "Nepali UI"
export const SITE_TITLE = "Nepali UI: Nepali date picker and form fields for shadcn/ui"
export const SITE_DESCRIPTION =
  "Free React components for Nepal: Bikram Sambat (BS) date pickers and event calendar, address and map pickers, rupee and phone inputs, Nepali search and tables, receipts and Preeti to Unicode."

export const GITHUB_REPO = "HimanchalK/Nepali-ui"
export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`

export const RUNNERS = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
}

/** Adds the short name `@nepali` to a project, for the hosted registry files. */
export const NAMESPACE_COMMAND = `npx shadcn@latest registry add "@nepali=${SITE_URL}/r/{name}.json"`

/** Install command for a registry item, resolved by the CLI from GitHub. */
export const addCommand = (
  item: string,
  manager: keyof typeof RUNNERS = "npm"
) => `${RUNNERS[manager]} shadcn@latest add ${GITHUB_REPO}/${item}`
