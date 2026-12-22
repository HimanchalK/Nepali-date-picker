export const GITHUB_REPO = "HimanchalK/Nepali-date-picker"

/** Install command for a registry item, resolved by the CLI from GitHub. */
export const addCommand = (item: string) =>
  `npx shadcn@latest add ${GITHUB_REPO}/${item}`
