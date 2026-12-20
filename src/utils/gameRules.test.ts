import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canStartScenario,
  checkGateAnswer,
  evaluateVotesConsensus,
  evaluateTableVerdict,
  selectKeyEvidenceDistractors,
  calculateDetectiveScore,
  ScenarioMeta
} from './gameRules';

test('canStartScenario enforces minimum player count constraint', () => {
  const strictMeta: ScenarioMeta = {
    id: 'strict-case',
    title: '3 Kişilik Vaka',
    minPlayers: 3,
    maxPlayers: 6
  };

  const check2 = canStartScenario(2, strictMeta);
  assert.equal(check2.allowed, false);
  assert.match(check2.reason || '', /en az 3 dedektif/);

  const check3 = canStartScenario(3, strictMeta);
  assert.equal(check3.allowed, true);

  const twoPlayerCase: ScenarioMeta = {
    id: 'son-kadeh',
    title: 'Son Kadeh: Müzayede Cinayeti',
    minPlayers: 2,
    maxPlayers: 6
  };
  const checkTwoPlayerCase = canStartScenario(2, twoPlayerCase);
  assert.equal(checkTwoPlayerCase.allowed, true);
});

test('checkGateAnswer verifies correct options', () => {
  assert.equal(checkGateAnswer(1, 2, 2), true);
  assert.equal(checkGateAnswer(1, 1, 2), false);
});

test('evaluateVotesConsensus detects unanimous vs dispute states', () => {
  const unanimousVotes = [
    { playerId: 'p1', suspectId: 'dr-kerem', motive: 'zimmet', keyEvidence: 'kapsul' },
    { playerId: 'p2', suspectId: 'dr-kerem', motive: 'zimmet', keyEvidence: 'kapsul' },
    { playerId: 'p3', suspectId: 'dr-kerem', motive: 'zimmet', keyEvidence: 'kapsul' },
  ];
  const uRes = evaluateVotesConsensus(unanimousVotes);
  assert.equal(uRes.isUnanimous, true);
  assert.equal(uRes.majoritySuspectId, 'dr-kerem');

  const splitVotes = [
    { playerId: 'p1', suspectId: 'dr-kerem', motive: 'zimmet', keyEvidence: 'kapsul' },
    { playerId: 'p2', suspectId: 'cemil-vural', motive: 'borc', keyEvidence: 'viski' },
    { playerId: 'p3', suspectId: 'dr-kerem', motive: 'zimmet', keyEvidence: 'kapsul' },
  ];
  const sRes = evaluateVotesConsensus(splitVotes);
  assert.equal(sRes.isUnanimous, false);
  assert.equal(sRes.majoritySuspectId, 'dr-kerem');
  assert.equal(sRes.voteCounts['dr-kerem'], 2);
  assert.equal(sRes.voteCounts['cemil-vural'], 1);
});

test('calculateDetectiveScore computes high tier for accurate deduction', () => {
  const perfect = calculateDetectiveScore({
    correctSuspectSelected: true,
    correctMotiveSelected: true,
    correctEvidenceSelected: true,
    quizCorrectCount: 3,
    quizTotalCount: 3,
    gateAttempts: 3
  });
  assert.equal(perfect.totalScore, 100);
  assert.equal(perfect.rankTitle, 'Efsanevi Başmüfettiş (Sherlock Derecesi)');

  const moderate = calculateDetectiveScore({
    correctSuspectSelected: true,
    correctMotiveSelected: false,
    correctEvidenceSelected: true,
    quizCorrectCount: 1,
    quizTotalCount: 3,
    gateAttempts: 4
  });
  // quiz: 13, suspect: 30, motive: 0, evidence: 15 -> total: 58
  assert.equal(moderate.totalScore, 58);
  assert.equal(moderate.rankTitle, 'Adli Vaka Araştırmacısı');
});

test('evaluateVotesConsensus and evaluateTableVerdict detect ties accurately', () => {
  const tiedVotes = [
    { playerId: 'p1', suspectId: 'dr-kerem', motive: 'zimmet', keyEvidence: 'kapsul' },
    { playerId: 'p2', suspectId: 'cemil-vural', motive: 'borc', keyEvidence: 'viski' },
  ];

  const consensus = evaluateVotesConsensus(tiedVotes);
  assert.equal(consensus.isUnanimous, false);
  assert.equal(consensus.isTie, true);
  assert.equal(consensus.majoritySuspectId, '');
  assert.equal(consensus.tiedSuspectIds.length, 2);
  assert.ok(consensus.tiedSuspectIds.includes('dr-kerem'));
  assert.ok(consensus.tiedSuspectIds.includes('cemil-vural'));

  const verdict = evaluateTableVerdict(tiedVotes, 'dr-kerem');
  assert.equal(verdict.isTie, true);
  assert.equal(verdict.isWon, false);
  assert.equal(verdict.isUnanimous, false);
  assert.equal(verdict.majoritySuspectId, '');
  assert.equal(verdict.tiedSuspectIds.length, 2);
});

test('selectKeyEvidenceDistractors spans multiple envelopes including later ones', () => {
  const evidence = [
    { id: 'e1', envelope: 1, title: 'İlk Zarf Delili A' },
    { id: 'e2', envelope: 1, title: 'İlk Zarf Delili B' },
    { id: 'e3', envelope: 1, title: 'İlk Zarf Delili C' },
    { id: 'e4', envelope: 2, title: 'İkinci Zarf Delili' },
    { id: 'e5', envelope: 3, title: 'Üçüncü Zarf Delili' },
    { id: 'e6', envelope: 3, title: 'Çözüm Delili' },
  ];

  const distractors = selectKeyEvidenceDistractors(evidence, 'Çözüm Delili', 4);
  assert.equal(distractors.length, 4);
  assert.ok(distractors.every((d) => d.title !== 'Çözüm Delili'));
  const envelopes = new Set(distractors.map((d) => d.envelope));
  assert.ok(envelopes.has(3));
  assert.ok(envelopes.has(2));
  assert.ok(envelopes.has(1));
});
