/** Production address. Also in package.json and public/robots.txt. */
export const SITE_URL = "https://hk-nepali-date-picker.vercel.app"

export const SITE_NAME = "Nepali Date Picker"
export const SITE_TITLE = "Nepali date, fiscal year and address pickers for shadcn/ui"
export const SITE_DESCRIPTION =
  "Free React form components for Nepal: Bikram Sambat (BS) date pickers, a fiscal year picker, and an address picker with every province, district, municipality and ward."

export const GITHUB_REPO = "HimanchalK/Nepali-date-picker"
export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`

export const RUNNERS = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
}

/** Install command for a registry item, resolved by the CLI from GitHub. */
export const addCommand = (
  item: string,
  manager: keyof typeof RUNNERS = "npm"
) => `${RUNNERS[manager]} shadcn@latest add ${GITHUB_REPO}/${item}`
