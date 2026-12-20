/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Player, Suspect, AccusationSubmission, CaseScenario } from '../types';
import { soundManager } from '../utils/audioEffects';
import { evaluateVotesConsensus, evaluateTableVerdict, calculateDetectiveScore, selectKeyEvidenceDistractors } from '../utils/gameRules';
import {
  NOTES_UPDATED_EVENT,
  ScenarioNotes,
  SuspectNoteStatus,
  getNoteEntry,
  loadScenarioNotes,
} from '../utils/suspectNotes';
import { 
  Gavel, 
  CheckCircle, 
  ShieldCheck, 
  UserCheck, 
  Flame, 
  Users2,
  FileCheck,
  AlertTriangle
} from 'lucide-react';

const NOTE_STATUS_META: Record<
  Exclude<SuspectNoteStatus, 'neutral'>,
  { label: string; pillClass: string }
> = {
  suspect: {
    label: 'Şüpheli',
    pillClass: 'bg-[#f5ebd6] text-[#6b3e11] border border-[#b7791f]/50',
  },
  contradiction: {
    label: 'Çelişki',
    pillClass: 'bg-[#8b1e1e] text-[#faf6ed] border border-[#701616]',
  },
  cleared: {
    label: 'Temiz',
    pillClass: 'bg-[#f0f7f2] text-[#276749] border border-[#276749]/45',
  },
};

interface AccusationPhaseProps {
  scenario?: CaseScenario;
  players: Player[];
  suspects: Suspect[];
  activePlayerId: string;
  submissions: Record<string, AccusationSubmission>;
  onSubmitVote: (submission: AccusationSubmission) => void;
  onProceedToVerdict: () => void;
}

