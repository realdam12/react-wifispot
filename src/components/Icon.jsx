const paths = {
  food: <path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18M20 3c-4 0-5 4-5 9h5M20 3v18" />,
  map: <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15" />,
  heart: <path d="M20.8 8.5c0 4.4-8.8 10-8.8 10S3.2 12.9 3.2 8.5a4.6 4.6 0 0 1 8.8-1.8 4.6 4.6 0 0 1 8.8 1.8Z" />,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  target: <><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  minus: <path d="M5 12h14"/>,
  chevronDown: <path d="m6 9 6 6 6-6"/>,
  navigation: <path d="m3 11 18-8-8 18-3-7-7-3Z"/>,
  external: <><path d="M13 5h6v6M19 5l-9 9"/><path d="M19 13v6H5V5h6"/></>,
  leaf: <><path d="M20 4C9 3 4 8 5 14c1 5 7 6 11 1 3-4 4-11 4-11Z"/><path d="M3 21 15 9"/></>,
}
export default function Icon({name,size=20,filled=false}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}
