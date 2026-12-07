/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SuspectNoteStatus = 'neutral' | 'suspect' | 'contradiction' | 'cleared';

export interface SuspectNoteEntry {
  text: string;
  status: SuspectNoteStatus;
  updatedAt: number;
}

export type ScenarioNotes = Record<string, SuspectNoteEntry>;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export const NOTES_STORAGE_PREFIX = 'suc_dosyasi_notes_v1_';
export const GENERAL_NOTE_KEY = 'general';
export const NOTES_UPDATED_EVENT = 'suc_dosyasi_notes_updated';

const VALID_STATUSES: ReadonlySet<SuspectNoteStatus> = new Set([
  'neutral',
  'suspect',
  'contradiction',
  'cleared',
]);

export function getNotesStorageKey(scenarioId: string): string {
  return `${NOTES_STORAGE_PREFIX}${scenarioId}`;
}

export function createEmptyNoteEntry(): SuspectNoteEntry {
  return {
    text: '',
    status: 'neutral',
    updatedAt: 0,
  };
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Accessing localStorage can throw SecurityError in restricted contexts
  }
  return null;
}

function sanitizeNoteEntry(raw: unknown): SuspectNoteEntry | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const text = typeof candidate.text === 'string' ? candidate.text : '';
  const status: SuspectNoteStatus =
    typeof candidate.status === 'string' && VALID_STATUSES.has(candidate.status as SuspectNoteStatus)
      ? (candidate.status as SuspectNoteStatus)
      : 'neutral';
  const updatedAt =
    typeof candidate.updatedAt === 'number' && Number.isFinite(candidate.updatedAt)
      ? candidate.updatedAt
      : 0;

  return { text, status, updatedAt };
}

export function loadScenarioNotes(
  scenarioId: string,
  storage: StorageLike | null = getDefaultStorage()
): ScenarioNotes {
  if (!scenarioId || !storage) {
    return {};
  }

  try {
    const raw = storage.getItem(getNotesStorageKey(scenarioId));
    if (!raw) {
      return {};
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    const result: ScenarioNotes = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!key) continue;
      const sanitized = sanitizeNoteEntry(value);
      if (sanitized && (sanitized.text.length > 0 || sanitized.status !== 'neutral')) {
        result[key] = sanitized;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function getNoteEntry(notes: ScenarioNotes, entryId: string): SuspectNoteEntry {
  return notes[entryId] || createEmptyNoteEntry();
}

export function applyScenarioNoteUpdate(
  notes: ScenarioNotes,
  entryId: string,
  patch: Partial<Pick<SuspectNoteEntry, 'text' | 'status'>>,
  now: number = Date.now()
): ScenarioNotes {
  if (!entryId) {
    return notes;
  }

  const existing = notes[entryId] || createEmptyNoteEntry();
  const nextText = typeof patch.text === 'string' ? patch.text : existing.text;
  const nextStatus: SuspectNoteStatus =
    patch.status && VALID_STATUSES.has(patch.status) ? patch.status : existing.status;

  const nextNotes: ScenarioNotes = { ...notes };
  if (nextText.length === 0 && nextStatus === 'neutral') {
    delete nextNotes[entryId];
  } else {
    nextNotes[entryId] = {
      text: nextText,
      status: nextStatus,
      updatedAt: now,
    };
  }
  return nextNotes;
}

export function persistScenarioNotes(
  scenarioId: string,
  notes: ScenarioNotes,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!scenarioId || !storage) {
    return;
  }

  try {
    const storageKey = getNotesStorageKey(scenarioId);
    if (Object.keys(notes).length === 0 && typeof storage.removeItem === 'function') {
      storage.removeItem(storageKey);
    } else {
      storage.setItem(storageKey, JSON.stringify(notes));
    }
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent(NOTES_UPDATED_EVENT, { detail: { scenarioId } }));
    }
  } catch {
    // Ignore QuotaExceededError / SecurityError so in-memory state still updates
  }
}

export function saveScenarioNote(
  scenarioId: string,
  entryId: string,
  patch: Partial<Pick<SuspectNoteEntry, 'text' | 'status'>>,
  storage: StorageLike | null = getDefaultStorage(),
  now: number = Date.now()
): ScenarioNotes {
  const currentNotes = loadScenarioNotes(scenarioId, storage);
  if (!scenarioId || !entryId) {
    return currentNotes;
  }

  const nextNotes = applyScenarioNoteUpdate(currentNotes, entryId, patch, now);
  persistScenarioNotes(scenarioId, nextNotes, storage);
  return nextNotes;
}

export function isActiveNoteEntry(entry: SuspectNoteEntry | undefined): boolean {
  if (!entry) return false;
  return entry.text.trim().length > 0 || entry.status !== 'neutral';
}

export function countActiveNotes(notes: ScenarioNotes, validIds?: string[]): number {
  const allowedSet = validIds ? new Set(validIds) : null;
  let count = 0;

  for (const [id, entry] of Object.entries(notes)) {
    if (allowedSet && !allowedSet.has(id)) continue;
    if (isActiveNoteEntry(entry)) {
      count += 1;
    }
  }

  return count;
}

export function clearScenarioNotes(
  scenarioId: string,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!scenarioId || !storage) return;
  try {
    const storageKey = getNotesStorageKey(scenarioId);
    if (typeof storage.removeItem === 'function') {
      storage.removeItem(storageKey);
    } else {
      storage.setItem(storageKey, JSON.stringify({}));
    }
  } catch {
    // Ignore storage errors
  }
}
