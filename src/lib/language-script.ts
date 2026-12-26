export type Language = "en" | "ne"

export const LANGUAGE_KEY = "nepali-ui-language"

/** Runs before the first paint, so that English never flashes. */
export const LANGUAGE_SCRIPT = `try{if(localStorage.getItem("${LANGUAGE_KEY}")=="ne")document.documentElement.dataset.language="ne"}catch(e){}`
