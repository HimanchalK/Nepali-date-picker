/** Production address. Also in package.json and public/robots.txt. */
export const SITE_URL = "https://hk-nepali-date-picker.vercel.app"

export const SITE_NAME = "Nepali Date Picker"
export const SITE_TITLE = "Nepali date, address, rupee and phone inputs for shadcn/ui"
export const SITE_DESCRIPTION =
  "Free React form components for Nepal: Bikram Sambat (BS) date pickers, a fiscal year picker, an address picker down to the ward, a rupee input with lakh and crore, and a phone number input."

export const GITHUB_REPO = "HimanchalK/Nepali-date-picker"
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
