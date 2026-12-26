import { SceneCard } from "@/components/scenes/scene-card"
import { StillScene } from "@/components/scenes/scenes"
import { DOCS, DOCS_PAGES, docsMetadata, slugify } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components")

const { title, description } = DOCS_PAGES.find(
  ({ href }) => href === "/docs/components"
)!

const GROUPS = DOCS.map((group) => ({
  ...group,
  pages: group.pages.filter((page) => page.scene),
})).filter(({ pages }) => pages.length > 0)

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-[72rem] px-4 pt-8 pb-16 sm:px-8 lg:pt-10">
      <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-[2.75rem]">
        {title}
      </h1>
      <p className="mt-3 max-w-prose text-lg leading-snug text-muted-foreground">
        {description}
      </p>
      {GROUPS.map((group) => (
        <section
          key={group.title}
          aria-labelledby={slugify(group.title)}
          className="mt-12"
        >
          <h2
            id={slugify(group.title)}
            className="text-2xl leading-snug font-semibold tracking-tight"
          >
            {group.title}
          </h2>
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {group.pages.map((page) => (
              <li key={page.href} className="grid">
                <SceneCard
                  href={page.href}
                  title={page.title}
                  description={page.description}
                  scene={page.scene!}
                >
                  <StillScene name={page.scene!} />
                </SceneCard>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
