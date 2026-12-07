const paths = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 15v2',
  eye: 'M2 12c2.5-4 6-6 10-6s7.5 2 10 6c-2.5 4-6 6-10 6s-7.5-2-10-6Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  'eye-off': 'M3 3l18 18 M10 6.2a11 11 0 0 1 2-.2c4 0 7.5 2 10 6a18 18 0 0 1-3 3.5 M6.3 7.8A17 17 0 0 0 2 12c2.5 4 6 6 10 6 1.2 0 2.4-.2 3.5-.6 M9.9 9.9a3 3 0 0 0 4.2 4.2',
  leaf: 'M20 4c-8 0-14 3-14 10a5 5 0 0 0 5 5c7 0 10-7 9-15ZM4 21c3-5 7-9 12-12',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  photo: 'M3 4h18v16H3z M3 17l5-5 4 4 3-3 6 5 M15 8h.01',
  folder: 'M3 7V5h6l2 2h10v13H3z',
  logs: 'M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h4',
  bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9 M10 21h4',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  moon: 'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  temperature: 'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0Z M12 11v7',
  droplet: 'M12 3c1 3 7 8 7 12a7 7 0 0 1-14 0c0-4 6-9 7-12Z M8 15a4 4 0 0 0 4 4',
  reservoir: 'M4 4h16v16H4z M4 12c3-3 5 3 8 0s5 3 8 0',
  water: 'M12 2c1 3 6 7 6 10a6 6 0 1 1-12 0c0-3 5-7 6-10Z M9 20h6 M10 13h4 M12 11v4',
  rain: 'M6 15a4 4 0 1 1 .7-7.9 6 6 0 0 1 11.5 1.2A3.5 3.5 0 1 1 18 15H6 M8 18l-1 3m6-3-1 3m6-3-1 3',
  trend: 'M6 18 18 6 M8 6h10v10',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  back: 'M20 12H5m6-6-6 6 6 6',
  stop: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z M10 10h4v4h-4z',
  play: 'm8 5 12 7-12 7z',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  phone: 'M7 2h10v20H7z M11 19h2',
  chevron: 'm9 6 6 6-6 6',
  close: 'm6 6 12 12M18 6 6 18',
  activity: 'M2 12h5l3-7 4 14 3-7h5',
  shield: 'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6z M8 12l3 3 5-6',
  trash: 'M4 6h16 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
  calendar: 'M3 5h18v16H3z M3 10h18 M8 3v4m8-4v4',
  spark: 'M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z',
  check: 'm5 12 4 4L19 6',
}

export default function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

export function Brand() {
  return <span className="brand"><span className="brand-mark"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 17c6-8 19-8 26 0-7 8-20 8-26 0Z"/><path d="M16 21c-3-3-2-7 4-11 2 7 0 10-4 11Zm0 0c0-2 1-5 3-8m-4 7c-4 0-5-2-5-5 3 0 5 2 5 5Z"/></svg></span><span>SPIN-A.I.CH</span></span>
}
