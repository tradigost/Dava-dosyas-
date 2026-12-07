import test from 'node:test';
import assert from 'node:assert/strict';
import {
  READ_EVIDENCE_STORAGE_PREFIX,
  StorageLike,
  getReadEvidenceStorageKey,
  loadEvidenceMarks,
  markEvidenceRead,
  toggleEvidencePin,
} from './readEvidence';

function createMemoryStorage(
  initial: Record<string, string> = {}
): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    store,
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
  };
}

test('getReadEvidenceStorageKey uses suc_dosyasi_read_v1_ prefix', () => {
  assert.equal(
    getReadEvidenceStorageKey('ev-01'),
    `${READ_EVIDENCE_STORAGE_PREFIX}ev-01`
  );
  assert.equal(getReadEvidenceStorageKey('case-alpha'), 'suc_dosyasi_read_v1_case-alpha');
});

test('marks evidence as read, deduplicates IDs, and reloads from storage', () => {
  const storage = createMemoryStorage();

  let marks = markEvidenceRead('case-1', 'ev-1', storage);
  assert.deepEqual(marks, { readIds: ['ev-1'], pinnedIds: [] });

  marks = markEvidenceRead('case-1', 'ev-2', storage);
  marks = markEvidenceRead('case-1', 'ev-1', storage);
  assert.deepEqual(marks, { readIds: ['ev-1', 'ev-2'], pinnedIds: [] });

  const reloaded = loadEvidenceMarks('case-1', storage);
  assert.deepEqual(reloaded, { readIds: ['ev-1', 'ev-2'], pinnedIds: [] });

  const rawStored = storage.store.get('suc_dosyasi_read_v1_case-1');
  assert.ok(rawStored);
  assert.deepEqual(JSON.parse(rawStored), { readIds: ['ev-1', 'ev-2'], pinnedIds: [] });
});

test('toggles pinned evidence IDs on and off without losing read IDs', () => {
  const storage = createMemoryStorage();

  markEvidenceRead('case-1', 'ev-1', storage);
  markEvidenceRead('case-1', 'ev-2', storage);

  let marks = toggleEvidencePin('case-1', 'ev-2', storage);
  assert.deepEqual(marks, { readIds: ['ev-1', 'ev-2'], pinnedIds: ['ev-2'] });

  marks = toggleEvidencePin('case-1', 'ev-1', storage);
  assert.deepEqual(marks, { readIds: ['ev-1', 'ev-2'], pinnedIds: ['ev-2', 'ev-1'] });

  // Unpin ev-2
  marks = toggleEvidencePin('case-1', 'ev-2', storage);
  assert.deepEqual(marks, { readIds: ['ev-1', 'ev-2'], pinnedIds: ['ev-1'] });

  // Unpin ev-1 -> pinnedIds empty, readIds preserved
  marks = toggleEvidencePin('case-1', 'ev-1', storage);
  assert.deepEqual(marks, { readIds: ['ev-1', 'ev-2'], pinnedIds: [] });
  assert.deepEqual(loadEvidenceMarks('case-1', storage), {
    readIds: ['ev-1', 'ev-2'],
    pinnedIds: [],
  });
});

test('removes storage entry when both readIds and pinnedIds become empty', () => {
  const storage = createMemoryStorage();

  toggleEvidencePin('case-1', 'ev-1', storage);
  assert.equal(storage.store.has('suc_dosyasi_read_v1_case-1'), true);

  const afterUnpin = toggleEvidencePin('case-1', 'ev-1', storage);
  assert.deepEqual(afterUnpin, { readIds: [], pinnedIds: [] });
  assert.equal(storage.store.has('suc_dosyasi_read_v1_case-1'), false);
});

test('isolates read and pinned marks per caseKey', () => {
  const storage = createMemoryStorage();

  markEvidenceRead('case-a', 'ev-1', storage);
  toggleEvidencePin('case-a', 'ev-1', storage);

  markEvidenceRead('case-b', 'ev-2', storage);
  toggleEvidencePin('case-b', 'ev-3', storage);

  assert.deepEqual(loadEvidenceMarks('case-a', storage), {
    readIds: ['ev-1'],
    pinnedIds: ['ev-1'],
  });
  assert.deepEqual(loadEvidenceMarks('case-b', storage), {
    readIds: ['ev-2'],
    pinnedIds: ['ev-3'],
  });
  assert.deepEqual(loadEvidenceMarks('case-c', storage), {
    readIds: [],
    pinnedIds: [],
  });
});

test('handles corrupt JSON, partial payloads, missing storage, and throwing storage gracefully', () => {
  const corruptStorage = createMemoryStorage({
    [getReadEvidenceStorageKey('bad-json')]: '{corrupt-json',
    [getReadEvidenceStorageKey('array-json')]: '["ev-1"]',
    [getReadEvidenceStorageKey('partial-corrupt')]: JSON.stringify({
      readIds: ['ev-1', 42, '', null, 'ev-1', 'ev-2'],
      pinnedIds: 'not-an-array',
    }),
  });

  assert.deepEqual(loadEvidenceMarks('bad-json', corruptStorage), {
    readIds: [],
    pinnedIds: [],
  });
  assert.deepEqual(loadEvidenceMarks('array-json', corruptStorage), {
    readIds: [],
    pinnedIds: [],
  });
  assert.deepEqual(loadEvidenceMarks('partial-corrupt', corruptStorage), {
    readIds: ['ev-1', 'ev-2'],
    pinnedIds: [],
  });

  // Null storage (e.g. SSR or blocked localStorage)
  assert.deepEqual(loadEvidenceMarks('case-1', null), { readIds: [], pinnedIds: [] });
  assert.deepEqual(markEvidenceRead('case-1', 'ev-1', null), { readIds: ['ev-1'], pinnedIds: [] });
  assert.deepEqual(toggleEvidencePin('case-1', 'ev-1', null), { readIds: [], pinnedIds: ['ev-1'] });

  // Throwing storage (SecurityError / QuotaExceededError)
  const throwingStorage: StorageLike = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
    removeItem() {
      throw new Error('SecurityError');
    },
  };

  assert.deepEqual(loadEvidenceMarks('case-1', throwingStorage), { readIds: [], pinnedIds: [] });
  assert.deepEqual(markEvidenceRead('case-1', 'ev-1', throwingStorage), {
    readIds: ['ev-1'],
    pinnedIds: [],
  });
  assert.deepEqual(toggleEvidencePin('case-1', 'ev-2', throwingStorage), {
    readIds: [],
    pinnedIds: ['ev-2'],
  });
});
