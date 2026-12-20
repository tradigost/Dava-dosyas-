/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { StorageLike } from './caseProgress';

export const ACHIEVEMENTS_STORAGE_KEY = 'suc_dosyasi_achievements_v1';
export const PURE_DOCUMENT_MODE_KEY = 'suc_dosyasi_pure_doc_mode_v1';

export type AchievementId =
  | 'first_case_solved'
  | 'sherlock_rank'
  | 'solo_detective'
  | 'unanimous_table'
  | 'flawless_gates'
  | 'pure_document_master';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  badge: string;
}

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: 'first_case_solved',
    title: 'İlk Dosya Kapatıldı',
    description: 'En az bir soruşturmayı doğru faille sonuçlandırdınız.',
    badge: '📁',
  },
  {
    id: 'sherlock_rank',
    title: 'Efsanevi Başmüfettiş',
    description: 'Tek bir davada 90 veya üzeri bireysel puan aldınız.',
    badge: '🏆',
  },
  {
    id: 'solo_detective',
    title: 'Yalnız Kurt',
    description: 'Bir vakayı tek başınıza (Solo modda) çözdünüz.',
    badge: '🕵️',
  },
  {
    id: 'unanimous_table',
    title: 'Oybirliği Ustası',
    description: 'Çok oyunculu masada oybirliğiyle doğru katili yakaladınız.',
    badge: '⚖️',
  },
  {
    id: 'flawless_gates',
    title: 'Kusursuz Mühür',
    description: 'Zarf mühür kilitlerini hiç hata yapmadan geçerek vakayı çözdünüz.',
    badge: '🔏',
  },
  {
    id: 'pure_document_master',
    title: 'Saf Belge Uzmanı',
    description: 'Özet bulguları gizleyen Saf Belge Modu açıkken vaka çözdünüz.',
    badge: '📜',
  },
];

const VALID_IDS = new Set<AchievementId>(ACHIEVEMENT_DEFINITIONS.map((d) => d.id));

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function loadUnlockedAchievements(
  storage: StorageLike | null = getDefaultStorage()
): AchievementId[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<AchievementId>();
    for (const item of parsed) {
      if (typeof item === 'string' && VALID_IDS.has(item as AchievementId)) {
        seen.add(item as AchievementId);
      }
    }
    return Array.from(seen);
  } catch {
    return [];
  }
}

export interface EvaluateAchievementsInput {
  solved: boolean;
  score: number;
  playerCount: number;
  isUnanimous: boolean;
  gateAttempts: number;
  totalGates: number;
  pureDocumentMode: boolean;
}

export function evaluateAndUnlockAchievements(
  input: EvaluateAchievementsInput,
  storage: StorageLike | null = getDefaultStorage()
): {
  allUnlocked: AchievementId[];
  newlyUnlocked: AchievementDefinition[];
} {
  const existing = new Set<AchievementId>(loadUnlockedAchievements(storage));
  const newlyUnlocked: AchievementDefinition[] = [];

  const grant = (id: AchievementId) => {
    if (existing.has(id)) return;
    existing.add(id);
    const def = ACHIEVEMENT_DEFINITIONS.find((d) => d.id === id);
    if (def) newlyUnlocked.push(def);
  };

  if (input.solved) {
    grant('first_case_solved');
    if (input.playerCount === 1) {
      grant('solo_detective');
    }
    if (input.playerCount > 1 && input.isUnanimous) {
      grant('unanimous_table');
    }
    if (input.totalGates > 0 && input.gateAttempts <= input.totalGates) {
      grant('flawless_gates');
    }
    if (input.pureDocumentMode) {
      grant('pure_document_master');
    }
  }

  if (input.score >= 90) {
    grant('sherlock_rank');
  }

  const allUnlocked = Array.from(existing);
  if (storage && newlyUnlocked.length > 0) {
    try {
      storage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(allUnlocked));
    } catch {
      // ignore storage errors
    }
  }

  return { allUnlocked, newlyUnlocked };
}

export function loadPureDocumentMode(
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(PURE_DOCUMENT_MODE_KEY) === '1';
  } catch {
    return false;
  }
}

export function savePureDocumentMode(
  enabled: boolean,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(PURE_DOCUMENT_MODE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}
