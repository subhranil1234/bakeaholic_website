import type { BakeryStoreSchema, DemoAdminSession } from '../types/domain';

export const STORAGE_KEY = 'bakeaholic_platform_v2_data';
export const SESSION_STORAGE_KEY = 'bakeaholic_platform_v2_admin_session';
export const CURRENT_SCHEMA_VERSION = 2;

/**
 * Repository boundary designed for drop-in replacement by Supabase clients
 * (PostgreSQL tables, Supabase Auth, and Supabase Storage) in a later production phase.
 */
export interface BakeryDataRepository {
  loadState(fallback: BakeryStoreSchema): BakeryStoreSchema;
  saveState(state: BakeryStoreSchema): void;
  resetState(seed: BakeryStoreSchema): BakeryStoreSchema;
  loadAdminSession(): DemoAdminSession;
  saveAdminSession(session: DemoAdminSession): void;
  clearAdminSession(): void;
}

export const defaultAdminSession: DemoAdminSession = {
  isAuthenticated: false,
  username: '',
  roleLabel: 'Demo Owner',
  loggedInAt: null,
};

export const localBakeryRepository: BakeryDataRepository = {
  loadState(fallback) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
        return fallback;
      }
      const parsed = JSON.parse(raw) as Partial<BakeryStoreSchema>;
      if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== CURRENT_SCHEMA_VERSION) {
        // Safe merge with fallback if schema upgraded or malformed
        const merged: BakeryStoreSchema = {
          ...fallback,
          ...parsed,
          schemaVersion: CURRENT_SCHEMA_VERSION,
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        return merged;
      }
      return {
        ...fallback,
        ...parsed,
        content: {
          ...fallback.content,
          ...parsed.content,
          home: { ...fallback.content.home, ...parsed.content?.home },
          experience: { ...fallback.content.experience, ...parsed.content?.experience },
          catalog: { ...fallback.content.catalog, ...parsed.content?.catalog },
          bakeWall: { ...fallback.content.bakeWall, ...parsed.content?.bakeWall },
          visit: { ...fallback.content.visit, ...parsed.content?.visit },
          reviews: { ...fallback.content.reviews, ...parsed.content?.reviews },
          global: { ...fallback.content.global, ...parsed.content?.global },
        },
        settings: {
          ...fallback.settings,
          ...parsed.settings,
        },
      };
    } catch {
      return fallback;
    }
  },

  saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Unable to persist state to localStorage:', err);
    }
  },

  resetState(seed) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    } catch {
      // Ignore storage quota errors
    }
    return seed;
  },

  loadAdminSession() {
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return defaultAdminSession;
      const parsed = JSON.parse(raw) as DemoAdminSession;
      if (!parsed || typeof parsed.isAuthenticated !== 'boolean') return defaultAdminSession;
      return parsed;
    } catch {
      return defaultAdminSession;
    }
  },

  saveAdminSession(session) {
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors
    }
  },

  clearAdminSession() {
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },
};
