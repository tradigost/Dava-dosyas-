/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AccusationSubmission, EnvelopeNumber } from '../types';

export const ACTIVE_SESSION_STORAGE_KEY = 'suc_dosyasi_active_session_v1';
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export type ResumableGameView = 'BRIEFING' | 'ENVELOPE_ACTIVE' | 'ACCUSATION';

export interface ActiveGameSession {
  scenarioId: string;
  gameView: ResumableGameView;
  currentEnvelope: EnvelopeNumber;
  viewingEnvelope: EnvelopeNumber;
  playerCount: number;
  playerNames: string[];
  activePlayerId: string;
  localInspectorId: string | null;
  localEnvelopeCompleted: boolean;
  submissions: Record<string, AccusationSubmission>;
  gateAttempts: number;
  updatedAt: number;
}

export interface SessionStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

const RESUMABLE_VIEWS: ReadonlySet<ResumableGameView> = new Set([
  'BRIEFING',
  'ENVELOPE_ACTIVE',
  'ACCUSATION',
]);

function getDefaultStorage(): SessionStorageLike | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Accessing localStorage can throw SecurityError in restricted contexts
  }
  return null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

function parseActiveSession(raw: unknown): ActiveGameSession | null {
  if (!isPlainObject(raw)) {
    return null;
  }

  const {
    scenarioId,
    gameView,
    currentEnvelope,
    viewingEnvelope,
    playerCount,
    playerNames,
    activePlayerId,
    localInspectorId,
    localEnvelopeCompleted,
    submissions,
    gateAttempts,
    updatedAt,
  } = raw;

  if (typeof scenarioId !== 'string' || scenarioId.trim().length === 0) {
    return null;
  }
  if (typeof gameView !== 'string' || !RESUMABLE_VIEWS.has(gameView as ResumableGameView)) {
    return null;
  }
  if (!isPositiveInt(currentEnvelope) || !isPositiveInt(viewingEnvelope)) {
    return null;
  }
  if (!isPositiveInt(playerCount) || playerCount > 12) {
    return null;
  }
  if (!Array.isArray(playerNames) || playerNames.length === 0 || !playerNames.every((n) => typeof n === 'string')) {
    return null;
  }
  if (typeof activePlayerId !== 'string' || activePlayerId.length === 0) {
    return null;
  }
  if (localInspectorId !== null && typeof localInspectorId !== 'string') {
    return null;
  }
  if (typeof localEnvelopeCompleted !== 'boolean') {
    return null;
  }
  if (!isPlainObject(submissions)) {
    return null;
  }
  if (typeof gateAttempts !== 'number' || !Number.isInteger(gateAttempts) || gateAttempts < 0) {
    return null;
  }
  if (typeof updatedAt !== 'number' || !Number.isFinite(updatedAt) || updatedAt <= 0) {
    return null;
  }

  return {
    scenarioId,
    gameView: gameView as ResumableGameView,
    currentEnvelope,
    viewingEnvelope,
    playerCount,
    playerNames: [...playerNames],
    activePlayerId,
    localInspectorId,
    localEnvelopeCompleted,
    submissions: { ...(submissions as Record<string, AccusationSubmission>) },
    gateAttempts,
    updatedAt,
  };
}

/**
 * Loads a previously saved local game session if valid and within the 7-day retention window.
 */
export function loadActiveSession(
  storage: SessionStorageLike | null = getDefaultStorage(),
  now: number = Date.now()
): ActiveGameSession | null {
  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    const session = parseActiveSession(parsed);
    if (!session) {
      return null;
    }

    if (now - session.updatedAt > SESSION_MAX_AGE_MS) {
      clearActiveSession(storage);
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

/**
 * Persists the current local game session to storage while catching QuotaExceeded/Security errors.
 */
export function saveActiveSession(
  session: Omit<ActiveGameSession, 'updatedAt'> & { updatedAt?: number },
  storage: SessionStorageLike | null = getDefaultStorage(),
  now: number = Date.now()
): boolean {
  if (!storage) {
    return false;
  }

  const normalized = parseActiveSession({
    ...session,
    updatedAt:
      typeof session.updatedAt === 'number' && Number.isFinite(session.updatedAt) && session.updatedAt > 0
        ? session.updatedAt
        : now,
  });
  if (!normalized) {
    return false;
  }

  try {
    storage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

/**
 * Removes any saved active local session from storage.
 */
export function clearActiveSession(
  storage: SessionStorageLike | null = getDefaultStorage()
): void {
  if (!storage) {
    return;
  }

  try {
    if (typeof storage.removeItem === 'function') {
      storage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    } else {
      storage.setItem(ACTIVE_SESSION_STORAGE_KEY, '');
    }
  } catch {
    // Ignore storage errors
  }
}
