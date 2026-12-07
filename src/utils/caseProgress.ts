/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const CASE_PROGRESS_STORAGE_KEY = 'suc_dosyasi_completed_v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface CompletedCaseEntry {
  bestScore: number;
  solved: boolean;
  rankTitle: string;
  completedAt: number;
  attempts: number;
}

export type CompletedCasesMap = Record<string, CompletedCaseEntry>;

export interface RecordCompletedCaseInput {
  scenarioId: string;
  score: number;
  solved: boolean;
  rankTitle: string;
  completedAt?: number;
}

export interface ShareableVerdictInput {
  scenarioTitle: string;
  won: boolean;
  score: number;
  rankTitle: string;
  majorityPercentage: number;
  shareUrl?: string;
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

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function sanitizeCompletedCaseEntry(raw: unknown): CompletedCaseEntry | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const bestScore =
    typeof candidate.bestScore === 'number' && Number.isFinite(candidate.bestScore)
      ? clampScore(candidate.bestScore)
      : 0;
  const solved = typeof candidate.solved === 'boolean' ? candidate.solved : false;
  const rankTitle = typeof candidate.rankTitle === 'string' ? candidate.rankTitle : '';
  const completedAt =
    typeof candidate.completedAt === 'number' && Number.isFinite(candidate.completedAt) && candidate.completedAt >= 0
      ? candidate.completedAt
      : 0;
  const attempts =
    typeof candidate.attempts === 'number' && Number.isFinite(candidate.attempts) && candidate.attempts >= 1
      ? Math.floor(candidate.attempts)
      : 1;

  return {
    bestScore,
    solved,
    rankTitle,
    completedAt,
    attempts,
  };
}

export function loadCompletedCases(
  storage: StorageLike | null = getDefaultStorage()
): CompletedCasesMap {
  if (!storage) {
    return {};
  }

  try {
    const raw = storage.getItem(CASE_PROGRESS_STORAGE_KEY);
    if (!raw) {
      return {};
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    const result: CompletedCasesMap = {};
    for (const [scenarioId, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!scenarioId) continue;
      const sanitized = sanitizeCompletedCaseEntry(value);
      if (sanitized) {
        result[scenarioId] = sanitized;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function recordCompletedCase(
  entry: RecordCompletedCaseInput,
  storage: StorageLike | null = getDefaultStorage()
): CompletedCasesMap {
  const current = loadCompletedCases(storage);
  if (!entry.scenarioId) {
    return current;
  }

  const normalizedScore = clampScore(entry.score);
  const completedAt =
    typeof entry.completedAt === 'number' && Number.isFinite(entry.completedAt) && entry.completedAt >= 0
      ? entry.completedAt
      : Date.now();
  const prev = current[entry.scenarioId];

  const nextEntry: CompletedCaseEntry = prev
    ? {
        bestScore: Math.max(prev.bestScore, normalizedScore),
        solved: prev.solved || Boolean(entry.solved),
        rankTitle:
          normalizedScore >= prev.bestScore && entry.rankTitle.trim().length > 0
            ? entry.rankTitle
            : prev.rankTitle || entry.rankTitle,
        completedAt,
        attempts: prev.attempts + 1,
      }
    : {
        bestScore: normalizedScore,
        solved: Boolean(entry.solved),
        rankTitle: entry.rankTitle,
        completedAt,
        attempts: 1,
      };

  const nextMap: CompletedCasesMap = {
    ...current,
    [entry.scenarioId]: nextEntry,
  };

  if (storage) {
    try {
      storage.setItem(CASE_PROGRESS_STORAGE_KEY, JSON.stringify(nextMap));
    } catch {
      // Ignore QuotaExceededError / SecurityError so in-memory state still updates
    }
  }

  return nextMap;
}

export function buildShareableVerdictText(params: ShareableVerdictInput): string {
  const score = clampScore(params.score);
  const majority = clampScore(params.majorityPercentage);
  const title = params.scenarioTitle.trim() || 'Suç Dosyası';
  const rank = params.rankTitle.trim();
  const url = params.shareUrl?.trim();

  const lines = [
    params.won
      ? '🔍 Suç Dosyası · Vaka Çözüldü!'
      : '📁 Suç Dosyası · Dosya Kapatıldı',
    `Dava: ${title}`,
    params.won
      ? `Masa Kararı: Doğru tespit (%${majority} çoğunluk)`
      : `Masa Kararı: Fail kaçtı (%${majority} çoğunluk)`,
    rank
      ? `Bireysel Puan: ${score}/100 · ${rank}`
      : `Bireysel Puan: ${score}/100`,
  ];

  if (url) {
    lines.push(`Sen de masaya otur: ${url}`);
  }

  return lines.join('\n');
}
