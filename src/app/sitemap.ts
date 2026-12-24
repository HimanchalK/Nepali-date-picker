import type { MetadataRoute } from "next"

import { DOCS_PAGES } from "@/lib/docs"
import { SITE_URL } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...DOCS_PAGES.map((page) => page.href)].map((path) => ({
    url: `${SITE_URL}${path}`,
  }))
}
