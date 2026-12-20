import { CaseScenario } from '../types';

export const MAX_FIRESTORE_CASE_BYTES = 950_000;

/**
 * Recursively strips keys with `undefined` values from plain objects while
 * preserving arrays, `null`, `0`, `false`, and empty strings.
 */
export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }

  if (value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        result[key] = stripUndefined(val);
      }
    }
    return result as T;
  }

  return value;
}

/**
 * Estimates the UTF-8 byte size of a JSON-serializable Firestore payload.
 */
export function estimatePayloadBytes(payload: unknown): number {
  return new TextEncoder().encode(JSON.stringify(payload)).length;
}

/**
 * Returns true only when the Firebase Auth user is non-anonymous, has a verified
 * email, and matches `adminEmail` case-insensitively.
 */
export function isVerifiedAdminUser(
  firebaseUser: { email?: string | null; emailVerified?: boolean; isAnonymous?: boolean } | null | undefined,
  adminEmail: string
): boolean {
  if (!firebaseUser) return false;
  if (firebaseUser.isAnonymous) return false;
  if (firebaseUser.emailVerified !== true) return false;
  return firebaseUser.email?.toLowerCase() === adminEmail.toLowerCase();
}

/**
 * Merges built-in and custom scenarios:
 * - Excludes drafts unless `options.includeDrafts` is true (missing status defaults to published).
 * - Deduplicates by `id` (first occurrence wins for custom scenarios, replacing built-in cases in-place).
 */
export function mergeScenarios(
  builtIn: CaseScenario[],
  custom: CaseScenario[],
  options?: { includeDrafts?: boolean }
): CaseScenario[] {
  const includeDrafts = options?.includeDrafts === true;

  const filteredCustom = custom.filter((c) => {
    const effectiveStatus = c.status ?? 'published';
    return includeDrafts || effectiveStatus !== 'draft';
  });

  const customMap = new Map<string, CaseScenario>();
  for (const item of filteredCustom) {
    if (!customMap.has(item.id)) {
      customMap.set(item.id, item);
    }
  }

  const seenIds = new Set<string>();
  const merged: CaseScenario[] = [];

  for (const b of builtIn) {
    if (seenIds.has(b.id)) continue;
    seenIds.add(b.id);
    const override = customMap.get(b.id);
    merged.push(override ? override : b);
  }

  for (const [id, item] of customMap.entries()) {
    if (!seenIds.has(id)) {
      seenIds.add(id);
      merged.push(item);
    }
  }

  return merged;
}

export type AdminCaseOrigin = 'system' | 'firestore_override' | 'firestore_custom';

export interface AdminCatalogEntry {
  id: string;
  scenario: CaseScenario;
  origin: AdminCaseOrigin;
  isLiveInLobby: boolean;
  isDraft: boolean;
  hasSystemFallback: boolean;
}

/**
 * Builds a single deduplicated case catalog for the admin panel.
 * Custom Firestore records override built-in cases with the same `id` so each
 * case appears exactly once with an explicit source and live status badge.
 */
export function buildAdminCaseCatalog(
  builtIn: CaseScenario[],
  custom: CaseScenario[]
): AdminCatalogEntry[] {
  const builtInMap = new Map<string, CaseScenario>();
  for (const b of builtIn) {
    if (!builtInMap.has(b.id)) {
      builtInMap.set(b.id, b);
    }
  }

  const customMap = new Map<string, CaseScenario>();
  for (const c of custom) {
    if (!customMap.has(c.id)) {
      customMap.set(c.id, c);
    }
  }

  const customOnly: AdminCatalogEntry[] = [];
  const overrides: AdminCatalogEntry[] = [];
  const systemOnly: AdminCatalogEntry[] = [];

  for (const [id, c] of customMap.entries()) {
    const isDraft = c.status === 'draft';
    const hasSystemFallback = builtInMap.has(id);
    const entry: AdminCatalogEntry = {
      id,
      scenario: c,
      origin: hasSystemFallback ? 'firestore_override' : 'firestore_custom',
      isLiveInLobby: !isDraft,
      isDraft,
      hasSystemFallback,
    };
    if (hasSystemFallback) {
      overrides.push(entry);
    } else {
      customOnly.push(entry);
    }
  }

  for (const [id, b] of builtInMap.entries()) {
    if (customMap.has(id)) continue;
    const isDraft = b.status === 'draft';
    systemOnly.push({
      id,
      scenario: b,
      origin: 'system',
      isLiveInLobby: !isDraft,
      isDraft,
      hasSystemFallback: true,
    });
  }

  return [...customOnly, ...overrides, ...systemOnly];
}

/**
 * Returns true if the user record represents a guest/anonymous session rather
 * than a registered email account.
 */
export function isGuestAccount(user: {
  uid?: string;
  email?: string;
  isGuest?: boolean;
}): boolean {
  if (user.isGuest === true) return true;
  if (typeof user.uid === 'string' && user.uid.startsWith('guest_')) return true;
  if (!user.email || user.email.trim().length === 0) return true;
  return false;
}

/**
 * Triggers a reliable client-side JSON file download via Blob URL.
 */
export function downloadJsonFile(filename: string, data: unknown): void {
  const jsonText = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
