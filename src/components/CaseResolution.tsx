/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { CaseScenario, Player, AccusationSubmission, getScenarioTotalEnvelopes } from '../types';
import { calculateDetectiveScore, evaluateTableVerdict } from '../utils/gameRules';
import { buildShareableVerdictText, recordCompletedCase } from '../utils/caseProgress';
import {
  ACHIEVEMENT_DEFINITIONS,
  AchievementDefinition,
  evaluateAndUnlockAchievements,
  loadPureDocumentMode,
} from '../utils/achievements';
import { soundManager } from '../utils/audioEffects';
import { 
  DetectiveProfile, 
  submitCaseRating,
  recordDetectiveMatchResult,
} from '../services/firebase';
import { 
  Award, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  ShieldCheck, 
  FileText, 
  AlertOctagon,
  Star,
  Send,
  Trophy,
  Check,
  X,
  Share2
} from 'lucide-react';

function computePlayerScore(
  sub: AccusationSubmission | undefined,
  scenario: CaseScenario,
  gateAttempts: number
) {
  const isSuspectCorrect = sub?.suspectId === scenario.solution.culpritId;
  const isMotiveCorrect = sub?.motiveId === 'motive-solution';
  const isEvidenceCorrect = sub?.evidenceId === 'evidence-solution';
  const gateEntries = scenario.gates ? Object.entries(scenario.gates) : [];
  let quizCorrectCount = 0;

  if (sub?.quizAnswers && gateEntries.length > 0) {
    gateEntries.forEach(([envNumStr, gate]) => {
      const selectedOptionId = sub.quizAnswers?.[Number(envNumStr)];
      if (gate.options.some((opt) => opt.id === selectedOptionId && opt.isCorrect)) {
        quizCorrectCount++;
      }
    });
  }

  const scoreData = calculateDetectiveScore({
    correctSuspectSelected: isSuspectCorrect,
    correctMotiveSelected: isMotiveCorrect,
    correctEvidenceSelected: isEvidenceCorrect,
    quizCorrectCount,
    quizTotalCount: gateEntries.length,
    gateAttempts,
  });

  return {
    isSuspectCorrect,
    isMotiveCorrect,
    isEvidenceCorrect,
    scoreData,
    displayScore: sub?.individualScore !== undefined ? sub.individualScore : scoreData.totalScore,
  };
}

interface CaseResolutionProps {
  scenario: CaseScenario;
  players: Player[];
  submissions: Record<string, AccusationSubmission>;
  gateAttempts: number;
  onRestartGame: () => void;
  onBackToLobby: () => void;
  currentUser?: DetectiveProfile | null;
  onOpenAuthModal?: () => void;
}

