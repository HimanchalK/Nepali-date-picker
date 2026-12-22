/** Production address. Also in package.json and public/robots.txt. */
export const SITE_URL = "https://hk-nepali-date-picker.vercel.app"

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
