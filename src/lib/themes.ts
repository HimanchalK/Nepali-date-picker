/**
 * Each theme is a pair: the colour of the fields, and that of the headline bar.
 * The values are in globals.css too, under `[data-accent]`.
 */
export const THEMES = [
  { id: "flag", name: "Flag", primary: ["#2b4fc4", "#9db5ff"], brand: "#c4183c" },
  { id: "rhododendron", name: "Rhododendron", primary: ["#b3246b", "#ff9ac6"], brand: "#1d7a4e" },
  { id: "terai", name: "Terai", primary: ["#1d7a4e", "#7fd6a6"], brand: "#b4500b" },
  { id: "tihar", name: "Tihar", primary: ["#b4500b", "#ffb27a"], brand: "#8b3a9c" },
] as const

export type ThemeId = (typeof THEMES)[number]["id"]

export const THEME_KEY = "nepali-ui-accent"

/** Runs before the first paint, so that the page never flashes in blue. */
export const THEME_SCRIPT = `try{var a=localStorage.getItem("${THEME_KEY}");if(a)document.documentElement.dataset.accent=a}catch(e){}`
