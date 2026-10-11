import { useEffect } from 'react';
import { useUIStore } from '../stores/uiStore';

// Map of canonical tab IDs to URL hash/paths
export const VALID_ROUTES = [
  'events',
  'merch',
  'fundraising',
  'memory',
  'announcements-view',
  'dashboard',
  'verifications',
  'roles',
  'expenses',
  'budgets',
  'sponsors',
  'manual-income',
  'reports',
  'announcements',
  'merchandise',
  'orders',
  'scanner',
  'attendees',
  'tasks',
  'checkin',
  'claims',
] as const;

export type AppRoute = typeof VALID_ROUTES[number] | string;

/**
 * Extracts the active route from the browser URL (hash or pathname).
 */
export function getRouteFromUrl(): string | null {
  if (typeof window === 'undefined') return null;

  // 1. Check hash first (e.g. #fundraising, #merch, #orders)
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (hash) {
    const cleanHash = hash.split('?')[0].split('/')[0];
    if (VALID_ROUTES.includes(cleanHash as any)) {
      return cleanHash;
    }
  }

  // 2. Check pathname (e.g. /fundraising, /orders, /merch)
  const path = window.location.pathname.replace(/^\//, '').trim();
  if (path) {
    const cleanPath = path.split('?')[0].split('/')[0];
    if (VALID_ROUTES.includes(cleanPath as any)) {
      return cleanPath;
    }
  }

  return null;
}

/**
 * Navigates to a specific route, updating URL history and Zustand store.
 */
export function navigateTo(route: string, replace = false) {
  if (typeof window === 'undefined') return;

  const currentTab = useUIStore.getState().activeTab;
  if (currentTab !== route) {
    useUIStore.getState().setActiveTab(route);
  }

  const targetHash = `#${route}`;
  if (window.location.hash !== targetHash) {
    if (replace) {
      window.history.replaceState(null, '', targetHash);
    } else {
      window.history.pushState(null, '', targetHash);
    }
  }
}

/**
 * Hook to synchronize browser URL and history with active tab state.
 * Enables deep linking, back/forward button navigation, and URL bookmarking.
 */
export function useRouterSync() {
  const { activeTab, setActiveTab } = useUIStore();

  useEffect(() => {
    // 1. Initialize from URL on mount
    const initialRoute = getRouteFromUrl();
    if (initialRoute && initialRoute !== activeTab) {
      setActiveTab(initialRoute);
    } else if (!window.location.hash && activeTab) {
      // Sync initial tab to URL hash
      window.history.replaceState(null, '', `#${activeTab}`);
    }

    // 2. Handle browser Back/Forward (popstate & hashchange)
    const handleUrlChange = () => {
      const currentRoute = getRouteFromUrl();
      if (currentRoute && currentRoute !== useUIStore.getState().activeTab) {
        useUIStore.getState().setActiveTab(currentRoute);
      }
    };

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);

    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  // 3. Keep URL hash in sync when activeTab changes programmatically
  useEffect(() => {
    if (!activeTab) return;
    const targetHash = `#${activeTab}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
  }, [activeTab]);
}
