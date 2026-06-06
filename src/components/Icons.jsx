// Conjunto de ícones SVG inline (sem dependências externas).
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }

export const IconNest = ({ size = 22, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3.5 21 11h-3v8H6v-8H3z" fill={color} />
    <rect x="10" y="13" width="4" height="6" rx="0.8" fill="#fff" />
  </svg>
)
export const IconPlus = (p) => (<svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>)
export const IconEdit = (p) => (<svg {...base} {...p}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>)
export const IconTrash = (p) => (<svg {...base} {...p}><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6" /></svg>)
export const IconCheck = (p) => (<svg {...base} {...p}><path d="M20 6 9 17l-5-5" /></svg>)
export const IconCheckBig = (p) => (<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M20 6 9 17l-5-5" /></svg>)
export const IconCopy = (p) => (<svg {...base} {...p}><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>)
export const IconBack = (p) => (<svg {...base} {...p}><path d="M19 12H5M12 19l-7-7 7-7" /></svg>)
export const IconClose = (p) => (<svg {...base} {...p}><path d="M18 6 6 18M6 6l12 12" /></svg>)
export const IconLock = (p) => (<svg {...base} {...p}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>)
export const IconBox = (p) => (<svg {...base} {...p}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><path d="m3.3 7 8.7 5 8.7-5M12 22V12" /></svg>)
export const IconWallet = (p) => (<svg {...base} {...p}><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /><path d="M3 7h16a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H3z" /><circle cx="16" cy="12" r="1" /></svg>)
export const IconImage = (p) => (<svg {...base} {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" /></svg>)
export const IconCart = (p) => (<svg {...base} {...p}><path d="M6 6h15l-1.5 9h-12z" /><path d="M6 6 5 3H2" /><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /></svg>)
export const IconTag = (p) => (<svg {...base} {...p}><path d="M20 12.5 12.5 20a2 2 0 0 1-2.8 0l-6-6A2 2 0 0 1 3 12.6V5a2 2 0 0 1 2-2h7.6a2 2 0 0 1 1.4.6l6 6a2 2 0 0 1 0 2.9z" /><circle cx="7.5" cy="7.5" r="1.3" /></svg>)
export const IconTicket = (p) => (<svg {...base} {...p}><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-4z" /><path d="M13 6v2M13 11v2M13 16v2" /></svg>)
export const IconClock = (p) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>)
export const IconGift = (p) => (<svg {...base} {...p}><path d="M20 12v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8" /><path d="M2 8h20v4H2zM12 21V8" /><path d="M12 8S10.5 4 8 4a2 2 0 0 0 0 4zM12 8s1.5-4 4-4a2 2 0 0 1 0 4z" /></svg>)
export const IconFire = (p) => (<svg {...base} {...p}><path d="M12 3c1 3-2 4-2 7a2 2 0 0 0 4 0c0-1 0-2 .5-3 1.5 1.5 2.5 3 2.5 5a5 5 0 0 1-10 0c0-3.5 3-5 5-9z" /></svg>)
export const IconSpark = (p) => (<svg {...base} {...p}><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></svg>)

/* --- Ícones de categoria (traço fino) --- */
const cat = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }
export const IconSofa = ({ size = 44 }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...cat}><path d="M5 11V8.5A2.5 2.5 0 0 1 7.5 6h9A2.5 2.5 0 0 1 19 8.5V11" /><path d="M3 12.5A1.5 1.5 0 0 1 6 12.5V15h12v-2.5a1.5 1.5 0 0 1 3 0V18H3z" /><path d="M6 18v2M18 18v2" /></svg>)
export const IconKitchen = ({ size = 44 }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...cat}><path d="M4 9h16v2a8 8 0 0 1-16 0z" /><path d="M4 10H2M22 10h-2M12 5v4" /><circle cx="12" cy="4" r="1" /></svg>)
export const IconBed = ({ size = 44 }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...cat}><path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6" /><path d="M3 14h18" /><path d="M7 10V8.5A1.5 1.5 0 0 1 8.5 7H11v3M13 10V7h2.5A1.5 1.5 0 0 1 17 8.5V10" /><path d="M3 18v2M21 18v2" /></svg>)
export const IconBath = ({ size = 44 }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...cat}><path d="M12 3.2S6 9.5 6 13.6a6 6 0 0 0 12 0C18 9.5 12 3.2 12 3.2z" /></svg>)
export const IconRoller = ({ size = 44 }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...cat}><rect x="3.5" y="4" width="13" height="5" rx="1" /><path d="M16.5 6.5H20V11h-6.5v2.2a1 1 0 0 1-1 1H11V20" /></svg>)
export const IconBrick = ({ size = 44 }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...cat}><rect x="3" y="5" width="18" height="14" rx="1" /><path d="M3 12h18M9 5v3.5M15 8.5V5M9 12v3.5M15 15.5V12M3 8.5h6M15 8.5h6M9 15.5h6" /></svg>)
export const IconBulb = ({ size = 44 }) => (<svg width={size} height={size} viewBox="0 0 24 24" {...cat}><path d="M9.5 18h5M10.5 21h3" /><path d="M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.1 1.3 1.2 2.4h5.2c.1-1.1.5-1.8 1.2-2.4A6 6 0 0 0 12 3z" /></svg>)
