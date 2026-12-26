/**
 * The colour the components take on this site, in light and dark mode. The
 * values are in globals.css too, under `[data-accent]`.
 */
export const THEMES = [
  { id: "sky", name: "Sky", primary: ["#1a5cb0", "#9cc8ff"] },
  { id: "forest", name: "Forest", primary: ["#1b7049", "#7fd6a6"] },
  { id: "rhododendron", name: "Rhododendron", primary: ["#b4235a", "#ff9ac6"] },
  { id: "marigold", name: "Marigold", primary: ["#a8480a", "#ffb27a"] },
  { id: "ink", name: "Ink", primary: ["#1f2433", "#eef1f8"] },
] as const

export type ThemeId = (typeof THEMES)[number]["id"]

export const THEME_KEY = "nepali-ui-accent"

/** Runs before the first paint, so that the page never flashes in blue. */
export const THEME_SCRIPT = `try{var a=localStorage.getItem("${THEME_KEY}");if(a)document.documentElement.dataset.accent=a}catch(e){}`
