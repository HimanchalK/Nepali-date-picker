import { SceneCard } from "@/components/scenes/scene-card"
import { DOCS_PAGES, docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components")

const { title, description } = DOCS_PAGES.find(
  ({ href }) => href === "/docs/components"
)!

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-[72rem] px-4 pt-8 pb-16 sm:px-8 lg:pt-10">
      <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-[2.75rem]">
        {title}
      </h1>
      <p className="mt-3 max-w-prose text-lg leading-snug text-muted-foreground">
        {description}
      </p>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {DOCS_PAGES.map(
          (page) =>
            page.scene && (
              <li key={page.href} className="grid">
                <SceneCard page={page} scene={page.scene} />
              </li>
            )
        )}
      </ul>
    </div>
  )
}