export const AccusationPhase: React.FC<AccusationPhaseProps> = ({
  scenario,
  players,
  suspects,
  activePlayerId,
  submissions,
  onSubmitVote,
  onProceedToVerdict,
}) => {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(activePlayerId);

  useEffect(() => {
    setSelectedPlayerId(activePlayerId);
  }, [activePlayerId]);

  const effectivePlayer = players.find((p) => p.id === selectedPlayerId) || players[0];
  const currentSub = submissions[effectivePlayer.id];

  const [selectedSuspectId, setSelectedSuspectId] = useState<string>(currentSub?.suspectId || '');
  const [selectedMotive, setSelectedMotive] = useState<string>(currentSub?.motiveId || '');
  const [selectedEvidence, setSelectedEvidence] = useState<string>(currentSub?.evidenceId || '');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>(
    currentSub?.quizAnswers || {}
  );
  const [validationWarning, setValidationWarning] = useState<string | null>(null);
  const [scenarioNotes, setScenarioNotes] = useState<ScenarioNotes>(() =>
    scenario?.id ? loadScenarioNotes(scenario.id) : {}
  );
  const [failedPhotoIds, setFailedPhotoIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!scenario?.id) {
      setScenarioNotes({});
      return;
    }

    const syncNotes = () => {
      setScenarioNotes(loadScenarioNotes(scenario.id));
    };

    syncNotes();

    const handleNotesUpdated = (event: Event) => {
      const detail = (event as CustomEvent<{ scenarioId?: string }>).detail;
      if (!detail?.scenarioId || detail.scenarioId === scenario.id) {
        syncNotes();
      }
    };

    window.addEventListener(NOTES_UPDATED_EVENT, handleNotesUpdated);
    return () => {
      window.removeEventListener(NOTES_UPDATED_EVENT, handleNotesUpdated);
    };
  }, [scenario?.id]);

  // 120s debate timer
  const [debateTimeLeft, setDebateTimeLeft] = useState<number>(120);
  const [isDebateActive, setIsDebateActive] = useState<boolean>(false);

  useEffect(() => {
    if (currentSub) {
      setSelectedSuspectId(currentSub.suspectId);
      setSelectedMotive(currentSub.motiveId);
      setSelectedEvidence(currentSub.evidenceId);
      if (currentSub.quizAnswers) {
        setQuizAnswers(currentSub.quizAnswers);
      }
    } else {
      setSelectedSuspectId('');
      setSelectedMotive('');
      setSelectedEvidence('');
      setQuizAnswers({});
    }
    setValidationWarning(null);
  }, [currentSub, selectedPlayerId]);

  const allPlayersVoted = players.every((p) => !!submissions[p.id]);

  const votesList = Object.values(submissions).map((s) => ({
    playerId: s.playerId,
    suspectId: s.suspectId,
    motive: s.motiveId,
    keyEvidence: s.evidenceId,
  }));

  const consensus = evaluateVotesConsensus(votesList);
  const tableVerdict = scenario ? evaluateTableVerdict(votesList, scenario.solution.culpritId) : null;

  // Activate debate when all voted and there is a split
  useEffect(() => {
    if (allPlayersVoted && !consensus.isUnanimous && !isDebateActive) {
      setIsDebateActive(true);
      soundManager.playErrorSound();
    }
  }, [allPlayersVoted, consensus.isUnanimous, isDebateActive]);

  // Timer countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isDebateActive && debateTimeLeft > 0) {
      timer = setInterval(() => {
        setDebateTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            soundManager.playSuccessSound();
            return 0;
          }
          if (prev % 10 === 0) soundManager.playTick();
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isDebateActive, debateTimeLeft]);

  // Generate motives dynamically from scenario with deterministic non-spoiling order
  const motives = scenario ? [
    {
      id: 'motive-solution',
      label: scenario.solution.motiveTitle,
      suspectTarget: scenario.solution.culpritId,
      isCorrect: true,
    },
    ...scenario.suspects
      .filter((s) => s.id !== scenario.solution.culpritId)
      .map((s) => ({
        id: `motive-${s.id}`,
        label: s.motiveHypothesis || `${s.name} Şüpheli Girişimi`,
        suspectTarget: s.id,
        isCorrect: false,
      }))
  ].sort((a, b) => a.label.localeCompare(b.label, 'tr')) : suspects.map((s, idx) => ({
    id: `motive-${s.id}`,
    label: s.motiveHypothesis,
    suspectTarget: s.id,
    isCorrect: idx === 0,
  }));

  // Generate key evidence options dynamically from scenario with deterministic non-spoiling order
  const keyEvidences = scenario ? [
    {
      id: 'evidence-solution',
      label: scenario.solution.keyEvidenceTitle,
      isCorrect: true,
    },
    ...selectKeyEvidenceDistractors(scenario.evidence, scenario.solution.keyEvidenceTitle, 4)
      .map((ev) => ({
        id: `evidence-${ev.id}`,
        label: ev.title,
        isCorrect: false,
      }))
  ].sort((a, b) => a.label.localeCompare(b.label, 'tr')) : [
    { id: 'ev-1', label: 'Adli Tıp Olay Yeri Raporu', isCorrect: true },
    { id: 'ev-2', label: 'Şüpheli İfadeleri & Çelişkiler', isCorrect: false },
  ];

  // Retrieve gate quiz questions from scenario
  const gateEntries = scenario?.gates ? Object.entries(scenario.gates).map(([envStr, gate]) => ({
    envelopeNum: Number(envStr),
    gate,
  })).sort((a, b) => a.envelopeNum - b.envelopeNum) : [];

  const handleSelectQuizAnswer = (envNum: number, optionId: string) => {
    soundManager.playKeyClick();
    setQuizAnswers((prev) => ({
      ...prev,
      [envNum]: optionId,
    }));
  };

  const handleLockVote = () => {
    const missing: string[] = [];
    if (!selectedSuspectId) missing.push('1. Katil Adayı (Şüpheli)');
    if (!selectedMotive) missing.push('2. Suç Motifi (Cinayet Sebebi)');
    if (!selectedEvidence) missing.push('3. Kilit Kanıt');

    if (missing.length > 0) {
      soundManager.playErrorSound();
      setValidationWarning(`Kararınızı kilitlemek için lütfen aşağıdaki eksik alanları seçin: ${missing.join(', ')}.`);
      return;
    }

    setValidationWarning(null);

    // Calculate individual score
    let correctQuizCount = 0;
    gateEntries.forEach(({ envelopeNum, gate }) => {
      const chosenOptionId = quizAnswers[envelopeNum];
      const correctOption = gate.options.find((opt) => opt.isCorrect);
      if (chosenOptionId && correctOption && chosenOptionId === correctOption.id) {
        correctQuizCount++;
      }
    });

    const isSuspectCorrect = scenario ? selectedSuspectId === scenario.solution.culpritId : true;
    const isMotiveCorrect = selectedMotive === 'motive-solution';
    const isEvidenceCorrect = selectedEvidence === 'evidence-solution';

    const individualTotal = calculateDetectiveScore({
      correctSuspectSelected: isSuspectCorrect,
      correctMotiveSelected: isMotiveCorrect,
      correctEvidenceSelected: isEvidenceCorrect,
      quizCorrectCount: correctQuizCount,
      quizTotalCount: gateEntries.length,
    }).totalScore;

    soundManager.playPinSound();
    soundManager.playSuccessSound();

    onSubmitVote({
      playerId: effectivePlayer.id,
      playerName: effectivePlayer.name,
      role: effectivePlayer.role,
      suspectId: selectedSuspectId,
      motiveId: selectedMotive,
      evidenceId: selectedEvidence,
      individualScore: individualTotal,
      quizAnswers,
      statementNotes: '',
      submittedAt: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-4 sm:p-6 shadow-[0_2px_12px_rgba(31,28,24,0.07)] relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Gavel className="w-6 h-6 text-[#1f1c18] shrink-0" />
              <h2 className="text-xl sm:text-2xl font-typewriter font-bold text-[#1f1c18] break-words">
                Final Soruşturması & Katil Oylaması
              </h2>
            </div>
            <p className="text-xs text-[#4a443c] mt-1 max-w-2xl leading-relaxed">
              Katil oylaması <strong>ortak masa kararıdır</strong>: Çoğunluk gerçek katili bulursa masa oyunu kazanır. 
              Soruşturma sınav soruları ise dedektiflere <strong>bireysel başarı puanı</strong> (100 üzerinden) kazandırır!
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#fffdf8] px-3.5 py-2 rounded-sm border border-[#c8bfae] text-xs">
            <UserCheck className="w-4 h-4 text-[#276749]" />
            <span className="text-[#4a443c] font-mono">
              Kilitlenen Oylar: <strong className="text-[#276749]">{Object.keys(submissions).length} / {players.length}</strong>
            </span>
          </div>
        </div>

        {/* Multi-Player Seat Switcher Bar */}
        {players.length > 1 && (
          <div className="mt-4 pt-3 border-t border-[#c8bfae] flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-typewriter text-[#4a443c] whitespace-nowrap">
              Dedektif Koltuğu:
            </span>
            {players.map((p) => {
              const isSelected = p.id === effectivePlayer.id;
              const hasVoted = Boolean(submissions[p.id]);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    soundManager.playKeyClick();
                    setSelectedPlayerId(p.id);
                  }}
                  className={`px-3 py-1.5 rounded-sm text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap border ${
                    isSelected
                      ? 'bg-[#8b1e1e] text-[#faf6ed] border-[#701616] shadow-md font-bold'
                      : 'bg-[#fffdf8] border-[#d6cdbc] text-[#4a443c] hover:border-[#8b1e1e]'
                  }`}
                >
                  <span>{p.name} ({p.role.toUpperCase()})</span>
                  {hasVoted && (
                    <span className={`text-[10px] font-mono ${isSelected ? 'text-[#faf6ed]/90' : 'text-[#276749]'}`}>✓ Kilitlendi</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Debate Timer Bar if triggered */}
        {isDebateActive && (
          <div className="mt-5 p-4 rounded-sm bg-[#fffdf8] border border-[#8b1e1e] text-[#8b1e1e] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#8b1e1e] border border-[#701616] flex items-center justify-center shrink-0">
                <Flame className="w-6 h-6 text-[#faf6ed]" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#1f1c18]">
                  ⚠️ OYLAR BÖLÜNDÜ! 120 Saniyelik İhtilaf & İkna Süresi
                </h4>
                <p className="text-xs text-[#4a443c] mt-0.5">
                  Masadaki dedektifler farklı şüphelileri suçladı. Kanıtlarınızı masaya yatırıp birbirinizi ikna edin!
                </p>
              </div>
            </div>

            <div className="text-center sm:text-right shrink-0">
              <div className="text-2xl sm:text-3xl font-typewriter font-bold text-[#8b1e1e] tracking-wider">
                {Math.floor(debateTimeLeft / 60)}:{(debateTimeLeft % 60).toString().padStart(2, '0')}
              </div>
              <span className="text-[10px] text-[#7c7265] uppercase tracking-widest font-typewriter">
                KALAN SÜRE
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Active Player Voting Form Card */}
      <div className="bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-4 sm:p-6 shadow-lg space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8bfae] pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#8b1e1e] shrink-0" />
            <h3 className="font-bold text-sm sm:text-base text-[#1f1c18] break-words">
              📱 {effectivePlayer.name} ({effectivePlayer.role.toUpperCase()}) Karar ve Sınav Kağıdı
            </h3>
          </div>
          {currentSub ? (
            <span className="text-xs text-[#276749] flex items-center gap-1 font-bold">
              <CheckCircle className="w-4 h-4 shrink-0" /> OYUNUZ KİLİTLENDİ ({currentSub.individualScore || 0}/100 Puan)
            </span>
          ) : (
            <span className="text-xs text-[#8b1e1e] font-medium">Karar Bekleniyor</span>
          )}
        </div>

        {/* Lock feedback banner if already submitted */}
        {currentSub && (
          <div className="p-3.5 bg-[#276749]/70 border border-[#276749]/60 rounded-sm text-[#faf6ed] text-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <CheckCircle className="w-5 h-5 text-[#faf6ed] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="font-bold">Oyunuz ve Sınavınız Başarıyla Kilitlendi!</p>
                <p className="text-[11px] text-[#faf6ed]/80 mt-0.5 leading-relaxed">
                  Tahmini Bireysel Puanınız: <strong>{currentSub.individualScore || 0} / 100 Puan</strong> &mdash; Dilerseniz seçimlerinizi değiştirip tekrar kilitleyebilirsiniz.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-typewriter bg-[#276749]/80 px-2.5 py-1 rounded text-[#faf6ed] font-bold shrink-0">
              KAYDEDİLDİ ✓
            </span>
          </div>
        )}

        {/* 1. Final Adli Soruşturma Sınavı (Bireysel Puan Kazandıran Test Soruları) */}
        {gateEntries.length > 0 && (
          <div className="p-4 sm:p-5 bg-[#fffdf8] border border-[#8b1e1e]/30 rounded-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8bfae] pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileCheck className="w-5 h-5 text-[#8b1e1e] shrink-0" />
                <h4 className="font-typewriter font-bold text-sm text-[#1f1c18]">
                  Aşama 1: Bireysel Adli Soruşturma Sınavı (40 Puan)
                </h4>
              </div>
              <span className="text-[11px] font-typewriter text-[#4a443c] shrink-0">
                {gateEntries.length} Soru
              </span>
            </div>
            <p className="text-xs text-[#4a443c]">
              Zarflardaki bulguları ne kadar dikkatli incelediniz? Aşağıdaki soruları yanıtlayarak bireysel dedektiflik puanınızı yükseltin:
            </p>

            <div className="space-y-4">
              {gateEntries.map(({ envelopeNum, gate }) => {
                const selectedAnswer = quizAnswers[envelopeNum];
                return (
                  <div key={envelopeNum} className="p-3.5 bg-[#fffdf8] border border-[#d6cdbc] rounded-sm space-y-2.5">
                    <div className="flex items-start gap-2">
                      <span className="text-[10px] font-typewriter font-bold bg-[#fffdf8] border border-[#8b1e1e]/60 text-[#8b1e1e] px-2 py-0.5 rounded uppercase shrink-0 mt-0.5">
                        Zarf {envelopeNum} Sorusu
                      </span>
                      <p className="text-xs font-semibold text-[#1f1c18] leading-snug">
                        {gate.question}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                      {gate.options.map((option, optIdx) => {
                        const isChosen = selectedAnswer === option.id;
                        return (
                          <button
                            key={option.id || optIdx}
                            type="button"
                            onClick={() => handleSelectQuizAnswer(envelopeNum, option.id)}
                            className={`p-3 rounded-sm border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                              isChosen
                                ? 'bg-[#fffdf8] border-[#1f1c18] text-[#1f1c18] font-semibold shadow-sm ring-1 ring-[#1f1c18]'
                                : 'bg-[#fffdf8] border-[#d6cdbc] text-[#4a443c] hover:border-[#8b1e1e]'
                            }`}
                          >
                            <span className={`w-4 h-4 rounded-full border shrink-0 mt-0.5 flex items-center justify-center text-[10px] ${
                              isChosen ? 'border-[#1f1c18] bg-[#1f1c18] text-[#faf6ed] font-bold' : 'border-[#d6cdbc]'
                            }`}>
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="min-w-0 flex-1 whitespace-normal break-words leading-relaxed text-[13px] sm:text-xs text-left">{option.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Katil Suçlaması (Ortak Masa Oylaması Bölümü) */}
        <div className="p-4 sm:p-5 bg-[#fffdf8] border border-[#d6cdbc] rounded-sm space-y-5">
          <div className="flex items-center gap-2 border-b border-[#c8bfae] pb-2">
            <Users2 className="w-5 h-5 text-[#8b1e1e]" />
            <h4 className="font-typewriter font-bold text-sm text-[#1f1c18]">
              Aşama 2: Katil Suçlama & Ortak Masa Oylaması (60 Puan)
            </h4>
          </div>

          {/* Suspect Selection */}
          <div className={`p-3 rounded-sm border transition-colors ${!selectedSuspectId && validationWarning ? 'border-[#8b1e1e]/80 bg-[#fffdf8] border-[#8b1e1e]/20' : 'border-transparent'}`}>
            <label className="text-xs font-typewriter uppercase tracking-wider text-[#8b1e1e]/90 block mb-2 font-bold">
              1. Katil Adayınız Kim? (Masanın Çoğunluk Oyu Belirleyicidir):
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {suspects.map((suspect) => {
                const isSelected = selectedSuspectId === suspect.id;
                const noteEntry = getNoteEntry(scenarioNotes, suspect.id);
                const noteText = noteEntry.text.trim();
                const hasNoteStatus = noteEntry.status !== 'neutral';
                const hasNote = hasNoteStatus || noteText.length > 0;
                const statusMeta = hasNoteStatus
                  ? NOTE_STATUS_META[noteEntry.status as Exclude<SuspectNoteStatus, 'neutral'>]
                  : null;
                const showPhoto = Boolean(suspect.photoUrl) && !failedPhotoIds[suspect.id];

                return (
                  <button
                    key={suspect.id}
                    type="button"
                    onClick={() => {
                      soundManager.playKeyClick();
                      setSelectedSuspectId(suspect.id);
                      setValidationWarning(null);
                    }}
                    className={`w-full p-3.5 rounded-sm border text-left transition-all relative cursor-pointer ${
                      isSelected
                        ? 'bg-[#fffdf8] border-[#1f1c18] text-[#1f1c18] shadow-md ring-2 ring-[#1f1c18]'
                        : 'bg-[#fffdf8] border-[#d6cdbc] text-[#4a443c] hover:border-[#8b1e1e]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {showPhoto ? (
                        <img
                          src={suspect.photoUrl}
                          alt={suspect.name}
                          onError={() =>
                            setFailedPhotoIds((prev) => ({ ...prev, [suspect.id]: true }))
                          }
                          className="w-10 h-10 rounded-sm border border-[#c8bfae] object-cover shrink-0"
                        />
                      ) : (
                        <div
                          className={`w-10 h-10 rounded-sm border flex items-center justify-center font-bold text-xs shrink-0 ${suspect.photoPlaceholder?.silhouetteStyle || 'bg-[#d6cdbc] border-[#c8bfae] text-[#4a443c]'}`}
                        >
                          {suspect.photoPlaceholder?.initials || suspect.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-xs break-words leading-snug">{suspect.name}</p>
                        <p className="text-[11px] text-[#4a443c] break-words leading-snug mt-0.5">{suspect.title}</p>
                        {hasNote && (
                          <div className="mt-1.5 space-y-1">
                            {statusMeta && (
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded-sm text-[9px] font-typewriter font-bold uppercase tracking-wide ${statusMeta.pillClass}`}
                              >
                                {statusMeta.label}
                              </span>
                            )}
                            {noteText.length > 0 && (
                              <p className="text-[10px] font-typewriter text-[#575046] whitespace-normal break-words leading-snug">
                                {noteText}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Motive Selection */}
          <div className={`p-3 rounded-sm border transition-colors ${!selectedMotive && validationWarning ? 'border-[#8b1e1e]/80 bg-[#fffdf8] border-[#8b1e1e]/20' : 'border-transparent'}`}>
            <label className="text-xs font-typewriter uppercase tracking-wider text-[#8b1e1e]/90 block mb-2 font-bold">
              2. Asıl Motif (Cinayet / Hırsızlık Sebebi):
            </label>
            <div className="space-y-2">
              {motives.map((motive) => {
                const isSelected = selectedMotive === motive.id;
                return (
                  <button
                    key={motive.id}
                    type="button"
                    onClick={() => {
                      soundManager.playKeyClick();
                      setSelectedMotive(motive.id);
                      setValidationWarning(null);
                    }}
                    className={`w-full p-3 rounded-sm border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#fffdf8] border-[#1f1c18] text-[#1f1c18] font-semibold shadow-md ring-1 ring-[#1f1c18]'
                        : 'bg-[#fffdf8] border-[#d6cdbc] text-[#4a443c] hover:border-[#8b1e1e]'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full border shrink-0 mt-0.5 flex items-center justify-center ${
                        isSelected ? 'border-[#1f1c18] bg-[#1f1c18]' : 'border-[#d6cdbc]'
                      }`}
                    >
                      {isSelected && <div className="w-1.5 h-1.5 bg-[#fffdf8] rounded-full" />}
                    </div>
                    <span className="min-w-0 flex-1 whitespace-normal break-words leading-relaxed text-[13px] sm:text-xs">{motive.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Key Evidence Selection */}
          <div className={`p-3 rounded-sm border transition-colors ${!selectedEvidence && validationWarning ? 'border-[#8b1e1e]/80 bg-[#fffdf8] border-[#8b1e1e]/20' : 'border-transparent'}`}>
            <label className="text-xs font-typewriter uppercase tracking-wider text-[#8b1e1e]/90 block mb-2 font-bold">
              3. Katili Ele Veren Kilit Kanıt:
            </label>
            <div className="space-y-2">
              {keyEvidences.map((evi) => {
                const isSelected = selectedEvidence === evi.id;
                return (
                  <button
                    key={evi.id}
                    type="button"
                    onClick={() => {
                      soundManager.playKeyClick();
                      setSelectedEvidence(evi.id);
                      setValidationWarning(null);
                    }}
                    className={`w-full p-3 rounded-sm border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#fffdf8] border-[#1f1c18] text-[#1f1c18] font-semibold shadow-md ring-1 ring-[#1f1c18]'
                        : 'bg-[#fffdf8] border-[#d6cdbc] text-[#4a443c] hover:border-[#8b1e1e]'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full border shrink-0 mt-0.5 flex items-center justify-center ${
                        isSelected ? 'border-[#1f1c18] bg-[#1f1c18]' : 'border-[#d6cdbc]'
                      }`}
                    >
                      {isSelected && <div className="w-1.5 h-1.5 bg-[#fffdf8] rounded-full" />}
                    </div>
                    <span className="min-w-0 flex-1 whitespace-normal break-words leading-relaxed text-[13px] sm:text-xs">{evi.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Decision Summary Checklist */}
        <div className="p-3.5 bg-[#fffdf8] border border-[#d6cdbc] rounded-sm space-y-2 text-xs font-sans">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <span className="text-[#4a443c]">1. Zarf Soruşturma Sınavı:</span>
            <span className={`text-right break-words ${Object.keys(quizAnswers).length >= gateEntries.length ? 'text-[#276749] font-bold font-typewriter' : 'text-[#8b1e1e] font-typewriter'}`}>
              {Object.keys(quizAnswers).length} / {gateEntries.length} Soru Yanıtlandı
            </span>
          </div>
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <span className="text-[#4a443c]">2. Katil Adayı (Şüpheli):</span>
            <span className={`text-right break-words ${selectedSuspectId ? 'text-[#276749] font-bold' : 'text-[#8b1e1e] font-semibold'}`}>
              {selectedSuspectId ? `${suspects.find((s) => s.id === selectedSuspectId)?.name} ✓` : '⚠️ Seçilmedi'}
            </span>
          </div>
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <span className="text-[#4a443c]">3. Suç Motifi:</span>
            <span className={`text-right break-words ${selectedMotive ? 'text-[#276749] font-bold' : 'text-[#8b1e1e] font-semibold'}`}>
              {selectedMotive ? 'Seçildi ✓' : '⚠️ Seçilmedi'}
            </span>
          </div>
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <span className="text-[#4a443c]">4. Kilit Kanıt:</span>
            <span className={`text-right break-words ${selectedEvidence ? 'text-[#276749] font-bold' : 'text-[#8b1e1e] font-semibold'}`}>
              {selectedEvidence ? 'Seçildi ✓' : '⚠️ Seçilmedi'}
            </span>
          </div>
        </div>

        {/* Validation Warning Alert if any field is missing on click */}
        {validationWarning && (
          <div className="p-3 bg-[#fffdf8] border border-[#8b1e1e] rounded-sm text-[#8b1e1e] text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#8b1e1e] shrink-0" />
            <span>{validationWarning}</span>
          </div>
        )}

        {/* Lock In Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#c8bfae]">
          <p className="text-xs text-[#4a443c]">
            {currentSub
              ? 'Kararınız ve sınav yanıtlarınız kilitlendi. Dilerseniz yukarıdaki seçimleri güncelleyip butona tekrar basabilirsiniz.'
              : 'Seçimlerinizi yaptıktan sonra butona basarak oyunuzu ve sınavınızı sisteme kilitleyin.'}
          </p>

          <button
            type="button"
            onClick={handleLockVote}
            className="w-full sm:w-auto px-6 py-3 rounded-sm text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-lg bg-[#8b1e1e] hover:bg-[#701616] text-[#faf6ed] cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{currentSub ? '✓ Kararımı ve Sınavımı Güncelle' : '🔒 Kararımı ve Sınavımı Kesinleştir'}</span>
          </button>
        </div>
      </div>

      {/* Players Vote Status Table & Majority Calculation */}
      <div className="bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h4 className="text-xs font-typewriter uppercase tracking-wider text-[#4a443c]">
            Masa Oy Dağılımı ve Dedektif Durumu:
          </h4>
          {tableVerdict && tableVerdict.totalVotes > 0 && (
            <span className="text-xs font-typewriter text-[#8b1e1e] bg-[#fffdf8] border border-[#8b1e1e]/30 px-2.5 py-0.5 rounded-sm break-words max-w-full">
              {tableVerdict.isTie
                ? `Eşitlik! Çoğunluk sağlanamadı (${tableVerdict.majorityCount}/${tableVerdict.totalVotes} Oy)`
                : `Lider Tercih: ${suspects.find((s) => s.id === tableVerdict.majoritySuspectId)?.name || 'Eşitlik'} (${tableVerdict.majorityCount}/${tableVerdict.totalVotes} Oy)`}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {players.map((p) => {
            const sub = submissions[p.id];
            const chosenSuspect = sub ? suspects.find((s) => s.id === sub.suspectId) : null;
            return (
              <div
                key={p.id}
                className="p-3 bg-[#fffdf8] border border-[#d6cdbc]/80 rounded-sm flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1f1c18] break-words">{p.name}</p>
                  <p className="text-[11px] text-[#4a443c] break-words">{p.role}</p>
                </div>
                <div className="min-w-0 shrink-0 max-w-[55%]">
                  {sub ? (
                    <div className="text-right">
                      <span className="text-[11px] font-bold bg-[#f0f7f2] text-[#1e4e38] border border-[#276749]/50 px-2 py-0.5 rounded block break-words">
                        {chosenSuspect?.name || 'Kilitlendi'}
                      </span>
                      {sub.individualScore !== undefined && (
                        <span className="text-[10px] text-[#4a443c] font-typewriter mt-0.5 block">
                          {sub.individualScore}/100 Puan
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-[11px] text-[#4a443c] italic">Düşünüyor...</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Proceed to Verdict Button */}
        {allPlayersVoted && (
          <div className={`mt-5 p-4 bg-[#fffdf8] border rounded-sm flex flex-col sm:flex-row items-center justify-between gap-3 ${tableVerdict?.isTie ? 'border-[#8b1e1e]/60' : 'border-[#276749]/50'}`}>
            <div>
              <p className={`text-xs font-bold ${tableVerdict?.isTie ? 'text-[#8b1e1e]' : 'text-[#276749]'}`}>
                {consensus.isUnanimous
                  ? '🎯 Tüm dedektifler oy birliğiyle ortak karar verdi!'
                  : tableVerdict?.isTie
                  ? '⚖️ Eşitlik! Çoğunluk sağlanamadı.'
                  : '⚖️ Tüm oylar toplandı! Masa çoğunluk kararı hazır.'}
              </p>
              <p className="text-[11px] text-[#4a443c] mt-0.5">
                {tableVerdict?.isTie
                  ? 'Oylardan biri değişmezse eşitlik nedeniyle masa davayı kaybeder. Yine de kararı açabilirsiniz.'
                  : 'Resmi çözümü, masa kazanma/kaybetme sonucunu ve bireysel dedektif karnelerini görüntüleyin.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onProceedToVerdict}
              className="w-full sm:w-auto justify-center px-6 py-2.5 bg-[#276749] hover:bg-[#276749]/80 text-[#faf6ed] font-bold rounded-sm text-xs transition-all shadow-lg flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Gavel className="w-4 h-4 shrink-0" />
              <span>Çözüm & Dedektif Karnesini Aç</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
