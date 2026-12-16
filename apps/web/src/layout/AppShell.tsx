import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Drawer } from '../components/ui';
import { Header } from './Header';
import { SidebarContent } from './Sidebar';

/**
 * Application frame: skip link, sidebar (rail on large screens, drawer on small),
 * sticky header and the routed page. On navigation, focus moves to the main
 * region so keyboard and screen-reader users land on the new page.
 */
export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setMenuOpen(false);
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo?.({ top: 0 });
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-ink-950 bg-city-grid">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-brand-600 px-4 py-2 font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-ink-800 bg-ink-950/90 backdrop-blur lg:block">
        <SidebarContent />
      </aside>

      <Drawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        label="Navigation"
        className="lg:hidden"
      >
        <div id="mobile-navigation" className="h-full">
          <SidebarContent onNavigate={() => setMenuOpen(false)} />
        </div>
      </Drawer>

      <div className="flex min-h-dvh flex-col lg:pl-64">
        <Header menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 outline-none sm:px-6 lg:px-10 lg:py-10"
        >
          <Outlet />
        </main>
        <footer className="border-t border-ink-800 px-4 py-6 text-xs text-ink-400 sm:px-6 lg:px-10">
          © {new Date().getFullYear()} Phlexcity · Foundation preview
        </footer>
      </div>
    </div>
  );
}
