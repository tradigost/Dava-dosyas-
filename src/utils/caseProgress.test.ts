import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CASE_PROGRESS_STORAGE_KEY,
  StorageLike,
  buildShareableVerdictText,
  loadCompletedCases,
  recordCompletedCase,
} from './caseProgress';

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

test('records a new completed case under suc_dosyasi_completed_v1 and reloads it', () => {
  const storage = createMemoryStorage();

  const updated = recordCompletedCase(
    {
      scenarioId: 'bogazda-kayip-koleksiyon',
      score: 85,
      solved: true,
      rankTitle: 'Kıdemli Cinayet Masası Dedektifi',
      completedAt: 1700000000000,
    },
    storage
  );

  assert.equal(storage.store.has(CASE_PROGRESS_STORAGE_KEY), true);
  assert.deepEqual(updated['bogazda-kayip-koleksiyon'], {
    bestScore: 85,
    solved: true,
    rankTitle: 'Kıdemli Cinayet Masası Dedektifi',
    completedAt: 1700000000000,
    attempts: 1,
  });

  const reloaded = loadCompletedCases(storage);
  assert.deepEqual(reloaded, updated);
});

test('keeps highest bestScore, latches solved status, and increments attempts across replays', () => {
  const storage = createMemoryStorage();

  // Attempt 1: unsolved with 60
  recordCompletedCase(
    {
      scenarioId: 'vaka-1',
      score: 60,
      solved: false,
      rankTitle: 'Adli Vaka Araştırmacısı',
      completedAt: 1000,
    },
    storage
  );

  // Attempt 2: solved with 95 (bestScore improves, solved becomes true)
  const afterSecond = recordCompletedCase(
    {
      scenarioId: 'vaka-1',
      score: 95,
      solved: true,
      rankTitle: 'Efsanevi Başmüfettiş (Sherlock Derecesi)',
      completedAt: 2000,
    },
    storage
  );
  assert.deepEqual(afterSecond['vaka-1'], {
    bestScore: 95,
    solved: true,
    rankTitle: 'Efsanevi Başmüfettiş (Sherlock Derecesi)',
    completedAt: 2000,
    attempts: 2,
  });

  // Attempt 3: lower score 40 and unsolved -> keeps bestScore 95 and solved true, increments attempts
  const afterThird = recordCompletedCase(
    {
      scenarioId: 'vaka-1',
      score: 40,
      solved: false,
      rankTitle: 'Stajyer Dedektif',
      completedAt: 3000,
    },
    storage
  );
  assert.deepEqual(afterThird['vaka-1'], {
    bestScore: 95,
    solved: true,
    rankTitle: 'Efsanevi Başmüfettiş (Sherlock Derecesi)',
    completedAt: 3000,
    attempts: 3,
  });
});

test('clamps scores and isolates multiple scenarios', () => {
  const storage = createMemoryStorage();

  recordCompletedCase(
    {
      scenarioId: 'vaka-a',
      score: 125,
      solved: true,
      rankTitle: 'Başmüfettiş',
      completedAt: 100,
    },
    storage
  );
  recordCompletedCase(
    {
      scenarioId: 'vaka-b',
      score: -10,
      solved: false,
      rankTitle: 'Stajyer',
      completedAt: 200,
    },
    storage
  );

  const loaded = loadCompletedCases(storage);
  assert.equal(loaded['vaka-a'].bestScore, 100);
  assert.equal(loaded['vaka-b'].bestScore, 0);
  assert.equal(loaded['vaka-b'].solved, false);
});

test('handles missing, corrupt JSON, and throwing/null storage gracefully', () => {
  const badJsonStorage = createMemoryStorage({
    [CASE_PROGRESS_STORAGE_KEY]: '{invalid-json',
  });
  assert.deepEqual(loadCompletedCases(badJsonStorage), {});

  const arrayStorage = createMemoryStorage({
    [CASE_PROGRESS_STORAGE_KEY]: '["not-an-object"]',
  });
  assert.deepEqual(loadCompletedCases(arrayStorage), {});

  const partialCorruptStorage = createMemoryStorage({
    [CASE_PROGRESS_STORAGE_KEY]: JSON.stringify({
      'valid-case': {
        bestScore: 78,
        solved: true,
        rankTitle: 'Kıdemli Dedektif',
        completedAt: 500,
        attempts: 2,
      },
      'corrupt-fields': {
        bestScore: 'bad',
        solved: 'yes',
        rankTitle: 123,
        completedAt: -5,
        attempts: 0,
      },
      'not-an-object': 'oops',
    }),
  });
  const sanitized = loadCompletedCases(partialCorruptStorage);
  assert.deepEqual(sanitized['valid-case'], {
    bestScore: 78,
    solved: true,
    rankTitle: 'Kıdemli Dedektif',
    completedAt: 500,
    attempts: 2,
  });
  assert.deepEqual(sanitized['corrupt-fields'], {
    bestScore: 0,
    solved: false,
    rankTitle: '',
    completedAt: 0,
    attempts: 1,
  });
  assert.equal(sanitized['not-an-object'], undefined);

  // Null storage fallback
  assert.deepEqual(loadCompletedCases(null), {});
  const inMemory = recordCompletedCase(
    {
      scenarioId: 'vaka-null',
      score: 70,
      solved: false,
      rankTitle: 'Araştırmacı',
      completedAt: 99,
    },
    null
  );
  assert.equal(inMemory['vaka-null'].bestScore, 70);

  // Throwing storage fallback
  const throwingStorage: StorageLike = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };
  assert.deepEqual(loadCompletedCases(throwingStorage), {});
  const fallbackResult = recordCompletedCase(
    {
      scenarioId: 'vaka-throw',
      score: 90,
      solved: true,
      rankTitle: 'Başmüfettiş',
      completedAt: 123,
    },
    throwingStorage
  );
  assert.equal(fallbackResult['vaka-throw'].bestScore, 90);
  assert.equal(fallbackResult['vaka-throw'].solved, true);
});

test('buildShareableVerdictText produces crisp spoiler-free Turkish share text for win and loss', () => {
  const winText = buildShareableVerdictText({
    scenarioTitle: 'Boğazda Kayıp Koleksiyon',
    won: true,
    score: 95,
    rankTitle: 'Efsanevi Başmüfettiş',
    majorityPercentage: 100,
    shareUrl: 'https://sucdosyasi.app',
  });

  assert.match(winText, /Vaka Çözüldü/);
  assert.match(winText, /Boğazda Kayıp Koleksiyon/);
  assert.match(winText, /%100 çoğunluk/);
  assert.match(winText, /95\/100/);
  assert.match(winText, /Efsanevi Başmüfettiş/);
  assert.match(winText, /https:\/\/sucdosyasi\.app/);

  const lossText = buildShareableVerdictText({
    scenarioTitle: 'Karanlık Gece',
    won: false,
    score: 45,
    rankTitle: 'Stajyer Dedektif',
    majorityPercentage: 67,
  });

  assert.match(lossText, /Dosya Kapatıldı/);
  assert.match(lossText, /Fail kaçtı \(%67 çoğunluk\)/);
  assert.match(lossText, /45\/100/);
  assert.doesNotMatch(lossText, /undefined/);
});
