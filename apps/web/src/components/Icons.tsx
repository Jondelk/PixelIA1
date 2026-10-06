import type { ReactNode } from 'react';
export type IconName = 'dashboard' | 'companies' | 'login' | 'company' | 'brand' | 'pixel' | 'chat' | 'menu' | 'close' | 'arrow';
const shapes: Record<IconName, ReactNode> = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  companies: <path d="M3 21V7l8-3v17M11 21V10h10v11M2 21h20M6 9h2M6 13h2M6 17h2M15 14h2M15 18h2" />,
  login: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>,
  company: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V3h8v4M3 13h18M10 13v3h4v-3" /></>,
  brand: <path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5" />,
  pixel: <><circle cx="12" cy="12" r="3" /><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-35 12 12)" /></>,
  chat: <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2v-10A9 9 0 0 1 11 3h1.5a8.5 8.5 0 0 1 8.5 8.5Z" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
};
export function Icon({ name }: { name: IconName }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{shapes[name]}</svg>;
}
export function BrandMark({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 32 36" fill="none" aria-hidden="true" focusable="false">
    <path d="m16 2 13 7.5L16 17 3 9.5 16 2Z" fill="currentColor" />
    <path d="M3 9.5 16 17v15L3 24.5v-15Z" fill="currentColor" opacity=".3" />
    <path d="m16 17 13-7.5v15L16 32V17Z" fill="currentColor" opacity=".65" />
  </svg>;
}
