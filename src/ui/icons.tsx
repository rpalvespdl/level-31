const PATHS = {
  today: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  skills: 'M12 21v-7M12 14c0-4-6-2-6-7M12 14c0-4 6-2 6-7M12 14V7M6 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  quests: 'M6 21V4M6 4c4-2 7 2 12 0v9c-5 2-8-2-12 0',
  journal: 'M5 4.5C7.5 3.500 10 3.700 12 5.200c2-1.500 4.500-1.700 7-.7v14c-2.500-1-5-.8-7 .7-2-1.500-4.500-1.700-7-.7ZM12 5.200v14',
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.500 20c1-3.600 4-5 7.500-5s6.500 1.400 7.500 5',
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6 6 18', check: 'M5 12.500l4.500 4.500L19 7.500', plus: 'M12 5v14M5 12h14', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4.500 4.500',
  star: 'M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800L7 19l1.100-5.500L4 9.700 9.600 9 12 4Z', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.500 2', repeat: 'M4 11a8 8 0 0 1 14-4.500L20 8M20 4v4h-4M20 13a8 8 0 0 1-14 4.500L4 16M4 20v-4h4',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5.500 11h13v9h-13Z', chart: 'M4 20V4M4 20h16M8 16v-4M12.500 16V8M17 16v-6', calendar: 'M4.500 6h15v14h-15ZM4.500 10.500h15M8.500 3.500V7M15.500 3.500V7', medal: 'M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8.500 10 6 3h4l2 5 2-5h4l-2.500 7', gear: 'M12 15.200a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400ZM12 3v2.500M12 18.500V21M4.200 7.500l2.200 1.300M17.600 15.200l2.200 1.300M4.200 16.500l2.200-1.300M17.600 8.800l2.200-1.300',
  download: 'M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14', upload: 'M12 16V5M7.500 9 12 4.500 16.500 9M5 20h14', copy: 'M9 9h11v11H9ZM5 15H4V4h11v1', edit: 'M5 19l1-4L16 5l3 3L9 18l-4 1ZM14 7l3 3', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7', bolt: 'M13 3 5 14h6l-1 7 8-11h-6l1-7Z', peak: 'M3 19 10 6l4 7 2-3 5 9ZM8.200 9.500l1.800 1.500 1.500-2',
}
export type IconName = keyof typeof PATHS
export const Icon = ({ name, size = 24, fill = false }: { name: IconName; size?: number; fill?: boolean }) =>
  <svg class="icon" width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
