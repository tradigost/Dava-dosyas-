/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StorageLike } from './readEvidence';

export const PUZZLE_STORAGE_PREFIX = 'suc_dosyasi_puzzles_v1_';

export function getSolvedPuzzlesStorageKey(caseKey: string): string {
  return `${PUZZLE_STORAGE_PREFIX}${caseKey}`;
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

const TURKISH_CHAR_MAP: Record<string, string> = {
  ç: 'C',
  Ç: 'C',
  ğ: 'G',
  Ğ: 'G',
  ı: 'I',
  İ: 'I',
  i: 'I',
  I: 'I',
  ö: 'O',
  Ö: 'O',
  ş: 'S',
  Ş: 'S',
  ü: 'U',
  Ü: 'U',
};

/**
 * Normalizes a puzzle answer by folding Turkish characters to uppercase ASCII
 * and stripping all whitespace and punctuation so inputs like "21:45", "o-z-a-n",
 * and "Hayalet Yazar!" compare deterministically across all locales.
 */
export function normalizePuzzleAnswer(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }
  let mapped = '';
  for (const ch of input) {
    mapped += TURKISH_CHAR_MAP[ch] ?? ch;
  }
  return mapped.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Returns true if the normalized user input matches any normalized accepted answer.
 */
export function checkPuzzleAnswer(input: string, acceptedAnswers: string[]): boolean {
  const normalizedInput = normalizePuzzleAnswer(input);
  if (!normalizedInput || !Array.isArray(acceptedAnswers) || acceptedAnswers.length === 0) {
    return false;
  }
  return acceptedAnswers.some((accepted) => {
    const normalizedAccepted = normalizePuzzleAnswer(accepted);
    return normalizedAccepted.length > 0 && normalizedAccepted === normalizedInput;
  });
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

export function loadSolvedPuzzles(
  caseKey: string,
  storage: StorageLike | null = getDefaultStorage()
): string[] {
  if (!caseKey || !storage) {
    return [];
  }
  try {
    const raw = storage.getItem(getSolvedPuzzlesStorageKey(caseKey));
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return sanitizeIdList(parsed);
  } catch {
    return [];
  }
}

export function persistSolvedPuzzles(
  caseKey: string,
  solvedIds: string[],
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!caseKey || !storage) {
    return;
  }
  try {
    const storageKey = getSolvedPuzzlesStorageKey(caseKey);
    const cleaned = sanitizeIdList(solvedIds);
    if (cleaned.length === 0 && typeof storage.removeItem === 'function') {
      storage.removeItem(storageKey);
    } else {
      storage.setItem(storageKey, JSON.stringify(cleaned));
    }
  } catch {
    // Ignore QuotaExceededError / SecurityError so in-memory state still updates
  }
}

export function markPuzzleSolved(
  caseKey: string,
  puzzleId: string,
  storage: StorageLike | null = getDefaultStorage()
): string[] {
  const current = loadSolvedPuzzles(caseKey, storage);
  if (!caseKey || !puzzleId) {
    return current;
  }
  if (current.includes(puzzleId)) {
    return current;
  }
  const next = [...current, puzzleId];
  persistSolvedPuzzles(caseKey, next, storage);
  return next;
}

export function isPuzzleSolved(solvedIds: string[], puzzleId: string): boolean {
  return Boolean(puzzleId) && solvedIds.includes(puzzleId);
}
