const FLAGS = ["#5b7fb5", "#fdfaf2", "#cf7a72", "#74a58a", "#e6c07a"]

/** A string of small prayer flags, sagging between two points. */
function PrayerFlags({
  from: [x1, y1],
  to: [x2, y2],
  sag,
  count,
}: {
  from: [number, number]
  to: [number, number]
  sag: number
  count: number
}) {
  const at = (t: number) => ({
    x: x1 + (x2 - x1) * t,
    y: y1 + (y2 - y1) * t + sag * 4 * t * (1 - t),
  })
  return (
    <g>
      <path
        d={`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}`}
        fill="none"
        stroke="var(--foreground)"
        strokeOpacity="0.45"
      />
      {Array.from({ length: count }, (_, i) => {
        const a = at((i + 0.2) / count)
        const b = at((i + 0.8) / count)
        return (
          <path
            key={i}
            d={`M${a.x} ${a.y}L${b.x} ${b.y}v9L${a.x} ${a.y + 9}z`}
            fill={FLAGS[i % 5]}
          />
        )
      })}
    </g>
  )
}

/** Drawn around the middle of its base. */
function Stupa() {
  return (
    <g transform="translate(1010 306) scale(1.3)">
      <path d="M-62 0h124v-7H-62zM-52-7H52v-6H-52z" fill="var(--snow-shade)" />
      <path d="M-44-13C-44-42-24-54 0-54s44 12 44 41z" fill="var(--snow)" />
      <path
        d="M12-52.500C32-48 44-36 44-13H22C26-30 22-44 12-52.500z"
        fill="var(--snow-shade)"
      />
      <path d="M-11-53h22v-15h-22z" fill="var(--gilt)" />
      <path
        d="M-7.5-61.500q3-2.5 6 0M1.5-61.500q3-2.5 6 0"
        fill="none"
        stroke="#17215a"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M-13-68h26v-3h-26zM-9-71H9L2.5-92h-5zM-5-92H5v-2.500H-5zM-1-94.500h2v-6h-2z"
        fill="var(--gilt)"
      />
    </g>
  )
}

/** Early morning in the hills: Machhapuchhre, terraces and a stupa. */
export function Scenery({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 460"
      preserveAspectRatio="xMaxYMax slice"
      className={className}
    >
      <circle cx="752" cy="222" r="36" fill="var(--sun)" />
      <path
        d="M0 330 120 296l90 20 130-34 110 26 90-40 70 22 80-62 60 34 92-88 24 22 20-16 86 92 70-26 80 40 78-34v210H0z"
        fill="var(--snow)"
      />
      <path
        d="M842 174l24 22 20-16 86 92 20 60-70-8-30-50-22 16-18-48z"
        fill="var(--snow-shade)"
      />
      <path
        d="M690 228l60 34-14 34-30-26zM540 268l70 22-44 14zM340 282l110 26-60 14zM120 296l90 20-56 12z"
        fill="var(--snow-shade)"
        opacity="0.6"
      />
      <path
        d="M0 350c120-34 220-30 330-14s190-26 270-34 170-58 290-58 190 14 310 34v174H0z"
        fill="var(--hill-far)"
      />
      <path
        d="M0 384c130-30 260-20 380-22s230-6 340-26 180-34 270-34 150 14 210 26v132H0z"
        fill="var(--hill)"
      />
      {/* Terraced fields. */}
      <g fill="none" stroke="var(--hill-far)" strokeWidth="2" opacity="0.7">
        <path d="M770 338c70-16 140-22 215-22s150 10 215 22" />
        <path d="M730 356c90-20 170-26 255-26s150 10 215 24" />
        <path d="M690 376c110-24 200-30 295-30s150 10 215 26" />
      </g>
      <path
        d="M0 428c180-34 330-22 500-24s320-22 460-16 170 12 240 18v54H0z"
        fill="var(--hill-near)"
      />
      <PrayerFlags from={[1010, 178]} to={[835, 318]} sag={16} count={15} />
      <PrayerFlags from={[1010, 178]} to={[1185, 314]} sag={16} count={15} />
      <Stupa />
    </svg>
  )
}
