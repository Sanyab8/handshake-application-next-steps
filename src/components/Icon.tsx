const PATHS = {
  explore: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z',
  jobs: 'M4 20V8h8v12M12 20V4h8v16M3 20h18M7 12h2M7 16h2M15 8h2M15 12h2M15 16h2',
  inbox: 'M3 9l9-5 9 5v11H3zM3 9l9 6 9-6',
  feed: 'M5 4h14M5 20h14M4 7.5h16v9H4z',
  showcase: 'M12 3l2.2 6.3L21 12l-6.8 2.7L12 21l-2.2-6.3L3 12l6.8-2.7z',
  events: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  people: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 010 6M17.5 14.5c2.2.8 3.5 2.900 3.500 5.500',
  employers: 'M5 6h14v15H5zM9 6V3h6v3M12 14a2 2 0 100-4 2 2 0 000 4zM8.500 18c.5-1.500 2-2.200 3.500-2.200s3 .7 3.500 2.200',
  career: 'M12 5L2.500 10 12 15l9.500-5zM6 12v5c2 1.700 4 2.500 6 2.500s4-.8 6-2.500v-5',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4.500 4.500',
  bell: 'M6 16V11a6 6 0 0112 0v5l1.500 2h-15zM10 21h4',
  close: 'M5 5l14 14M19 5L5 19',
  menu: 'M4 7h16M4 12h16M4 17h16',
  chevron: 'M6 9l6 6 6-6',
  check: 'M5 12.500l4.500 4.500L19 7.500',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="icon" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
