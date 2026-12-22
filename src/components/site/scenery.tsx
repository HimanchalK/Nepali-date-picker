const FLAGS = ["#1d3aa8", "#ffffff", "#e23b4e", "#1f8a5b", "#ffc145"]

/** Points along a hanging string between two nails. */
function hang(x1: number, y1: number, x2: number, y2: number, sag: number) {
  return (t: number) => ({
    x: x1 + (x2 - x1) * t,
    y: y1 + (y2 - y1) * t + sag * 4 * t * (1 - t),
  })
}

function PrayerFlags({
  from,
  to,
  sag,
  count,
}: {
  from: [number, number]
  to: [number, number]
  sag: number
  count: number
}) {
  const at = hang(...from, ...to, sag)
  const string = Array.from({ length: 25 }, (_, i) => at(i / 24))
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const a = at((i + 0.12) / count)
        const b = at((i + 0.88) / count)
        return (
          <path
            key={i}
            d={`M${a.x} ${a.y}L${b.x} ${b.y}l-2 30-${(b.x - a.x) * 0.5} -3-${(b.x - a.x) * 0.45} 4z`}
            fill={FLAGS[i % 5]}
          />
        )
      })}
      <polyline
        points={string.map(({ x, y }) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="#17215a"
        strokeWidth="2"
      />
    </g>
  )
}

/** Prayer flags strung across the top right corner. */
export function Flags({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="600 0 600 110" className={className}>
      <PrayerFlags from={[610, -6]} to={[1210, 34]} sag={58} count={15} />
    </svg>
  )
}

/** The picture every patro has on top: sunrise over the Himalaya, in four inks. */
export function Scenery({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 460"
      preserveAspectRatio="xMidYMax slice"
      className={className}
    >
      <rect width="1200" height="460" fill="var(--sky)" />
      <circle cx="815" cy="196" r="104" fill="var(--sun)" />
      <path
        d="M0 338 90 292l70 24 96-44 88 40 104-46 92 32 120-84 96 70 90-46 110 62 120-72 124 74v190H0z"
        fill="#e8596c"
      />
      <path
        d="M0 372 110 322l66 22 118-76 60 34 44-16 92 48 70-34 96 40 118-172 26 34 22-20 108 150 74-46 92 58 104-64v210H0z"
        fill="#ffffff"
      />
      <g fill="#a9bdf0">
        <path d="m294 268 60 34 44-16 92 48-60 26-44-36-36 20-30-34z" />
        <path d="m774 168 26 34 22-20 108 150-66 24-26-58-34 22-18-66z" />
        <path d="m110 322 66 22-24 20-30-16z" />
        <path d="m1004 286 92 58-56 14-30-30z" />
        <path d="m1096 344 104-64v60l-70 30z" opacity=".6" />
      </g>
      <path
        d="M0 398c110-52 190-40 290-8s180 10 280-14 190 26 300 6 210-42 330-6v90H0z"
        fill="#1d3aa8"
      />
      <path
        d="M0 432c160-40 270-14 400-4s240-26 380-12 260 10 420-14v64H0z"
        fill="#17215a"
      />
    </svg>
  )
}
