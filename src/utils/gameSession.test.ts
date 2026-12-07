import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVE_SESSION_STORAGE_KEY,
  ActiveGameSession,
  SESSION_MAX_AGE_MS,
  SessionStorageLike,
  clearActiveSession,
  loadActiveSession,
  saveActiveSession,
} from './gameSession';

function createMemoryStorage(
  initial: Record<string, string> = {}
): SessionStorageLike & { store: Map<string, string> } {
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

function makeSampleSession(overrides: Partial<ActiveGameSession> = {}): ActiveGameSession {
  return {
    scenarioId: 'bogazda-kayip-koleksiyon',
    gameView: 'ENVELOPE_ACTIVE',
    currentEnvelope: 2,
    viewingEnvelope: 1,
    playerCount: 3,
    playerNames: ['Dr. Selim', 'Hakan', 'Aslı', 'Murat', 'Zeynep', 'Can'],
    activePlayerId: 'p-2',
    localInspectorId: 'p-2',
    localEnvelopeCompleted: false,
    submissions: {
      'p-1': {
        playerId: 'p-1',
        playerName: 'Dr. Selim',
        role: 'forensics',
        suspectId: 'suspect-1',
        motiveId: 'motive-1',
        evidenceId: 'ev-1',
        statementNotes: 'Çelişkili saat',
        submittedAt: '2026-12-01T12:00:00.000Z',
      },
    },
    gateAttempts: 1,
    updatedAt: 1_700_000_000_000,
    ...overrides,
  };
}

test('saveActiveSession and loadActiveSession round-trip under expected storage key', () => {
  const storage = createMemoryStorage();
  const sample = makeSampleSession();

  const saved = saveActiveSession(sample, storage, sample.updatedAt);
  assert.equal(saved, true);
  assert.equal(storage.store.has(ACTIVE_SESSION_STORAGE_KEY), true);

  const loaded = loadActiveSession(storage, sample.updatedAt + 60_000);
  assert.deepEqual(loaded, sample);
});

test('loadActiveSession returns null when session is older than 7 days and clears it', () => {
  const storage = createMemoryStorage();
  const baseTime = 1_700_000_000_000;
  const sample = makeSampleSession({ updatedAt: baseTime });

  saveActiveSession(sample, storage, baseTime);

  // Exactly 7 days is still valid
  assert.notEqual(loadActiveSession(storage, baseTime + SESSION_MAX_AGE_MS), null);

  // 1ms past 7 days is expired
  const expired = loadActiveSession(storage, baseTime + SESSION_MAX_AGE_MS + 1);
  assert.equal(expired, null);
  assert.equal(storage.store.has(ACTIVE_SESSION_STORAGE_KEY), false);
});

test('clearActiveSession removes saved session', () => {
  const storage = createMemoryStorage();
  const sample = makeSampleSession();

  saveActiveSession(sample, storage, sample.updatedAt);
  assert.notEqual(loadActiveSession(storage, sample.updatedAt), null);

  clearActiveSession(storage);
  assert.equal(loadActiveSession(storage, sample.updatedAt), null);
  assert.equal(storage.store.has(ACTIVE_SESSION_STORAGE_KEY), false);
});

test('handles corrupt JSON, invalid fields, null storage, and throwing storage gracefully', () => {
  const baseTime = 1_700_000_000_000;

  // Missing key
  assert.equal(loadActiveSession(createMemoryStorage(), baseTime), null);

  // Corrupt JSON
  assert.equal(
    loadActiveSession(
      createMemoryStorage({ [ACTIVE_SESSION_STORAGE_KEY]: '{not-valid-json' }),
      baseTime
    ),
    null
  );

  // Array JSON
  assert.equal(
    loadActiveSession(
      createMemoryStorage({ [ACTIVE_SESSION_STORAGE_KEY]: '["unexpected"]' }),
      baseTime
    ),
    null
  );

  // Non-resumable gameView
  assert.equal(
    loadActiveSession(
      createMemoryStorage({
        [ACTIVE_SESSION_STORAGE_KEY]: JSON.stringify({
          ...makeSampleSession({ updatedAt: baseTime }),
          gameView: 'FINAL_VERDICT',
        }),
      }),
      baseTime
    ),
    null
  );

  // Invalid playerCount / envelope
  assert.equal(
    loadActiveSession(
      createMemoryStorage({
        [ACTIVE_SESSION_STORAGE_KEY]: JSON.stringify({
          ...makeSampleSession({ updatedAt: baseTime }),
          currentEnvelope: 0,
        }),
      }),
      baseTime
    ),
    null
  );

  // Null storage
  assert.equal(loadActiveSession(null, baseTime), null);
  assert.equal(saveActiveSession(makeSampleSession({ updatedAt: baseTime }), null, baseTime), false);
  assert.doesNotThrow(() => clearActiveSession(null));

  // Throwing storage (QuotaExceededError / SecurityError)
  const throwingStorage: SessionStorageLike = {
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

  assert.equal(loadActiveSession(throwingStorage, baseTime), null);
  assert.equal(
    saveActiveSession(makeSampleSession({ updatedAt: baseTime }), throwingStorage, baseTime),
    false
  );
  assert.doesNotThrow(() => clearActiveSession(throwingStorage));
});