export const CaseResolution: React.FC<CaseResolutionProps> = ({
  scenario,
  players,
  submissions,
  gateAttempts,
  onRestartGame,
  onBackToLobby,
  currentUser,
}) => {
  const { solution } = scenario;
  const solutionEnvelopeNumber = getScenarioTotalEnvelopes(scenario) + 1;
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [hoverStars, setHoverStars] = useState<number | null>(null);
  const [commentText, setCommentText] = useState<string>('');
  const [isSubmittingRating, setIsSubmittingRating] = useState<boolean>(false);
  const [hasRated, setHasRated] = useState<boolean>(false);
  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const [newlyUnlockedAchievements, setNewlyUnlockedAchievements] = useState<AchievementDefinition[]>([]);
  const [totalUnlockedAchievements, setTotalUnlockedAchievements] = useState<number>(0);
  const shareResetTimerRef = useRef<number | null>(null);

  // Evaluate collective table verdict
  const votesList = Object.values(submissions).map((s) => ({
    suspectId: s.suspectId,
  }));
  const tableVerdict = evaluateTableVerdict(votesList, solution.culpritId);
  const majoritySuspect = scenario.suspects.find((s) => s.id === tableVerdict.majoritySuspectId);
  const hasRecordedRankRef = useRef<string | null>(null);
  const hasRecordedLocalProgressRef = useRef<string | null>(null);

  const primarySubmission =
    (currentUser
      ? submissions[currentUser.uid] ||
        Object.values(submissions).find((s) => s.playerName === currentUser.displayName)
      : undefined) ||
    submissions[players[0]?.id || ''] ||
    Object.values(submissions)[0];

  const primaryEvaluation = computePlayerScore(primarySubmission, scenario, gateAttempts);

  useEffect(() => {
    return () => {
      if (shareResetTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(shareResetTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (hasRecordedLocalProgressRef.current === scenario.id) return;
    hasRecordedLocalProgressRef.current = scenario.id;

    recordCompletedCase({
      scenarioId: scenario.id,
      score: primaryEvaluation.displayScore,
      solved: tableVerdict.isWon || primaryEvaluation.isSuspectCorrect,
      rankTitle: primaryEvaluation.scoreData.rankTitle,
    });

    const totalGates = scenario.gates ? Object.keys(scenario.gates).length : 0;
    const achievementResult = evaluateAndUnlockAchievements({
      solved: tableVerdict.isWon || primaryEvaluation.isSuspectCorrect,
      score: primaryEvaluation.displayScore,
      playerCount: players.length,
      isUnanimous: tableVerdict.isUnanimous,
      gateAttempts,
      totalGates,
      pureDocumentMode: loadPureDocumentMode(),
    });
    setNewlyUnlockedAchievements(achievementResult.newlyUnlocked);
    setTotalUnlockedAchievements(achievementResult.allUnlocked.length);
  }, [
    scenario.id,
    scenario.gates,
    players.length,
    gateAttempts,
    primaryEvaluation.displayScore,
    primaryEvaluation.isSuspectCorrect,
    primaryEvaluation.scoreData.rankTitle,
    tableVerdict.isWon,
    tableVerdict.isUnanimous,
  ]);

  useEffect(() => {
    if (!currentUser || currentUser.isGuest) return;
    if (hasRecordedRankRef.current === scenario.id) return;
    hasRecordedRankRef.current = scenario.id;

    recordDetectiveMatchResult(currentUser, {
      caseId: scenario.id,
      score: primaryEvaluation.scoreData.totalScore,
      rankTitle: primaryEvaluation.scoreData.rankTitle,
      solved: tableVerdict.isWon || primaryEvaluation.isSuspectCorrect,
    });
  }, [
    currentUser,
    scenario.id,
    primaryEvaluation.isSuspectCorrect,
    primaryEvaluation.scoreData.totalScore,
    primaryEvaluation.scoreData.rankTitle,
    tableVerdict.isWon,
  ]);

  const handleShareVerdict = async () => {
    soundManager.playKeyClick();
    const shareUrl =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : undefined;
    const shareText = buildShareableVerdictText({
      scenarioTitle: scenario.title,
      won: tableVerdict.isWon,
      score: primaryEvaluation.displayScore,
      rankTitle: primaryEvaluation.scoreData.rankTitle,
      majorityPercentage: tableVerdict.percentage,
      shareUrl,
    });

    const isMobileDevice =
      typeof navigator !== 'undefined' &&
      (/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent || '') ||
        (typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(pointer: coarse)').matches));

    if (isMobileDevice && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: scenario.title,
          text: shareText,
          ...(shareUrl ? { url: shareUrl } : {}),
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
      }
    }

    let copied = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareText);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = shareText;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      soundManager.playSuccessSound();
      setShareCopied(true);
      if (shareResetTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(shareResetTimerRef.current);
      }
      if (typeof window !== 'undefined') {
        shareResetTimerRef.current = window.setTimeout(() => {
          setShareCopied(false);
        }, 2500);
      }
    }
  };

  const renderShareButton = (fullWidthOnMobile: boolean) => (
    <button
      type="button"
      onClick={handleShareVerdict}
      className={`${fullWidthOnMobile ? 'w-full sm:w-auto justify-center px-6 py-2.5' : 'px-3.5 py-1.5'} rounded-sm border text-xs font-typewriter font-bold transition-colors inline-flex items-center gap-2 cursor-pointer ${
        shareCopied
          ? 'bg-[#276749] border-[#1e4e38] text-[#faf6ed]'
          : 'bg-[#fffdf8] border-[#1f1c18] text-[#1f1c18] hover:bg-[#ebe5d8]'
      }`}
    >
      {shareCopied ? (
        <>
          <Check className="w-4 h-4 shrink-0" />
          <span>Sonuç panoya kopyalandı ✓</span>
        </>
      ) : (
        <>
          <Share2 className="w-4 h-4 shrink-0" />
          <span>Sonucu Paylaş</span>
        </>
      )}
    </button>
  );

  const handleRateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingRating(true);
    soundManager.playKeyClick();
    try {
      const activeUser: DetectiveProfile = currentUser || {
        uid: `guest_${Date.now()}`,
        displayName: players[0]?.name || 'Dedektif',
        isGuest: true,
      };
      await submitCaseRating({
        scenarioId: scenario.id,
        rating: selectedStars,
        comment: commentText,
        user: activeUser,
      });
      soundManager.playSuccessSound();
      setHasRated(true);
    } catch (err) {
      console.warn('Error submitting rating:', err);
      setHasRated(true);
    } finally {
      setIsSubmittingRating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* 1. MASA OYUNU SONUCU: ÇOĞUNLUK OYU İLE KAZANMA / KAYBETME BANNERI */}
      {tableVerdict.isWon ? (
        <div className="bg-[#f0f7f2] border-2 border-[#276749] rounded-sm p-5 sm:p-8 shadow-[0_2px_12px_rgba(31,28,24,0.07)] relative overflow-hidden">
          <div className="inline-block mb-3 sm:mb-0 sm:absolute sm:top-6 sm:right-6 border-2 border-[#276749] text-[#276749] font-typewriter font-black text-xs sm:text-sm px-3 py-1 rotate-3 uppercase tracking-widest pointer-events-none opacity-85 max-w-full">
            MASA KAZANDI · VAKA ÇÖZÜLDÜ
          </div>

          <div className="flex items-center gap-2 text-[#276749] text-xs font-typewriter uppercase tracking-wider mb-2 sm:pr-64">
            <Trophy className="w-5 h-5 text-[#276749] shrink-0" />
            <span>ORTAK MASA KARARI: BAŞARILI SORUŞTURMA</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-typewriter font-black text-[#1f1c18] break-words">
            Tebrikler Dedektifler! Masa Oyunu Kazandı!
          </h2>

          <p className="text-sm text-[#4a443c] mt-2 max-w-2xl leading-relaxed">
            Masanın çoğunluğu (<strong>{tableVerdict.majorityCount} / {tableVerdict.totalVotes} oy</strong>, %{tableVerdict.percentage}) 
            doğru şüpheliyi (<strong>{solution.culpritName}</strong>) suçlayarak gerçeği ortaya çıkardı. Sahte ipuçları ve yanıltıcı husumetler sizi yanıltamadı!
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs font-typewriter">
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-3 py-1.5 bg-[#fffdf8] border border-[#276749]/40 rounded-sm text-[#276749] flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>Gerçek Katil: <strong>{solution.culpritName}</strong></span>
              </div>
              <div className="px-3 py-1.5 bg-[#fffdf8] border border-[#c8bfae] rounded-sm text-[#4a443c]">
                Çoğunluk Oy Oranı: %{tableVerdict.percentage}
              </div>
            </div>
            {renderShareButton(false)}
          </div>
        </div>
      ) : (
        <div className="bg-[#fdf2f2] border-2 border-[#8b1e1e] rounded-sm p-5 sm:p-8 shadow-[0_2px_12px_rgba(31,28,24,0.07)] relative overflow-hidden">
          <div className="inline-block mb-3 sm:mb-0 sm:absolute sm:top-6 sm:right-6 border-2 border-[#8b1e1e] text-[#8b1e1e] font-typewriter font-black text-xs sm:text-sm px-3 py-1 -rotate-3 uppercase tracking-widest pointer-events-none opacity-85 max-w-full">
            {tableVerdict.isTie ? 'EŞİTLİK · ÇOĞUNLUK YOK' : 'MASA KAYBETTİ · KATİL KAÇTI'}
          </div>

          <div className="flex items-center gap-2 text-[#8b1e1e] text-xs font-typewriter uppercase tracking-wider mb-2 sm:pr-64">
            <AlertOctagon className="w-5 h-5 text-[#8b1e1e] shrink-0" />
            <span>{tableVerdict.isTie ? 'ORTAK MASA KARARI: EŞİTLİK' : 'ORTAK MASA KARARI: YANILGI'}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-typewriter font-black text-[#1f1c18] break-words">
            {tableVerdict.isTie
              ? 'Oylar Eşit Bölündü — Çoğunluk Sağlanamadı'
              : 'Vaka Çözülemedi! Masa Çoğunluğu Yanıldı.'}
          </h2>

          <p className="text-sm text-[#4a443c] mt-2 max-w-2xl leading-relaxed">
            {tableVerdict.isTie ? (
              <>
                Masa bir çoğunluk kararında birleşemediği için ({tableVerdict.majorityCount} / {tableVerdict.totalVotes} oy eşitliği)
                resmi suçlama düşürüldü. Gerçek suçlu <strong>{solution.culpritName}</strong> delillerin arasından sıyrılarak cezasız kaldı.
              </>
            ) : (
              <>
                Masanın çoğunluğu {majoritySuspect ? `"${majoritySuspect.name}"` : 'farklı bir şüpheli'} üzerinde yoğunlaştı ({tableVerdict.majorityCount} / {tableVerdict.totalVotes} oy).{' '}
                Ancak bu şüpheler aradaki kişisel husumetlerin ve yanıltıcı ipuçlarının birer tuzağıydı! Gerçek suçlu <strong>{solution.culpritName}</strong> delillerin arasından sıyrılarak cezasız kaldı.
              </>
            )}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs font-typewriter">
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-3 py-1.5 bg-[#fffdf8] border border-[#8b1e1e]/40 rounded-sm text-[#8b1e1e] flex items-center gap-2">
                <X className="w-4 h-4 shrink-0" />
                <span>
                  {tableVerdict.isTie ? (
                    <>Masanın Durumu: <strong>Eşitlik ({tableVerdict.majorityCount}/{tableVerdict.totalVotes} Oy)</strong></>
                  ) : (
                    <>Masanın Tercihi: <strong>{majoritySuspect?.name || 'Belirsiz'}</strong></>
                  )}
                </span>
              </div>
              <div className="px-3 py-1.5 bg-[#fffdf8] border border-[#276749]/40 rounded-sm text-[#276749] flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>Asıl Katil: <strong>{solution.culpritName}</strong></span>
              </div>
            </div>
            {renderShareButton(false)}
          </div>
        </div>
      )}

      {/* 2. RESMİ ÇÖZÜM DOSYASI */}
      <div className="bg-[#fffdf8] border border-[#d6cdbc] rounded-sm shadow-[0_2px_12px_rgba(31,28,24,0.07)] p-5 sm:p-7 space-y-4">
        <div className="flex items-center gap-2 text-[#1f1c18] text-xs font-typewriter uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>ZARF {solutionEnvelopeNumber}: ADLİ MAHKEME DOSYASI VE ÇÖZÜM REKONSTRÜKSİYONU</span>
        </div>

        <h3 className="text-xl sm:text-2xl font-typewriter font-bold text-[#1f1c18]">
          Suçun Anatomisi: <span className="text-[#276749]">{solution.culpritName}</span>
        </h3>

        <p className="text-xs sm:text-sm text-[#4a443c] leading-relaxed bg-[#faf6ed] border border-[#c8bfae] p-4 rounded-sm">
          {solution.verdictSummary}
        </p>

        {/* Motive & Key Evidence */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="p-3.5 bg-[#faf6ed] border border-[#c8bfae] rounded-sm">
            <span className="text-[11px] font-typewriter text-[#575046] uppercase tracking-wider block">
              Asıl Suç Sebebi (Gerçek Motif):
            </span>
            <p className="text-xs font-bold text-[#276749] mt-1">
              {solution.motiveTitle}
            </p>
          </div>

          <div className="p-3.5 bg-[#faf6ed] border border-[#c8bfae] rounded-sm">
            <span className="text-[11px] font-typewriter text-[#575046] uppercase tracking-wider block">
              Katili Ele Veren Kilit Kanıt:
            </span>
            <p className="text-xs font-bold text-[#276749] mt-1">
              {solution.keyEvidenceTitle}
            </p>
          </div>
        </div>
      </div>

      {/* 3. DEDEKTİF PERFORMANS KARNELERİ (BİREYSEL BAŞARI PUANLARI) */}
      <div className="bg-[#fffdf8] border border-[#c8bfae] rounded-sm p-4 sm:p-6 shadow-[0_2px_12px_rgba(31,28,24,0.07)]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#c8bfae]">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-5 h-5 text-[#1f1c18] shrink-0" />
            <h3 className="font-typewriter text-lg sm:text-xl font-bold text-[#1f1c18] break-words">
              Bireysel Dedektif Karneleri & Sınav Puanları
            </h3>
          </div>
          <span className="text-[11px] sm:text-xs text-[#575046] font-typewriter break-words leading-relaxed min-w-0">
            TEST SORULARI (40P) + ŞÜPHELİ (30P) + MOTİF (15P) + KANIT (15P)
            {gateAttempts > 0 ? ` · MÜHÜR DENEMESİ: ${gateAttempts}` : ''}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {players.map((player) => {
            const sub = submissions[player.id];
            const {
              isSuspectCorrect,
              isMotiveCorrect,
              isEvidenceCorrect,
              scoreData,
              displayScore,
            } = computePlayerScore(sub, scenario, gateAttempts);

            return (
              <div
                key={player.id}
                className="bg-[#faf6ed] border border-[#c8bfae] rounded-sm p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#c8bfae]">
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-[#1f1c18] break-words">{player.name}</h4>
                      <p className="text-[11px] text-[#575046] break-words">{player.role.toUpperCase()}</p>
                    </div>
                    <span className="text-2xl shrink-0">{scoreData.badge}</span>
                  </div>

                  {/* Score Number */}
                  <div className="my-3 text-center p-2.5 bg-[#faf6ed] rounded-sm border border-[#c8bfae]">
                    <span className="text-2xl font-black text-[#276749] font-typewriter">
                      {displayScore}
                    </span>
                    <span className="text-xs text-[#575046] font-typewriter"> / 100 PUAN</span>
                    <p className="text-[11px] font-semibold text-[#4a443c] mt-1">
                      {scoreData.rankTitle}
                    </p>
                  </div>

                  {/* Breakdown checklist */}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[#575046]">Soruşturma Testi:</span>
                      <span className="text-[#276749] font-typewriter font-bold">
                        {scoreData.quizScore} / 40 Puan
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[#575046]">Katil Tespiti:</span>
                      {isSuspectCorrect ? (
                        <span className="text-[#276749] flex items-center gap-1 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Doğru (+30)
                        </span>
                      ) : (
                        <span className="text-[#8b1e1e] flex items-center gap-1 font-medium">
                          <XCircle className="w-3.5 h-3.5 shrink-0" /> Hatalı (0)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[#575046]">Motif Analizi:</span>
                      {isMotiveCorrect ? (
                        <span className="text-[#276749] flex items-center gap-1 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Doğru (+15)
                        </span>
                      ) : (
                        <span className="text-[#8b1e1e] flex items-center gap-1 font-medium">
                          <XCircle className="w-3.5 h-3.5 shrink-0" /> Hatalı (0)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[#575046]">Kilit Kanıt:</span>
                      {isEvidenceCorrect ? (
                        <span className="text-[#276749] flex items-center gap-1 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> Doğru (+15)
                        </span>
                      ) : (
                        <span className="text-[#8b1e1e] flex items-center gap-1 font-medium">
                          <XCircle className="w-3.5 h-3.5 shrink-0" /> Hatalı (0)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3b. DEDEKTİF ROZETLERİ & BAŞARIMLAR */}
      {(newlyUnlockedAchievements.length > 0 || totalUnlockedAchievements > 0) && (
        <div className="bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-4 sm:p-5 shadow-[0_2px_12px_rgba(31,28,24,0.06)] space-y-3 font-typewriter">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-dashed border-[#d6cdbc]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1f1c18]">
              Dedektif Rozetleri
            </span>
            <span className="text-[11px] font-bold text-[#8b1e1e]">
              {totalUnlockedAchievements} / {ACHIEVEMENT_DEFINITIONS.length} Açıldı
            </span>
          </div>
          {newlyUnlockedAchievements.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {newlyUnlockedAchievements.map((ach) => (
                <div
                  key={ach.id}
                  className="p-3 bg-[#f0f7f2] border border-[#276749]/45 rounded-sm flex items-start gap-2.5"
                >
                  <span className="text-lg shrink-0" aria-hidden="true">{ach.badge}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1e4e38]">
                      Yeni Rozet: {ach.title}
                    </p>
                    <p className="text-[11px] text-[#4a443c] leading-snug mt-0.5">
                      {ach.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-[#575046]">
              Bu dosyada yeni rozet açılmadı. Toplam ilerlemeniz: {totalUnlockedAchievements} / {ACHIEVEMENT_DEFINITIONS.length}.
            </p>
          )}
        </div>
      )}

      {/* 4. OLAYIN ADIM ADIM KRONOLOJİSİ */}
      {solution.fullChronology && solution.fullChronology.length > 0 && (
        <div className="bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-4 sm:p-6">
          <h3 className="font-typewriter text-base sm:text-lg font-bold text-[#1f1c18] mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#276749] shrink-0" />
            <span>Cinayetin / Sabotajın Adım Adım Kronolojisi (Adli Rekonstrüksiyon)</span>
          </h3>

          <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#c8bfae]">
            {solution.fullChronology.map((item, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-[#276749] border-2 border-[#276749]" />
                <div className="p-3 bg-[#faf6ed] border border-[#c8bfae] rounded-sm">
                  <div className="flex flex-wrap items-start justify-between gap-1.5">
                    <span className="text-xs font-bold text-[#276749] font-typewriter shrink-0">{item.time}</span>
                    <span className="text-[10px] bg-[#d6cdbc] px-2 py-0.5 rounded text-[#4a443c] break-words max-w-full">
                      Kanıt: {item.proof}
                    </span>
                  </div>
                  <p className="text-xs text-[#4a443c] mt-1.5 leading-relaxed break-words">
                    {item.action}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. KATİLİN GİZLİ İTİRAF MEKTUBU & ADLİ İTİRAF ZAPTI */}
      {(solution.confessionLetter || solution.confessionAudioTranscript) && (
        <div className="bg-gradient-to-b from-[#fffdf8] via-[#faf6ed] to-[#fffdf8] border-2 border-[#8b1e1e] rounded-sm p-4 sm:p-8 shadow-[0_2px_12px_rgba(31,28,24,0.07)] relative overflow-hidden space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#8b1e1e]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-sm bg-[#8b1e1e] border border-[#8b1e1e] flex items-center justify-center text-[#faf6ed] shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-typewriter font-bold tracking-widest text-[#8b1e1e] uppercase block">
                  ADLİ EMANET KASASI · RESMİ DELİL #İTR-FINAL
                </span>
                <h3 className="font-typewriter text-lg sm:text-xl font-bold text-[#276749] break-words">
                  Katilin Gizli İtiraf Mektubu & Suçun İtirafı
                </h3>
              </div>
            </div>
            <span className="text-[11px] font-typewriter px-3 py-1 rounded-sm bg-[#8b1e1e] border border-[#8b1e1e] text-[#faf6ed] font-bold break-words max-w-full">
              FAİL: {solution.culpritName.toUpperCase()}
            </span>
          </div>

          {solution.confessionLetter && (
            <div className="p-4 sm:p-6 bg-[#fffdf8] rounded-sm border border-[#8b1e1e] font-typewriter text-xs sm:text-sm text-[#4a443c] whitespace-pre-line leading-relaxed relative break-words">
              <span className="text-[#8b1e1e] font-bold block mb-2 font-typewriter text-xs uppercase tracking-wider">
                [OYLAMA SONRASI AÇILAN GİZLİ İTİRAF BELGESİ]
              </span>
              {solution.confessionLetter}
            </div>
          )}

          {solution.confessionAudioTranscript && !solution.confessionLetter && (
            <div className="p-4 bg-[#fffdf8] border border-[#8b1e1e] rounded-sm font-typewriter text-xs text-[#4a443c] whitespace-pre-line leading-relaxed break-words">
              {solution.confessionAudioTranscript}
            </div>
          )}
        </div>
      )}

      {/* 6. VAKA PUANLAMA (5 YILDIZ DERECELENDİRME) */}
      <div className="bg-[#fffdf8] border border-[#c8bfae] rounded-sm p-4 sm:p-6 shadow-[0_2px_12px_rgba(31,28,24,0.07)] relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#c8bfae]">
          <div className="flex items-center gap-2 min-w-0">
            <Star className="w-5 h-5 text-[#1f1c18] fill-current shrink-0" />
            <h3 className="font-typewriter text-base sm:text-lg font-bold text-[#1f1c18]">
              Bu Soruşturma Dosyasına Puan Verin
            </h3>
          </div>
          <span className="text-xs text-[#575046] font-typewriter shrink-0">
            5 ÜZERİNDEN DERECELEME
          </span>
        </div>

        {hasRated ? (
          <div className="py-6 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#276749]/20 border border-[#276749] text-[#276749] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-[#1f1c18] text-sm">Değerlendirmeniz Kaydedildi!</h4>
            <p className="text-xs text-[#4a443c] max-w-md mx-auto">
              Oyunuz ve yorumunuz başarıyla iletildi. Bu vakanın genel arşivi ve puan ortalaması güncellendi.
            </p>
          </div>
        ) : (
          <form onSubmit={handleRateSubmit} className="mt-4 space-y-4">
            <div>
              <p className="text-xs text-[#4a443c] mb-2">
                &quot;{scenario.title}&quot; kurgusu, ipucu dengesi ve gizem örgüsü nasıldı?
              </p>
              
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {[1, 2, 3, 4, 5].map((starVal) => {
                  const isHovered = hoverStars !== null && hoverStars >= starVal;
                  const isSelected = selectedStars >= starVal;
                  const active = hoverStars !== null ? isHovered : isSelected;

                  return (
                    <button
                      key={starVal}
                      type="button"
                      onMouseEnter={() => setHoverStars(starVal)}
                      onMouseLeave={() => setHoverStars(null)}
                      onClick={() => {
                        soundManager.playKeyClick();
                        setSelectedStars(starVal);
                      }}
                      className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                    >
                      <Star
                        className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                          active
                            ? 'text-[#1f1c18] fill-current drop-shadow-[0_0_8px_rgba(31,28,24,0.5)]'
                            : 'text-[#7c7265]'
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-1 sm:ml-3 text-xs sm:text-sm font-typewriter font-bold text-[#276749] whitespace-nowrap">
                  {hoverStars !== null ? hoverStars : selectedStars} / 5 Yıldız
                </span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-typewriter uppercase tracking-wider text-[#575046] block mb-1">
                Dedektif Yorumunuz (Opsiyonel):
              </label>
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Örn: Ses kayıtları ve şüphelilerin aralarındaki husumetler çok gerçekçiydi..."
                rows={3}
                className="w-full px-3.5 py-2.5 bg-[#faf6ed] border border-[#c8bfae] rounded-sm text-xs text-[#4a443c] placeholder-[#7c7265] focus:outline-none focus:border-[#1f1c18] resize-none font-sans"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-[#7c7265] min-w-0 break-words">
                Puanlayan: <strong className="text-[#1f1c18]">{currentUser?.displayName || players[0]?.name || 'Dedektif'}</strong>
              </span>

              <button
                type="submit"
                disabled={isSubmittingRating}
                className="w-full sm:w-auto justify-center py-2.5 px-5 bg-[#1f1c18] hover:bg-[#36312b] text-[#faf6ed] font-bold rounded-sm text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>{isSubmittingRating ? 'Gönderiliyor...' : 'Puanı Kaydet'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-4">
        {renderShareButton(true)}

        <button
          type="button"
          onClick={() => {
            soundManager.playKeyClick();
            onRestartGame();
          }}
          className="w-full sm:w-auto justify-center flex items-center gap-2 px-6 py-2.5 bg-[#1f1c18] hover:bg-[#36312b] text-[#faf6ed] rounded-sm text-xs font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          Bu Vakayı Tekrar Oyna
        </button>

        <button
          type="button"
          onClick={() => {
            soundManager.playKeyClick();
            onBackToLobby();
          }}
          className="w-full sm:w-auto justify-center px-6 py-2.5 bg-[#1f1c18] hover:bg-[#36312b] text-[#faf6ed] font-bold rounded-sm text-xs transition-all shadow-lg cursor-pointer text-center"
        >
          Lobiye Dön & Yeni Vaka Seç
        </button>
      </div>
    </div>
  );
};
