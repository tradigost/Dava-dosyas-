import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PUZZLE_STORAGE_PREFIX,
  checkPuzzleAnswer,
  getSolvedPuzzlesStorageKey,
  isPuzzleSolved,
  loadSolvedPuzzles,
  markPuzzleSolved,
  normalizePuzzleAnswer,
} from './puzzleUtils';
import { KUZGUN_CASE } from '../data/kuzgunCase';
import { ODA_404_CASE } from '../data/oda404Case';
import { RoleType } from '../types';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    store,
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
  };
}

test('normalizePuzzleAnswer handles Turkish diacritics, spaces, and punctuation deterministically', () => {
  assert.equal(normalizePuzzleAnswer('21:45'), '2145');
  assert.equal(normalizePuzzleAnswer('Hayalet Yazar!'), 'HAYALETYAZAR');
  assert.equal(normalizePuzzleAnswer('kuzgun'), 'KUZGUN');
  assert.equal(normalizePuzzleAnswer('o-z-a-n'), 'OZAN');
  assert.equal(normalizePuzzleAnswer('duman '), 'DUMAN');
  assert.equal(normalizePuzzleAnswer('çğıİiIöşü'), 'CGIIIIOSU');
});

test('checkPuzzleAnswer matches valid variants and rejects empty or wrong answers', () => {
  assert.equal(checkPuzzleAnswer('21:45', ['2145', '21:45']), true);
  assert.equal(checkPuzzleAnswer('2145', ['21:45']), true);
  assert.equal(checkPuzzleAnswer('hayalet', ['HAYALET', 'HAYALET YAZAR']), true);
  assert.equal(checkPuzzleAnswer('hayalet-yazar', ['HAYALET', 'HAYALET YAZAR']), true);
  assert.equal(checkPuzzleAnswer('   ', ['HAYALET']), false);
  assert.equal(checkPuzzleAnswer('!!!', ['5137']), false);
  assert.equal(checkPuzzleAnswer('5138', ['5137']), false);
  assert.equal(checkPuzzleAnswer('5137', []), false);
});

test('puzzle persistence isolates cases, deduplicates IDs, and survives corrupt/throwing storage', () => {
  const storage = createMemoryStorage();
  assert.equal(getSolvedPuzzlesStorageKey('kuzgun'), `${PUZZLE_STORAGE_PREFIX}kuzgun`);

  assert.deepEqual(loadSolvedPuzzles('kuzgun', storage), []);
  markPuzzleSolved('kuzgun', 'kuzgun-p1', storage);
  markPuzzleSolved('kuzgun', 'kuzgun-p1', storage);
  markPuzzleSolved('kuzgun', 'kuzgun-p2', storage);
  markPuzzleSolved('oda404', 'oda404-p1', storage);

  const kuzgunSolved = loadSolvedPuzzles('kuzgun', storage);
  assert.deepEqual(kuzgunSolved, ['kuzgun-p1', 'kuzgun-p2']);
  assert.equal(isPuzzleSolved(kuzgunSolved, 'kuzgun-p1'), true);
  assert.equal(isPuzzleSolved(kuzgunSolved, 'oda404-p1'), false);
  assert.deepEqual(loadSolvedPuzzles('oda404', storage), ['oda404-p1']);

  storage.setItem(getSolvedPuzzlesStorageKey('corrupt'), '{not-json');
  assert.deepEqual(loadSolvedPuzzles('corrupt', storage), []);
  assert.deepEqual(loadSolvedPuzzles('kuzgun', null), []);

  const throwingStorage = {
    getItem() {
      throw new Error('blocked');
    },
    setItem() {
      throw new Error('blocked');
    },
  };
  assert.deepEqual(loadSolvedPuzzles('kuzgun', throwingStorage), []);
  assert.deepEqual(markPuzzleSolved('kuzgun', 'kuzgun-p1', throwingStorage), ['kuzgun-p1']);
});

const ALL_ROLES: RoleType[] = [
  'forensics',
  'cryptology',
  'profiler',
  'field',
  'ballistics',
  'archive',
];

const EXPECTED_CASE_ANSWERS = [
  {
    scenario: KUZGUN_CASE,
    expectedAnswers: ['5137', 'HAYALET', '21:45'],
  },
  {
    scenario: ODA_404_CASE,
    expectedAnswers: ['4783', 'OZAN', 'DUMAN'],
  },
];

for (const { scenario, expectedAnswers } of EXPECTED_CASE_ANSWERS) {
  test(`${scenario.id} has complete structure, solvable puzzles, valid gates, and balanced roles`, () => {
    assert.equal(scenario.totalEnvelopes, 3);
    assert.equal(scenario.evidence.length, 9);
    assert.equal(scenario.suspects.length, 4);

    // Every envelope has 3 evidence items
    for (const envNum of [1, 2, 3]) {
      const envItems = scenario.evidence.filter((ev) => ev.envelope === envNum);
      assert.equal(envItems.length, 3, `${scenario.id} envelope ${envNum} should have 3 evidence items`);
    }

    // Puzzles
    const puzzles = scenario.evidence.map((ev) => ev.puzzle).filter((p) => Boolean(p));
    assert.equal(puzzles.length, expectedAnswers.length);
    puzzles.forEach((puzzle, idx) => {
      assert.ok(puzzle);
      assert.equal(
        checkPuzzleAnswer(expectedAnswers[idx], puzzle.acceptedAnswers),
        true,
        `${scenario.id} puzzle ${puzzle.id} should accept "${expectedAnswers[idx]}"`
      );
      assert.ok(puzzle.hints.length >= 2, `${puzzle.id} should have at least 2 hints`);
      assert.ok(puzzle.unlockTitle.trim().length > 0, `${puzzle.id} needs unlockTitle`);
      assert.ok(puzzle.unlockBody.trim().length > 0, `${puzzle.id} needs unlockBody`);
    });

    // Solution integrity
    assert.ok(
      scenario.suspects.some((s) => s.id === scenario.solution.culpritId),
      `${scenario.id} culpritId must match an existing suspect`
    );
    assert.ok(
      scenario.evidence.some((ev) => ev.title === scenario.solution.keyEvidenceTitle),
      `${scenario.id} keyEvidenceTitle must match an existing evidence title`
    );

    // Gates
    const gateKeys = Object.keys(scenario.gates).map(Number).sort();
    assert.deepEqual(gateKeys, [1, 2, 3]);
    for (const k of gateKeys) {
      const gate = scenario.gates[k];
      assert.ok(gate.options.length >= 3, `${scenario.id} gate ${k} needs >= 3 options`);
      assert.equal(
        gate.options.filter((o) => o.isCorrect).length,
        1,
        `${scenario.id} gate ${k} must have exactly 1 correct option`
      );
    }

    // All 6 roles have access to at least one evidence item
    for (const role of ALL_ROLES) {
      assert.ok(
        scenario.evidence.some((ev) => ev.roleAccess.includes(role)),
        `${scenario.id} should give role "${role}" access to at least one evidence item`
      );
    }
  });
}
