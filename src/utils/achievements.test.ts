import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENTS_STORAGE_KEY,
  PURE_DOCUMENT_MODE_KEY,
  evaluateAndUnlockAchievements,
  loadPureDocumentMode,
  loadUnlockedAchievements,
  savePureDocumentMode,
} from './achievements';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

test('unlocks solo, flawless, sherlock, pure-doc, and first-case achievements idempotently', () => {
  const storage = createMemoryStorage();
  const first = evaluateAndUnlockAchievements(
    {
      solved: true,
      score: 95,
      playerCount: 1,
      isUnanimous: true,
      gateAttempts: 3,
      totalGates: 3,
      pureDocumentMode: true,
    },
    storage
  );

  assert.equal(first.newlyUnlocked.length, 5);
  assert.ok(first.allUnlocked.includes('first_case_solved'));
  assert.ok(first.allUnlocked.includes('sherlock_rank'));
  assert.ok(first.allUnlocked.includes('solo_detective'));
  assert.ok(first.allUnlocked.includes('flawless_gates'));
  assert.ok(first.allUnlocked.includes('pure_document_master'));

  // Re-running with same state must not re-report already unlocked achievements
  const second = evaluateAndUnlockAchievements(
    {
      solved: true,
      score: 95,
      playerCount: 1,
      isUnanimous: true,
      gateAttempts: 3,
      totalGates: 3,
      pureDocumentMode: true,
    },
    storage
  );
  assert.equal(second.newlyUnlocked.length, 0);
  assert.equal(second.allUnlocked.length, 5);
});

test('unlocks unanimous_table only in multiplayer solved unanimous games', () => {
  const storage = createMemoryStorage();
  const res = evaluateAndUnlockAchievements(
    {
      solved: true,
      score: 70,
      playerCount: 3,
      isUnanimous: true,
      gateAttempts: 5,
      totalGates: 3,
      pureDocumentMode: false,
    },
    storage
  );

  assert.ok(res.allUnlocked.includes('unanimous_table'));
  assert.ok(!res.allUnlocked.includes('solo_detective'));
  assert.ok(!res.allUnlocked.includes('flawless_gates'));
  assert.ok(!res.allUnlocked.includes('pure_document_master'));
});

test('handles corrupt storage and persists pure document mode cleanly', () => {
  const storage = createMemoryStorage();
  storage.setItem(ACHIEVEMENTS_STORAGE_KEY, '{not-json');
  assert.deepEqual(loadUnlockedAchievements(storage), []);

  assert.equal(loadPureDocumentMode(storage), false);
  savePureDocumentMode(true, storage);
  assert.equal(storage.getItem(PURE_DOCUMENT_MODE_KEY), '1');
  assert.equal(loadPureDocumentMode(storage), true);
  savePureDocumentMode(false, storage);
  assert.equal(loadPureDocumentMode(storage), false);
});
