import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GENERAL_NOTE_KEY,
  NOTES_STORAGE_PREFIX,
  StorageLike,
  clearScenarioNotes,
  countActiveNotes,
  getNoteEntry,
  getNotesStorageKey,
  loadScenarioNotes,
  saveScenarioNote,
} from './suspectNotes';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike & { store: Map<string, string> } {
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

test('getNotesStorageKey uses suc_dosyasi_notes_v1_ prefix', () => {
  assert.equal(getNotesStorageKey('bogazda-kayip-koleksiyon'), `${NOTES_STORAGE_PREFIX}bogazda-kayip-koleksiyon`);
  assert.equal(getNotesStorageKey('vaka-1'), 'suc_dosyasi_notes_v1_vaka-1');
});

test('persists suspect notes and general note to localStorage and reloads them', () => {
  const storage = createMemoryStorage();

  saveScenarioNote('vaka-1', 'dr-kerem', { text: '20:45 kapsul verdi', status: 'suspect' }, storage, 1000);
  saveScenarioNote('vaka-1', GENERAL_NOTE_KEY, { text: 'Kapsul 3 saat gecikmeli' }, storage, 2000);

  const loaded = loadScenarioNotes('vaka-1', storage);
  assert.deepEqual(loaded['dr-kerem'], {
    text: '20:45 kapsul verdi',
    status: 'suspect',
    updatedAt: 1000,
  });
  assert.deepEqual(loaded[GENERAL_NOTE_KEY], {
    text: 'Kapsul 3 saat gecikmeli',
    status: 'neutral',
    updatedAt: 2000,
  });

  const missingEntry = getNoteEntry(loaded, 'selin-soylu');
  assert.deepEqual(missingEntry, { text: '', status: 'neutral', updatedAt: 0 });
});

test('isolates notes per scenarioId', () => {
  const storage = createMemoryStorage();

  saveScenarioNote('vaka-a', 'sup-1', { text: 'Vaka A suphelisi', status: 'contradiction' }, storage, 100);
  saveScenarioNote('vaka-b', 'sup-1', { text: 'Vaka B suphelisi', status: 'cleared' }, storage, 200);

  const notesA = loadScenarioNotes('vaka-a', storage);
  const notesB = loadScenarioNotes('vaka-b', storage);

  assert.equal(notesA['sup-1'].text, 'Vaka A suphelisi');
  assert.equal(notesA['sup-1'].status, 'contradiction');
  assert.equal(notesB['sup-1'].text, 'Vaka B suphelisi');
  assert.equal(notesB['sup-1'].status, 'cleared');

  clearScenarioNotes('vaka-a', storage);
  assert.deepEqual(loadScenarioNotes('vaka-a', storage), {});
  assert.equal(loadScenarioNotes('vaka-b', storage)['sup-1'].text, 'Vaka B suphelisi');
});

test('status changes preserve text and remove empty neutral entries', () => {
  const storage = createMemoryStorage();

  saveScenarioNote('vaka-1', 'sup-1', { text: 'Alibisi zayif' }, storage, 10);
  let notes = saveScenarioNote('vaka-1', 'sup-1', { status: 'contradiction' }, storage, 20);
  assert.equal(notes['sup-1'].text, 'Alibisi zayif');
  assert.equal(notes['sup-1'].status, 'contradiction');
  assert.equal(notes['sup-1'].updatedAt, 20);

  notes = saveScenarioNote('vaka-1', 'sup-1', { status: 'cleared' }, storage, 30);
  assert.equal(notes['sup-1'].status, 'cleared');

  // Clearing both text and resetting status to neutral removes the entry cleanly
  saveScenarioNote('vaka-1', 'sup-1', { text: '' }, storage, 40);
  notes = saveScenarioNote('vaka-1', 'sup-1', { status: 'neutral' }, storage, 50);
  assert.equal(notes['sup-1'], undefined);
  assert.equal(storage.store.has(getNotesStorageKey('vaka-1')), false);
});

test('countActiveNotes counts text notes, status flags, and general note while ignoring blank neutral entries', () => {
  const storage = createMemoryStorage();

  saveScenarioNote('vaka-1', 'sup-1', { text: '   ' }, storage, 10); // whitespace-only neutral -> inactive
  saveScenarioNote('vaka-1', 'sup-2', { status: 'suspect' }, storage, 20); // status only -> active
  saveScenarioNote('vaka-1', 'sup-3', { text: 'Saat 23:00 kamera kaydi', status: 'contradiction' }, storage, 30); // active
  saveScenarioNote('vaka-1', GENERAL_NOTE_KEY, { text: 'Anahtar salonda bulundu' }, storage, 40); // active

  const loaded = loadScenarioNotes('vaka-1', storage);
  assert.equal(countActiveNotes(loaded), 3);
  assert.equal(countActiveNotes(loaded, ['sup-1', 'sup-2', GENERAL_NOTE_KEY]), 2);
});

test('handles corrupt JSON and unavailable/throwing storage gracefully', () => {
  const corruptStorage = createMemoryStorage({
    [getNotesStorageKey('bad-json')]: '{not-valid-json',
    [getNotesStorageKey('array-json')]: '["unexpected"]',
    [getNotesStorageKey('partial-corrupt')]: JSON.stringify({
      'sup-1': { text: 'Gecerli not', status: 'invalid-status', updatedAt: 'bad-ts' },
      'sup-2': 'not-an-object',
      'sup-3': { text: 123, status: 'cleared', updatedAt: 500 },
    }),
  });

  assert.deepEqual(loadScenarioNotes('bad-json', corruptStorage), {});
  assert.deepEqual(loadScenarioNotes('array-json', corruptStorage), {});

  const sanitized = loadScenarioNotes('partial-corrupt', corruptStorage);
  assert.deepEqual(sanitized['sup-1'], { text: 'Gecerli not', status: 'neutral', updatedAt: 0 });
  assert.equal(sanitized['sup-2'], undefined);
  assert.deepEqual(sanitized['sup-3'], { text: '', status: 'cleared', updatedAt: 500 });

  // Null storage (e.g. SSR or blocked localStorage)
  assert.deepEqual(loadScenarioNotes('vaka-1', null), {});
  const inMemoryFallback = saveScenarioNote('vaka-1', 'sup-1', { text: 'Not', status: 'suspect' }, null, 99);
  assert.equal(inMemoryFallback['sup-1'].text, 'Not');

  // Throwing storage (QuotaExceededError / SecurityError)
  const throwingStorage: StorageLike = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };
  assert.deepEqual(loadScenarioNotes('vaka-1', throwingStorage), {});
  const res = saveScenarioNote('vaka-1', 'sup-1', { text: 'Fallback', status: 'cleared' }, throwingStorage, 123);
  assert.equal(res['sup-1'].text, 'Fallback');
  assert.equal(res['sup-1'].status, 'cleared');
});
