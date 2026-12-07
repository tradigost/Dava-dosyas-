/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface EvidenceMarks {
  readIds: string[];
  pinnedIds: string[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export const READ_EVIDENCE_STORAGE_PREFIX = 'suc_dosyasi_read_v1_';

export function getReadEvidenceStorageKey(caseKey: string): string {
  return `${READ_EVIDENCE_STORAGE_PREFIX}${caseKey}`;
}

export function createEmptyEvidenceMarks(): EvidenceMarks {
  return {
    readIds: [],
    pinnedIds: [],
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

function sanitizeIdList(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.length > 0 && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

export function loadEvidenceMarks(
  caseKey: string,
  storage: StorageLike | null = getDefaultStorage()
): EvidenceMarks {
  if (!caseKey || !storage) {
    return createEmptyEvidenceMarks();
  }

  try {
    const raw = storage.getItem(getReadEvidenceStorageKey(caseKey));
    if (!raw) {
      return createEmptyEvidenceMarks();
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createEmptyEvidenceMarks();
    }

    const candidate = parsed as Record<string, unknown>;
    return {
      readIds: sanitizeIdList(candidate.readIds),
      pinnedIds: sanitizeIdList(candidate.pinnedIds),
    };
  } catch {
    return createEmptyEvidenceMarks();
  }
}

export function persistEvidenceMarks(
  caseKey: string,
  marks: EvidenceMarks,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!caseKey || !storage) {
    return;
  }

  try {
    const storageKey = getReadEvidenceStorageKey(caseKey);
    if (
      marks.readIds.length === 0 &&
      marks.pinnedIds.length === 0 &&
      typeof storage.removeItem === 'function'
    ) {
      storage.removeItem(storageKey);
    } else {
      storage.setItem(storageKey, JSON.stringify(marks));
    }
  } catch {
    // Ignore QuotaExceededError / SecurityError so in-memory state still updates
  }
}

export function applyEvidenceRead(marks: EvidenceMarks, evidenceId: string): EvidenceMarks {
  if (!evidenceId || marks.readIds.includes(evidenceId)) {
    return marks;
  }
  return {
    readIds: [...marks.readIds, evidenceId],
    pinnedIds: marks.pinnedIds,
  };
}

export function applyEvidencePinToggle(marks: EvidenceMarks, evidenceId: string): EvidenceMarks {
  if (!evidenceId) {
    return marks;
  }
  const isPinned = marks.pinnedIds.includes(evidenceId);
  return {
    readIds: marks.readIds,
    pinnedIds: isPinned
      ? marks.pinnedIds.filter((id) => id !== evidenceId)
      : [...marks.pinnedIds, evidenceId],
  };
}

export function markEvidenceRead(
  caseKey: string,
  evidenceId: string,
  storage: StorageLike | null = getDefaultStorage()
): EvidenceMarks {
  const current = loadEvidenceMarks(caseKey, storage);
  if (!caseKey || !evidenceId) {
    return current;
  }

  const next = applyEvidenceRead(current, evidenceId);
  if (next !== current) {
    persistEvidenceMarks(caseKey, next, storage);
  }
  return next;
}

export function toggleEvidencePin(
  caseKey: string,
  evidenceId: string,
  storage: StorageLike | null = getDefaultStorage()
): EvidenceMarks {
  const current = loadEvidenceMarks(caseKey, storage);
  if (!caseKey || !evidenceId) {
    return current;
  }

  const next = applyEvidencePinToggle(current, evidenceId);
  persistEvidenceMarks(caseKey, next, storage);
  return next;
}
