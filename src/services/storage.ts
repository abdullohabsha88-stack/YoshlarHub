import type { AppState, StartupDraft } from '../types';

export const STORAGE_KEY_V2 = 'yoshlarhub_state_v2';
export const LEGACY_STORAGE_KEY_V1 = 'yoshlarhub_state_v1';
export const CURRENT_SCHEMA_VERSION = 2;

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

function getSafeStorage(customStorage?: StorageLike): StorageLike | null {
  if (customStorage) return customStorage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function mergeWithSeedState(parsed: Partial<AppState>, seed: AppState): AppState {
  const seedStartupMap = new Map(seed.startups.map((s) => [s.id, s]));
  const mergedStartups = Array.isArray(parsed.startups)
    ? parsed.startups.map((st) => {
        const fallback = seedStartupMap.get(st.id);
        return {
          ...fallback,
          ...st,
          features: st.features ?? fallback?.features ?? [],
          trendingScore: st.trendingScore ?? fallback?.trendingScore ?? st.views,
        };
      })
    : seed.startups;

  const seedGrantMap = new Map(seed.grants.map((g) => [g.id, g]));
  const mergedGrants = Array.isArray(parsed.grants)
    ? parsed.grants.map((gr) => {
        const fallback = seedGrantMap.get(gr.id);
        return {
          ...fallback,
          ...gr,
          officialSourceUrl: gr.officialSourceUrl ?? fallback?.officialSourceUrl,
        };
      })
    : seed.grants;

  return {
    ...seed,
    ...parsed,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : seed.theme ?? 'light',
    recentSearches: Array.isArray(parsed.recentSearches)
      ? parsed.recentSearches.filter((q): q is string => typeof q === 'string' && q.trim().length > 0).slice(0, 6)
      : seed.recentSearches ?? [],
    startupDraft: parsed.startupDraft ?? null,
    startups: mergedStartups,
    grants: mergedGrants,
    settings: {
      ...seed.settings,
      ...(parsed.settings ?? {}),
    },
    cv: {
      ...seed.cv,
      ...(parsed.cv ?? {}),
      templateId: parsed.cv?.templateId ?? seed.cv.templateId ?? 'classic',
    },
  };
}

export function loadAppState(seed: AppState, customStorage?: StorageLike): AppState {
  const storage = getSafeStorage(customStorage);
  if (!storage) return seed;

  try {
    const rawV2 = storage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<AppState>;
      if (parsed && Array.isArray(parsed.startups) && Array.isArray(parsed.jobs)) {
        return mergeWithSeedState(parsed, seed);
      }
    }

    // Migrate from v1 if present
    const rawV1 = storage.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1) as Partial<AppState>;
      if (parsedV1 && Array.isArray(parsedV1.startups) && Array.isArray(parsedV1.jobs)) {
        const migrated = mergeWithSeedState(parsedV1, seed);
        try {
          storage.setItem(STORAGE_KEY_V2, JSON.stringify(migrated));
        } catch {
          // Ignore quota error
        }
        return migrated;
      }
    }

    return seed;
  } catch {
    return seed;
  }
}

export function saveAppState(state: AppState, customStorage?: StorageLike): void {
  const storage = getSafeStorage(customStorage);
  if (!storage) return;
  try {
    storage.setItem(
      STORAGE_KEY_V2,
      JSON.stringify({
        ...state,
        schemaVersion: CURRENT_SCHEMA_VERSION,
      })
    );
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function clearAppState(customStorage?: StorageLike): void {
  const storage = getSafeStorage(customStorage);
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY_V2);
    storage.removeItem(LEGACY_STORAGE_KEY_V1);
  } catch {
    // Ignore errors
  }
}

export function pushRecentSearch(current: string[] | undefined, query: string): string[] {
  const clean = query.trim();
  if (clean.length < 2) return current ?? [];
  const lower = clean.toLowerCase();
  const filtered = (current ?? []).filter((item) => item.trim().toLowerCase() !== lower);
  return [clean, ...filtered].slice(0, 6);
}

export function createDefaultStartupDraft(authorName = '', region = 'Andijon viloyati'): StartupDraft {
  return {
    step: 1,
    name: '',
    tagline: '',
    problem: '',
    solution: '',
    description: '',
    featuresText: '',
    roadmap: '',
    category: 'IT va texnologiya',
    stage: 'G‘oya',
    collaborationType: 'Hamkor izlayman',
    team: '',
    fundingNeeded: '',
    fundingUsage: '',
    mediaUrl: '',
    authorName,
    authorRole: 'Loyiha muallifi',
    region,
  };
}
