import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, matchPath, useLocation } from 'react-router-dom';
import { companyNavigation, primaryNavigation, type NavigationItem, type ScreenDefinition } from '../app/navigation';
import { BrandMark, Icon } from './Icons';
function NavigationLinks({ items, onNavigate }: { items: NavigationItem[]; onNavigate?: (() => void) | undefined }) {
  return <ul className="navigation-list">{items.map((item) => <li key={item.to}>
    <NavLink to={item.to} end onClick={onNavigate} className={({ isActive }) => 'navigation-link' + (isActive ? ' is-active' : '')}>
      <Icon name={item.icon} /><span>{item.label}</span><span className="active-marker" aria-hidden="true" />
    </NavLink>
  </li>)}</ul>;
}
function SidebarContent({ onNavigate }: { onNavigate?: (() => void) | undefined }) {
  const { pathname } = useLocation();
  const companyId = matchPath({ path: '/company/:companyId', end: false }, pathname)?.params.companyId;
  return <div className="sidebar-content">
    <Link to="/dashboard" className="wordmark" onClick={onNavigate} aria-label="Pixel, dashboard">
      <span className="brand-symbol"><BrandMark /></span>
      <span>Pixel<span className="wordmark-caption">Dirección creativa</span></span>
    </Link>
    <div className="sidebar-navigation">
      <nav aria-label="Principal"><p className="navigation-heading">Espacio de trabajo</p>
        <NavigationLinks items={primaryNavigation} onNavigate={onNavigate} />
      </nav>
      {companyId && <nav className="company-navigation" aria-label="Navegación de empresa">
        <p className="navigation-heading">Espacio de empresa</p><p className="company-id" title={companyId}>{companyId}</p>
        <NavigationLinks items={companyNavigation(companyId)} onNavigate={onNavigate} />
      </nav>}
    </div>
    <div className="sidebar-footer"><span className="footer-line" aria-hidden="true" />
      <p>Identidad.<br />Criterio.<br />Dirección.</p><span className="footer-caption">Cada marca, su propio Pixel.</span>
    </div>
  </div>;
}
function MobileDrawer({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const elements = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((element) => element.getClientRects().length > 0);
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (!first || !last) return;
      if (!panel.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    const mediaQuery = window.matchMedia('(min-width: 960px)');
    const handleViewport = (event: MediaQueryListEvent) => { if (event.matches) onClose(); };
    document.addEventListener('keydown', handleKey);
    mediaQuery.addEventListener('change', handleViewport);
    return () => {
      document.removeEventListener('keydown', handleKey);
      mediaQuery.removeEventListener('change', handleViewport);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [onClose]);
  return <div className="drawer-root">
    <button className="drawer-backdrop" aria-label="Cerrar navegación" tabIndex={-1} onClick={onClose} />
    <aside id="mobile-navigation" ref={panelRef} className="sidebar drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <h2 id="drawer-title" className="sr-only">Navegación Pixel</h2>
      <button ref={closeRef} className="icon-button drawer-close" aria-label="Cerrar navegación" onClick={onClose}><Icon name="close" /></button>
      <SidebarContent onNavigate={onClose} />
    </aside>
  </div>;
}
export function Shell({ screen, children }: { screen: ScreenDefinition; children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  useEffect(() => { document.title = screen.title + ' · Pixel'; }, [screen.title]);
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Saltar al contenido</a>
    <aside className="sidebar desktop-sidebar" aria-label="Navegación Pixel"><SidebarContent /></aside>
    <div className="main-shell">
      <header className="main-header"><div className="header-location">
        <button className="icon-button menu-button" aria-label={drawerOpen ? 'Cerrar navegación' : 'Abrir navegación'}
          aria-expanded={drawerOpen} aria-controls="mobile-navigation" onClick={() => setDrawerOpen((open) => !open)}>
          <Icon name={drawerOpen ? 'close' : 'menu'} />
        </button>
        <span className="header-brand">Pixel</span><span className="header-divider" aria-hidden="true">/</span><span className="header-title">{screen.title}</span>
      </div><p className="header-note">Identidad que dirige ideas.</p></header>
      <main id="main-content" className="main-content" tabIndex={-1}>{children}</main>
      <footer className="main-footer"><span>Pixel</span><span>El criterio precede a la creación.</span></footer>
    </div>
    {drawerOpen && <MobileDrawer onClose={closeDrawer} />}
  </div>;
}
