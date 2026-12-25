/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { EvidencePuzzle } from '../types';
import { checkPuzzleAnswer } from '../utils/puzzleUtils';
import { soundManager } from '../utils/audioEffects';
import { Lock, Unlock, KeyRound, Lightbulb, Share2, AlertCircle, Check } from 'lucide-react';

interface InteractivePuzzleCardProps {
  puzzle: EvidencePuzzle;
  isSolved: boolean;
  onSolved: (puzzleId: string) => void;
  onShareFinding?: (title: string, excerpt: string) => Promise<void> | void;
}

export const InteractivePuzzleCard: React.FC<InteractivePuzzleCardProps> = ({
  puzzle,
  isSolved,
  onSolved,
  onShareFinding,
}) => {
  const [answerInput, setAnswerInput] = useState<string>('');
  const [attempts, setAttempts] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [revealedHintCount, setRevealedHintCount] = useState<number>(0);
  const [isSharing, setIsSharing] = useState<boolean>(false);
  const [sharedNotice, setSharedNotice] = useState<boolean>(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setAnswerInput('');
    setAttempts(0);
    setErrorMsg(null);
    setRevealedHintCount(0);
    setSharedNotice(false);
  }, [puzzle.id]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const attemptUnlock = (rawValue: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      soundManager.playErrorSound();
      setErrorMsg('Lütfen mühürlü eklentiyi açmak için bir şifre girin.');
      return;
    }

    if (checkPuzzleAnswer(trimmed, puzzle.acceptedAnswers)) {
      soundManager.playPinSound();
      soundManager.playSuccessSound();
      setErrorMsg(null);
      onSolved(puzzle.id);
    } else {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      soundManager.playErrorSound();
      setErrorMsg(
        nextAttempts >= 2 && revealedHintCount < puzzle.hints.length
          ? 'Şifre uyuşmadı. Dilerseniz aşağıdaki ipucu butonunu açıp masadaki diğer belgelerle karşılaştırın.'
          : 'Şifre uyuşmadı. Belgedeki ipuçlarını ve masadaki diğer delilleri yeniden kontrol edin.'
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    attemptUnlock(answerInput);
  };

  const handleKeypadDigit = (digit: string) => {
    const maxLen = puzzle.maxLength ?? 6;
    if (answerInput.length >= maxLen) return;
    const next = answerInput + digit;
    soundManager.playTerminalBeep(950 + next.length * 110);
    setAnswerInput(next);
    setErrorMsg(null);
  };

  const handleKeypadClear = () => {
    soundManager.playKeyClick();
    setAnswerInput('');
    setErrorMsg(null);
  };

  const handleRevealHint = () => {
    soundManager.playKeyClick();
    setRevealedHintCount((prev) => Math.min(prev + 1, puzzle.hints.length));
  };

  const handleShare = async () => {
    if (!onShareFinding || isSharing) return;
    soundManager.playPinSound();
    setIsSharing(true);
    try {
      await onShareFinding(
        puzzle.unlockTitle,
        puzzle.shareExcerpt || puzzle.unlockKeyDeduction
      );
      setSharedNotice(true);
      if (resetTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(resetTimerRef.current);
      }
      if (typeof window !== 'undefined') {
        resetTimerRef.current = window.setTimeout(() => {
          setSharedNotice(false);
        }, 2500);
      }
    } finally {
      setIsSharing(false);
    }
  };

  if (isSolved) {
    return (
      <section className="bg-[#f0f7f2] border-2 border-[#276749] rounded-sm p-4 sm:p-5 space-y-3.5 font-typewriter">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-dashed border-[#276749]/40">
          <div className="flex items-center gap-2 text-[#276749] min-w-0">
            <Unlock className="w-4 h-4 shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#276749] text-[#faf6ed] rounded-sm">
              {puzzle.unlockStamp || 'MÜHÜR KIRILDI · GİZLİ BELGE AÇILDI'}
            </span>
          </div>
          <span className="text-[10px] text-[#276749] font-bold uppercase tracking-wider flex items-center gap-1 shrink-0">
            <Check className="w-3.5 h-3.5" />
            DOĞRULANDI
          </span>
        </div>

        <h4 className="text-sm sm:text-base font-bold text-[#1f1c18] leading-snug">
          {puzzle.unlockTitle}
        </h4>

        <div className="bg-[#fffdf8] border border-[#276749]/35 rounded-sm p-3.5 text-xs sm:text-sm text-[#1f1c18] whitespace-pre-line leading-[1.7]">
          {puzzle.unlockBody}
        </div>

        <div className="bg-[#faf6ed] border-l-2 border-[#8b1e1e] px-3 py-2 text-xs text-[#1f1c18] leading-relaxed">
          <strong className="text-[#8b1e1e] uppercase tracking-wider mr-1.5">
            KRİTİK KEŞİF:
          </strong>
          {puzzle.unlockKeyDeduction}
        </div>

        {onShareFinding && (
          <div className="pt-1 flex justify-end">
            <button
              type="button"
              disabled={isSharing}
              onClick={handleShare}
              className={`px-3 py-2 rounded-sm border text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60 ${
                sharedNotice
                  ? 'bg-[#276749] border-[#1e4e38] text-[#faf6ed]'
                  : 'bg-[#fffdf8] border-[#276749] text-[#276749] hover:bg-[#276749] hover:text-[#faf6ed]'
              }`}
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {sharedNotice
                  ? 'Masayla Paylaşıldı ✓'
                  : isSharing
                  ? 'Paylaşılıyor...'
                  : 'Çözülen Şifreyi Masayla Paylaş'}
              </span>
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="bg-[#faf6ed] border-2 border-dashed border-[#8b1e1e]/60 rounded-sm p-4 sm:p-5 space-y-3.5 font-typewriter">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-dashed border-[#8b1e1e]/35">
        <div className="flex items-center gap-2 text-[#8b1e1e] min-w-0">
          <Lock className="w-4 h-4 shrink-0" />
          <span className="text-[11px] font-bold uppercase tracking-wider">
            {puzzle.badge || 'KATİLİN ŞİFRESİ · MÜHÜRLÜ EKLENTİ'}
          </span>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-sm bg-[#8b1e1e] text-[#faf6ed] shrink-0">
          KİLİTLİ
        </span>
      </div>

      <p className="text-xs sm:text-sm text-[#1f1c18] font-bold leading-relaxed">
        {puzzle.prompt}
      </p>

      {puzzle.riddleText && (
        <blockquote className="bg-[#fffdf8] border-l-2 border-[#8b1e1e] px-3.5 py-3 text-xs sm:text-sm text-[#1f1c18] whitespace-pre-line leading-relaxed">
          {puzzle.riddleText}
        </blockquote>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1 min-w-0">
            <KeyRound className="w-4 h-4 text-[#7c7265] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={answerInput}
              onChange={(e) => {
                setAnswerInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              inputMode={puzzle.inputMode || 'text'}
              maxLength={puzzle.maxLength}
              placeholder={puzzle.placeholder || 'Şifreyi buraya yazın...'}
              autoComplete="off"
              spellCheck={false}
              aria-label="Şifre girişi"
              className="w-full bg-[#fffdf8] border border-[#1f1c18] rounded-sm pl-9 pr-3 py-2.5 text-sm sm:text-base font-typewriter font-bold tracking-[0.2em] uppercase text-[#1f1c18] placeholder:text-[#7c7265] placeholder:tracking-normal placeholder:font-normal focus:outline-none focus:ring-1 focus:ring-[#8b1e1e]"
            />
          </div>
          <button
            type="submit"
            className="bg-[#8b1e1e] hover:bg-[#701616] text-[#faf6ed] font-bold text-xs uppercase tracking-wider px-4 py-2.5 rounded-sm cursor-pointer transition-colors shrink-0"
          >
            Mührü Kır
          </button>
        </div>

        {puzzle.inputMode === 'numeric' && (
          <div className="grid grid-cols-3 gap-1.5 max-w-[240px]">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleKeypadDigit(digit)}
                className="py-2 bg-[#fffdf8] border border-[#c8bfae] hover:border-[#1f1c18] active:bg-[#ebe5d8] text-[#1f1c18] font-bold text-sm rounded-sm transition-colors cursor-pointer"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={handleKeypadClear}
              className="py-2 bg-[#ebe5d8] border border-[#c8bfae] hover:border-[#1f1c18] text-[#575046] font-bold text-[11px] uppercase rounded-sm transition-colors cursor-pointer"
            >
              SİL
            </button>
            <button
              type="button"
              onClick={() => handleKeypadDigit('0')}
              className="py-2 bg-[#fffdf8] border border-[#c8bfae] hover:border-[#1f1c18] active:bg-[#ebe5d8] text-[#1f1c18] font-bold text-sm rounded-sm transition-colors cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => attemptUnlock(answerInput)}
              aria-label="Şifreyi doğrula"
              className="py-2 bg-[#1f1c18] hover:bg-[#36312b] text-[#faf6ed] font-bold text-sm rounded-sm transition-colors cursor-pointer"
            >
              ✓
            </button>
          </div>
        )}
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="bg-[#fdf2f2] border border-[#8b1e1e] text-[#8b1e1e] text-xs px-3 py-2 rounded-sm flex items-start gap-2 leading-relaxed"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {puzzle.hints.length > 0 && (
        <div className="pt-1 space-y-2">
          {revealedHintCount < puzzle.hints.length && (
            <button
              type="button"
              onClick={handleRevealHint}
              className="px-3 py-1.5 bg-[#fffdf8] border border-[#c8bfae] hover:border-[#1f1c18] text-[#575046] hover:text-[#1f1c18] rounded-sm text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Lightbulb className="w-3.5 h-3.5 text-[#8b1e1e]" />
              <span>
                İpucu İste ({revealedHintCount}/{puzzle.hints.length})
              </span>
            </button>
          )}

          {revealedHintCount > 0 && (
            <div className="space-y-1.5">
              {puzzle.hints.slice(0, revealedHintCount).map((hint, idx) => (
                <div
                  key={idx}
                  className="bg-[#fffdf8] border border-dashed border-[#c8bfae] rounded-sm px-3 py-2 text-xs text-[#575046] leading-relaxed"
                >
                  <strong className="text-[#1f1c18] mr-1.5">
                    İpucu {idx + 1}:
                  </strong>
                  {hint}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
