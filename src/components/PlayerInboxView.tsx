/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Player, EvidenceItem, EnvelopeNumber, Suspect, SharedPin } from '../types';
import { soundManager } from '../utils/audioEffects';
import { ArchiveAudioPlayer } from './ArchiveAudioPlayer';
import { InteractivePuzzleCard } from './InteractivePuzzleCard';
import { loadPureDocumentMode, savePureDocumentMode } from '../utils/achievements';
import { loadSolvedPuzzles, markPuzzleSolved } from '../utils/puzzleUtils';
import {
  EvidenceMarks,
  applyEvidencePinToggle,
  applyEvidenceRead,
  loadEvidenceMarks,
  markEvidenceRead,
  toggleEvidencePin,
} from '../utils/readEvidence';
import { 
  FileText, 
  ShieldAlert, 
  ArrowRight,
  Headphones,
  Video,
  Image as ImageIcon,
  X,
  Users2,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Pin,
  Share2,
  Lock,
  Unlock
} from 'lucide-react';

interface PlayerInboxViewProps {
  player: Player;
  allPlayers?: Player[];
  totalPlayers?: number;
  scenarioId?: string;
  currentEnvelope: EnvelopeNumber;
  unlockedEnvelope?: number;
  totalEnvelopes?: number;
  onSelectEnvelope?: (envNum: number) => void;
  evidenceList: EvidenceItem[];
  suspects?: Suspect[];
  onAdvanceEnvelope?: () => void;
  onGoToAccusation: () => void;
  nextInspector?: Player | null;
  onPassTurn?: () => void;
  isEnvelopeCompleted?: boolean;
  sharedPins?: SharedPin[];
  onSharePin?: (evidence: EvidenceItem) => Promise<void> | void;
}

export const PlayerInboxView: React.FC<PlayerInboxViewProps> = ({
  player,
  allPlayers = [],
  totalPlayers = 2,
  scenarioId,
  currentEnvelope,
  unlockedEnvelope,
  totalEnvelopes = 3,
  onSelectEnvelope,
  evidenceList,
  onAdvanceEnvelope,
  onGoToAccusation,
  nextInspector = null,
  onPassTurn,
  isEnvelopeCompleted = false,
  sharedPins = [],
  onSharePin,
}) => {
  const effectiveUnlocked = unlockedEnvelope !== undefined ? unlockedEnvelope : currentEnvelope;
  const isSoloMode = totalPlayers === 1 || allPlayers.length === 1;
  const isTwoPlayerMode = !isSoloMode && (totalPlayers === 2 || allPlayers.length === 2);

  // All files in this envelope
  const allEnvelopeEvidence = evidenceList.filter((ev) => ev.envelope === currentEnvelope);

  // Evidence specifically targeted to this player's role
  const specialistEvidence = allEnvelopeEvidence.filter((ev) => {
    if (isSoloMode) return true;
    if (isTwoPlayerMode) {
      if (player.role === 'forensics') {
        return ev.roleAccess.includes('forensics') || ev.roleAccess.includes('cryptology') || ev.roleAccess.includes('ballistics');
      }
      if (player.role === 'profiler') {
        return ev.roleAccess.includes('profiler') || ev.roleAccess.includes('field') || ev.roleAccess.includes('archive');
      }
    }
    return ev.roleAccess.includes(player.role);
  });

  // Default view mode: 'specialist' if they have role files, otherwise 'all'
  const [viewScope, setViewScope] = useState<'specialist' | 'all'>('specialist');
  const [showPinnedOnly, setShowPinnedOnly] = useState<boolean>(false);
  const [pureDocumentMode, setPureDocumentMode] = useState<boolean>(() => loadPureDocumentMode());

  const caseStorageKey = scenarioId || evidenceList[0]?.id || 'default';
  const [evidenceMarks, setEvidenceMarks] = useState<EvidenceMarks>(() =>
    loadEvidenceMarks(caseStorageKey)
  );
  const [solvedPuzzleIds, setSolvedPuzzleIds] = useState<string[]>(() =>
    loadSolvedPuzzles(caseStorageKey)
  );
  const lastCaseKeyRef = useRef<string>(caseStorageKey);
  const dossierTopRef = useRef<HTMLDivElement | null>(null);

  const readIdSet = new Set(evidenceMarks.readIds);
  const pinnedIdSet = new Set(evidenceMarks.pinnedIds);

  const baseEvidenceList = (viewScope === 'specialist' && specialistEvidence.length > 0)
    ? specialistEvidence
    : allEnvelopeEvidence;

  const envelopeReadCount = allEnvelopeEvidence.filter((ev) => readIdSet.has(ev.id)).length;
  const envelopePinnedCount = allEnvelopeEvidence.filter((ev) => pinnedIdSet.has(ev.id)).length;
  const scopedPinnedList = baseEvidenceList.filter((ev) => pinnedIdSet.has(ev.id));
  const envelopePinnedList = allEnvelopeEvidence.filter((ev) => pinnedIdSet.has(ev.id));

  const displayedEvidenceList =
    showPinnedOnly && envelopePinnedCount > 0
      ? scopedPinnedList.length > 0
        ? scopedPinnedList
        : envelopePinnedList
      : baseEvidenceList;

  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(
    displayedEvidenceList.length > 0 ? displayedEvidenceList[0].id : null
  );
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState<boolean>(false);
  const [isBoardOpen, setIsBoardOpen] = useState<boolean>(false);
  const [sharedPinNoticeId, setSharedPinNoticeId] = useState<string | null>(null);
  const [isSharingPin, setIsSharingPin] = useState<boolean>(false);
  const shareResetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shareResetTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(shareResetTimerRef.current);
      }
    };
  }, []);

  // Sync selected evidence when envelope, player, or viewScope changes
  useEffect(() => {
    if (specialistEvidence.length === 0) {
      setViewScope('all');
    }
  }, [currentEnvelope, specialistEvidence.length]);

  useEffect(() => {
    setShowPinnedOnly(false);
  }, [currentEnvelope, caseStorageKey]);

  useEffect(() => {
    if (envelopePinnedCount === 0 && showPinnedOnly) {
      setShowPinnedOnly(false);
    }
  }, [envelopePinnedCount, showPinnedOnly]);

  useEffect(() => {
    if (displayedEvidenceList.length > 0) {
      const exists = displayedEvidenceList.some((e) => e.id === selectedEvidenceId);
      if (!exists) {
        setSelectedEvidenceId(displayedEvidenceList[0].id);
      }
    } else {
      setSelectedEvidenceId(null);
    }
  }, [currentEnvelope, player.id, viewScope, showPinnedOnly, displayedEvidenceList]);

  const activeEvidence = displayedEvidenceList.find((ev) => ev.id === selectedEvidenceId) || displayedEvidenceList[0];

  useEffect(() => {
    setIsPhotoModalOpen(false);
  }, [activeEvidence?.id]);

  // Load marks on case change and auto-mark active evidence as read when viewed
  useEffect(() => {
    if (lastCaseKeyRef.current !== caseStorageKey) {
      lastCaseKeyRef.current = caseStorageKey;
      const loaded = loadEvidenceMarks(caseStorageKey);
      setSolvedPuzzleIds(loadSolvedPuzzles(caseStorageKey));
      setEvidenceMarks(
        activeEvidence?.id
          ? markEvidenceRead(caseStorageKey, activeEvidence.id)
          : loaded
      );
      return;
    }

    if (!activeEvidence?.id) return;
    const updated = markEvidenceRead(caseStorageKey, activeEvidence.id);
    setEvidenceMarks((prev) => {
      if (updated.pinnedIds.length === 0 && prev.pinnedIds.length > 0) {
        return applyEvidenceRead(prev, activeEvidence.id);
      }
      return updated;
    });
  }, [caseStorageKey, activeEvidence?.id]);

  const currentIndex = displayedEvidenceList.findIndex((ev) => ev.id === activeEvidence?.id);
  const safeCurrentIndex = currentIndex >= 0 ? currentIndex : 0;

  // Check if video URL is YouTube or Vimeo embed
  const getVideoEmbedUrl = (url?: string) => {
    if (!url) return '';
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch && ytMatch[1]) {
      return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=0&rel=0`;
    }
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?([0-9]+)/);
    if (vimeoMatch && vimeoMatch[1]) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }
    return '';
  };

  const scrollToDossierTop = () => {
    requestAnimationFrame(() => {
      dossierTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSelectEvidence = (evidenceId: string, shouldScroll = false) => {
    soundManager.playKeyClick();
    setSelectedEvidenceId(evidenceId);
    if (shouldScroll) {
      scrollToDossierTop();
    }
  };

  const handlePrevEvidence = (shouldScroll = false) => {
    if (safeCurrentIndex > 0) {
      handleSelectEvidence(displayedEvidenceList[safeCurrentIndex - 1].id, shouldScroll);
    }
  };

  const handleNextEvidence = (shouldScroll = false) => {
    if (safeCurrentIndex < displayedEvidenceList.length - 1) {
      handleSelectEvidence(displayedEvidenceList[safeCurrentIndex + 1].id, shouldScroll);
    }
  };

  const handleTogglePin = (evidenceId: string) => {
    soundManager.playPinSound();
    toggleEvidencePin(caseStorageKey, evidenceId);
    setEvidenceMarks((prev) => applyEvidencePinToggle(prev, evidenceId));
  };

  const handlePuzzleSolved = (puzzleId: string) => {
    setSolvedPuzzleIds(markPuzzleSolved(caseStorageKey, puzzleId));
  };

  const handleShareCurrentEvidence = async (ev: EvidenceItem) => {
    if (!onSharePin || isSharingPin) return;
    soundManager.playPinSound();
    setIsSharingPin(true);
    try {
      await onSharePin(ev);
      setSharedPinNoticeId(ev.id);
      if (shareResetTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(shareResetTimerRef.current);
      }
      if (typeof window !== 'undefined') {
        shareResetTimerRef.current = window.setTimeout(() => {
          setSharedPinNoticeId(null);
        }, 2500);
      }
    } finally {
      setIsSharingPin(false);
    }
  };

  const sortedSharedPins = [...sharedPins].reverse();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isPhotoModalOpen) {
        setIsPhotoModalOpen(false);
        return;
      }

      if (isPhotoModalOpen || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName?.toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl?.isContentEditable) {
        return;
      }

      if (event.key === 'ArrowLeft' && safeCurrentIndex > 0) {
        event.preventDefault();
        soundManager.playKeyClick();
        setSelectedEvidenceId(displayedEvidenceList[safeCurrentIndex - 1].id);
        scrollToDossierTop();
      } else if (event.key === 'ArrowRight' && safeCurrentIndex < displayedEvidenceList.length - 1) {
        event.preventDefault();
        soundManager.playKeyClick();
        setSelectedEvidenceId(displayedEvidenceList[safeCurrentIndex + 1].id);
        scrollToDossierTop();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPhotoModalOpen, safeCurrentIndex, displayedEvidenceList]);

  const hasAudioStation = (ev: EvidenceItem) =>
    ev.mediaType === 'audio' ||
    ev.category === 'audio' ||
    (ev.category === 'cryptology_audio' && Boolean(ev.mediaUrl));

  const getEvidenceIcon = (ev: EvidenceItem, isSelected = false) => {
    const interrogationColor = isSelected ? 'text-[#faf6ed]' : 'text-[#1f1c18]';
    const audioColor = isSelected ? 'text-[#faf6ed]' : 'text-[#8b1e1e]';
    const imageColor = isSelected ? 'text-[#faf6ed]' : 'text-[#575046]';
    const defaultColor = isSelected ? 'text-[#faf6ed]' : 'text-[#575046]';

    if (ev.category === 'interrogation') {
      return <Users2 className={`w-3.5 h-3.5 ${interrogationColor}`} />;
    }
    if (hasAudioStation(ev)) {
      return <Headphones className={`w-3.5 h-3.5 ${audioColor}`} />;
    }
    if (ev.mediaType === 'image') {
      return <ImageIcon className={`w-3.5 h-3.5 ${imageColor}`} />;
    }
    return <FileText className={`w-3.5 h-3.5 ${defaultColor}`} />;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-12">

      {/* Archive Warning Banner when reviewing previous envelopes (envelope switcher lives in top bar) */}
      {currentEnvelope < effectiveUnlocked && (
        <div className="p-3 bg-[#fffdf8] border border-[#8b1e1e]/50 rounded-sm text-xs text-[#8b1e1e] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <p className="break-words">
              <strong>ARŞİV İNCELEME:</strong> Şu an <strong>Zarf {currentEnvelope}</strong> belgelerini görüntülüyorsunuz. Güncel açık zarf: <strong>Zarf {effectiveUnlocked}</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onSelectEnvelope) {
                soundManager.playKeyClick();
                onSelectEnvelope(effectiveUnlocked);
              }
            }}
            className="px-2.5 py-1 rounded-sm bg-[#8b1e1e] text-[#faf6ed] font-bold text-xs hover:bg-[#701616] transition-all cursor-pointer shrink-0"
          >
            Zarf {effectiveUnlocked}’e Git →
          </button>
        </div>
      )}

      {/* Minimal Envelope Header Bar (one focus, calm hierarchy per SKILL.md) */}
      <div className="bg-[#fffdf8] border border-[#d6cdbc] rounded-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-[0_2px_12px_rgba(31,28,24,0.07)]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-sm bg-[#8b1e1e]/10 border border-[#8b1e1e]/30 flex items-center justify-center font-bold text-[#8b1e1e] font-typewriter text-xs shrink-0">
            Z{currentEnvelope}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-typewriter font-bold text-sm text-[#1f1c18]">
                ZARF {currentEnvelope} / {totalEnvelopes}
              </span>
              {allEnvelopeEvidence.length > 0 && (
                <span
                  className={`text-[10px] font-typewriter px-2 py-0.5 rounded-sm border font-bold ${
                    envelopeReadCount === allEnvelopeEvidence.length
                      ? 'bg-[#276749]/10 border-[#276749]/40 text-[#276749]'
                      : 'bg-[#faf6ed] border-[#d6cdbc] text-[#575046]'
                  }`}
                >
                  {envelopeReadCount} / {allEnvelopeEvidence.length} incelendi
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#575046] truncate">
              Dedektif: <strong className="text-[#1f1c18]">{player.name}</strong> ({player.role.toUpperCase()})
            </p>
          </div>
        </div>

        {/* View Scope & Pinned Filter Controls */}
        {(allEnvelopeEvidence.length > 1 || envelopePinnedCount > 0) && (
          <div className="flex flex-wrap items-center gap-2">
            {allEnvelopeEvidence.length > 1 && (
              <div className="flex bg-[#fffdf8] border border-[#d6cdbc] p-1 rounded-sm text-xs">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playKeyClick();
                    setViewScope('specialist');
                  }}
                  className={`px-3 py-1.5 rounded-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewScope === 'specialist'
                      ? 'bg-[#8b1e1e] text-[#faf6ed] shadow-sm'
                      : 'text-[#575046] hover:text-[#1f1c18]'
                  }`}
                >
                  <span>Bana Özel ({specialistEvidence.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playKeyClick();
                    setViewScope('all');
                  }}
                  className={`px-3 py-1.5 rounded-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewScope === 'all'
                      ? 'bg-[#8b1e1e] text-[#faf6ed] shadow-sm'
                      : 'text-[#575046] hover:text-[#1f1c18]'
                  }`}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Tüm Zarftaki Dosyalar ({allEnvelopeEvidence.length})</span>
                </button>
              </div>
            )}

            {envelopePinnedCount > 0 && (
              <button
                type="button"
                aria-pressed={showPinnedOnly}
                onClick={() => {
                  soundManager.playKeyClick();
                  setShowPinnedOnly((prev) => !prev);
                }}
                className={`px-3 py-2 rounded-sm border text-xs font-typewriter font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  showPinnedOnly
                    ? 'bg-[#8b1e1e] border-[#701616] text-[#faf6ed] shadow-sm'
                    : 'bg-[#fffdf8] border-[#c8bfae] text-[#1f1c18] hover:border-[#8b1e1e] hover:text-[#8b1e1e]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${showPinnedOnly ? 'fill-current' : 'text-[#8b1e1e]'}`} />
                <span>Yalnızca İşaretliler ({envelopePinnedCount})</span>
              </button>
            )}

            <button
              type="button"
              aria-pressed={pureDocumentMode}
              onClick={() => {
                soundManager.playKeyClick();
                setPureDocumentMode((prev) => {
                  const next = !prev;
                  savePureDocumentMode(next);
                  return next;
                });
              }}
              title="Özet bulguları gizleyip yalnızca ham resmi raporları gösterir"
              className={`px-2.5 py-2 rounded-sm border text-xs font-typewriter font-bold transition-all cursor-pointer ${
                pureDocumentMode
                  ? 'bg-[#1f1c18] border-[#1f1c18] text-[#faf6ed]'
                  : 'bg-[#fffdf8] border-[#c8bfae] text-[#575046] hover:border-[#1f1c18] hover:text-[#1f1c18]'
              }`}
            >
              {pureDocumentMode ? 'Saf Belge Modu: Açık' : 'Saf Belge Modu'}
            </button>
          </div>
        )}
      </div>

      {/* Compact Numbered Navigation Bar & Active Document Header Strip */}
      {displayedEvidenceList.length > 0 && (
        <div className="bg-[#fffdf8] border border-[#d6cdbc]/90 rounded-sm p-2.5 sm:p-3 shadow-[0_2px_12px_rgba(31,28,24,0.07)] space-y-2.5">
          {/* Top Row: Prev Arrow, Numbered Buttons (Belge 1, Belge 2, ...), Next Arrow */}
          {displayedEvidenceList.length > 1 && (
            <div className="flex items-center justify-between gap-2">
              {/* Prev Arrow */}
              <button
                type="button"
                onClick={() => handlePrevEvidence(false)}
                disabled={safeCurrentIndex <= 0}
                className={`p-2 rounded-sm border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  safeCurrentIndex <= 0
                    ? 'border-[#d6cdbc] text-[#7c7265] bg-[#fffdf8]/40 cursor-not-allowed opacity-40'
                    : 'border-[#c8bfae] text-[#575046] bg-[#fffdf8] hover:border-[#8b1e1e] hover:text-[#1f1c18] active:scale-95'
                }`}
                title="Önceki Belge"
                aria-label="Önceki Belge"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Compact Numbered Buttons (Belge 1, Belge 2, ...) */}
              <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap flex-1 min-w-0">
                {displayedEvidenceList.map((ev, idx) => {
                  const isSelected = activeEvidence?.id === ev.id;
                  const isRead = readIdSet.has(ev.id);
                  const isPinned = pinnedIdSet.has(ev.id);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => handleSelectEvidence(ev.id, false)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-sm text-xs font-semibold transition-all border cursor-pointer shrink-0 ${
                        isSelected
                          ? 'bg-[#8b1e1e] text-[#faf6ed] border-[#701616] shadow-md font-bold ring-1 ring-[#701616]/40'
                          : 'bg-[#fffdf8]/90 border-[#d6cdbc] text-[#575046] hover:border-[#c8bfae] hover:text-[#1f1c18]'
                      }`}
                    >
                      {getEvidenceIcon(ev, isSelected)}
                      <span>Belge {idx + 1}</span>
                      {ev.puzzle && (
                        solvedPuzzleIds.includes(ev.puzzle.id) ? (
                          <Unlock
                            className={`w-3 h-3 ${
                              isSelected ? 'text-[#faf6ed]' : 'text-[#276749]'
                            }`}
                            aria-label="Şifre çözüldü"
                          />
                        ) : (
                          <Lock
                            className={`w-3 h-3 ${
                              isSelected ? 'text-[#faf6ed]' : 'text-[#8b1e1e]'
                            }`}
                            aria-label="Şifreli eklenti"
                          />
                        )
                      )}
                      {isPinned && (
                        <Bookmark
                          className={`w-3 h-3 fill-current ${
                            isSelected ? 'text-[#faf6ed]' : 'text-[#8b1e1e]'
                          }`}
                          aria-label="İşaretli"
                        />
                      )}
                      {isRead && (
                        <span
                          className={`text-[10px] font-bold ${
                            isSelected ? 'text-[#faf6ed]/90' : 'text-[#276749]'
                          }`}
                          title="İncelendi"
                          aria-label="İncelendi"
                        >
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Next Arrow */}
              <button
                type="button"
                onClick={() => handleNextEvidence(false)}
                disabled={safeCurrentIndex >= displayedEvidenceList.length - 1}
                className={`p-2 rounded-sm border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  safeCurrentIndex >= displayedEvidenceList.length - 1
                    ? 'border-[#d6cdbc] text-[#7c7265] bg-[#fffdf8]/40 cursor-not-allowed opacity-40'
                    : 'border-[#c8bfae] text-[#575046] bg-[#fffdf8] hover:border-[#8b1e1e] hover:text-[#1f1c18] active:scale-95'
                }`}
                title="Sonraki Belge"
                aria-label="Sonraki Belge"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Active Document Header Strip: Counter + Full Title + Pin Button */}
          {activeEvidence && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2 bg-[#faf6ed]/70 border border-[#d6cdbc]/80 rounded-sm text-xs">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className="text-[10px] font-typewriter font-bold px-2 py-0.5 rounded-sm bg-[#8b1e1e]/10 border border-[#8b1e1e]/30 text-[#8b1e1e] shrink-0">
                  {safeCurrentIndex + 1} / {displayedEvidenceList.length}
                </span>
                <span className="text-[#1f1c18] font-semibold truncate text-xs sm:text-sm">
                  {activeEvidence.title}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] font-typewriter text-[#575046] uppercase tracking-wider hidden sm:inline-block">
                  {activeEvidence.category === 'interrogation'
                    ? '⚖️ Sorgu Zabtı'
                    : activeEvidence.category === 'toxicology'
                    ? '🔬 Toksikoloji'
                    : hasAudioStation(activeEvidence)
                    ? '🎙️ Ses Kaydı'
                    : '📄 Resmi Delil'}
                </span>
                <button
                  type="button"
                  aria-pressed={pinnedIdSet.has(activeEvidence.id)}
                  onClick={() => handleTogglePin(activeEvidence.id)}
                  className={`px-2.5 py-1 rounded-sm border text-[11px] font-typewriter font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    pinnedIdSet.has(activeEvidence.id)
                      ? 'bg-[#8b1e1e] border-[#701616] text-[#faf6ed]'
                      : 'bg-[#fffdf8] border-[#c8bfae] text-[#1f1c18] hover:border-[#8b1e1e] hover:text-[#8b1e1e]'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      pinnedIdSet.has(activeEvidence.id) ? 'fill-current' : 'text-[#8b1e1e]'
                    }`}
                  />
                  <span>{pinnedIdSet.has(activeEvidence.id) ? 'İşaretli' : 'Önemli İşaretle'}</span>
                </button>
                {onSharePin && (
                  <button
                    type="button"
                    disabled={isSharingPin}
                    onClick={() => handleShareCurrentEvidence(activeEvidence)}
                    className={`px-2.5 py-1 rounded-sm border text-[11px] font-typewriter font-bold transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60 ${
                      sharedPinNoticeId === activeEvidence.id
                        ? 'bg-[#276749] border-[#1e4e38] text-[#faf6ed]'
                        : 'bg-[#faf6ed] border-[#c8bfae] text-[#1f1c18] hover:border-[#1f1c18]'
                    }`}
                  >
                    <Share2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {sharedPinNoticeId === activeEvidence.id
                        ? 'Paylaşıldı ✓'
                        : isSharingPin
                        ? 'Paylaşılıyor...'
                        : 'Masayla Paylaş'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Collapsible Shared Evidence Board (Online Rooms) */}
      {(onSharePin || sharedPins.length > 0) && (
        <div className="bg-[#faf6ed] border border-[#d6cdbc] rounded-sm shadow-[0_2px_12px_rgba(31,28,24,0.05)] font-typewriter">
          <button
            type="button"
            onClick={() => {
              soundManager.playKeyClick();
              setIsBoardOpen((prev) => !prev);
            }}
            aria-expanded={isBoardOpen}
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold text-[#1f1c18] hover:bg-[#fffdf8] transition-colors cursor-pointer rounded-sm"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Pin className="w-3.5 h-3.5 text-[#8b1e1e] shrink-0" />
              <span>Ortak Masa Panosu ({sharedPins.length})</span>
            </span>
            <span className="text-[10px] text-[#575046] uppercase tracking-wider shrink-0">
              {isBoardOpen ? 'Gizle ▲' : 'Göster ▼'}
            </span>
          </button>

          {isBoardOpen && (
            <div className="px-3.5 pb-3.5 pt-1 border-t border-dashed border-[#d6cdbc] space-y-2">
              {sortedSharedPins.length === 0 ? (
                <p className="text-[11px] text-[#7c7265] italic py-2">
                  Henüz masayla paylaşılan bir delil yok. Önemli bulduğunuz bir belgede &quot;Masayla Paylaş&quot; butonunu kullanın.
                </p>
              ) : (
                sortedSharedPins.map((pin) => (
                  <div
                    key={pin.id}
                    className="p-3 bg-[#fffdf8] border border-[#d6cdbc] rounded-sm space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] text-[#575046]">
                      <span className="font-bold text-[#8b1e1e]">
                        Z{pin.envelope} · {pin.pinnedByPlayerName} ({pin.pinnedByRole.toUpperCase()})
                      </span>
                      {pin.timestamp && <span>{pin.timestamp}</span>}
                    </div>
                    <p className="text-xs font-bold text-[#1f1c18] break-words">
                      {pin.title}
                    </p>
                    <p className="text-[11px] text-[#575046] leading-relaxed break-words">
                      {pin.excerpt}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Active Dossier Paper */}
      {activeEvidence ? (
        <div
          ref={dossierTopRef}
          className="scroll-mt-4 bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-5 sm:p-8 shadow-[0_2px_12px_rgba(31,28,24,0.07)] relative text-[#1f1c18] space-y-4"
        >
          
          {/* Top Stamp & Case Reference */}
          <div className="flex items-center justify-between pb-3 border-b border-[#d6cdbc]">
            <span className="text-[11px] font-typewriter text-[#8b1e1e] uppercase tracking-widest">
              T.C. ADLİ TAHKİKAT VE SUÇ DOSYASI · {activeEvidence.metadata?.caseRef || 'ATK-2026'}
            </span>
            <span className="text-[10px] font-typewriter px-2 py-0.5 rounded-sm border border-[#8b1e1e] bg-[#8b1e1e] text-[#faf6ed] font-bold">
              {activeEvidence.metadata?.confidentiality || 'GİZLİ'}
            </span>
          </div>

          {/* Dossier Title */}
          <h3 className="text-base sm:text-lg font-bold text-[#1f1c18]">
            {activeEvidence.title}
          </h3>

          {/* Optional Document Voice Narration Player */}
          {activeEvidence.narrationUrl && (
            <ArchiveAudioPlayer
              src={activeEvidence.narrationUrl}
              label="BELGEYİ SESLİ DİNLE"
              transcript={activeEvidence.fullReport}
            />
          )}

          {/* Police Interrogation Stamp Banner */}
          {activeEvidence.category === 'interrogation' && (
            <div className="p-3.5 bg-[#faf6ed] rounded-sm border border-[#c8bfae] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-sm bg-[#1f1c18] text-[#faf6ed] flex items-center justify-center shrink-0">
                  <Users2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-typewriter font-bold uppercase tracking-wider text-[#8b1e1e] block">
                    T.C. EMNİYET MÜDÜRLÜĞÜ · RESMİ SORGU & ÇAPRAZ İFADE ZAPTI
                  </span>
                  <p className="text-xs text-[#4a443c] font-medium">
                    Şüpheli / Tanık Beyanları, Çapraz Sorgu Tutanakları ve İfade Çelişkileri
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-typewriter px-2.5 py-1 rounded-sm border border-[#1f1c18] text-[#1f1c18] shrink-0 font-bold uppercase">
                POLİS SORGUSU
              </span>
            </div>
          )}

          {/* Audio Wiretap / Recording Station */}
          {hasAudioStation(activeEvidence) && (
            activeEvidence.mediaUrl ? (
              <ArchiveAudioPlayer
                src={activeEvidence.mediaUrl}
                label="SES KAYDI & TELEFON DİNLEME TUTANAĞI"
                caption={activeEvidence.mediaCaption}
                transcript={activeEvidence.fullReport}
              />
            ) : (
              <div className="p-4 bg-[#fffdf8] rounded-sm border border-[#8b1e1e]/30 space-y-3">
                <div className="flex items-center justify-between text-xs font-typewriter">
                  <span className="flex items-center gap-2 text-[#8b1e1e] font-bold">
                    <Headphones className="w-4 h-4" />
                    <span>SES KAYDI & TELEFON DİNLEME TUTANAĞI</span>
                  </span>
                </div>
                <div className="p-3 bg-[#faf6ed] rounded-sm border border-[#d6cdbc] flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs text-[#1f1c18] font-semibold font-typewriter">
                      {activeEvidence.mediaCaption || '112 & Telsiz Dinleme Bandı'}
                    </p>
                    <p className="text-[11px] text-[#575046]">
                      Ses çözümü aşağıdaki resmi metin tutanağına aktarılmıştır.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playKeyClick();
                      soundManager.playSuccessSound();
                    }}
                    className="px-3 py-1.5 bg-[#8b1e1e] hover:bg-[#701616] text-[#faf6ed] rounded-sm text-xs font-bold font-typewriter transition-colors shrink-0 cursor-pointer"
                  >
                    Bandı Oynat
                  </button>
                </div>
              </div>
            )
          )}

          {/* Crime Scene Photo Embed */}
          {activeEvidence.mediaType === 'image' && activeEvidence.mediaUrl && (
            <div className="p-3.5 bg-[#fffdf8] rounded-sm border border-[#d6cdbc] space-y-2">
              <div className="flex items-center justify-between text-xs font-typewriter">
                <span className="flex items-center gap-2 text-[#4a443c] font-bold">
                  <ImageIcon className="w-4 h-4 text-[#8b1e1e]" />
                  <span>OLAY YERİ DELİL FOTOĞRAFI</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsPhotoModalOpen(true)}
                  className="text-[11px] text-[#8b1e1e] hover:text-[#701616] font-medium cursor-pointer"
                >
                  Büyüt 🔍
                </button>
              </div>

              <div 
                onClick={() => setIsPhotoModalOpen(true)}
                className="relative rounded-sm overflow-hidden border border-[#d6cdbc] max-h-72 cursor-pointer group bg-black flex items-center justify-center"
              >
                <img
                  src={activeEvidence.mediaUrl}
                  alt={activeEvidence.title}
                  className="w-full h-auto max-h-72 object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="px-3 py-1.5 rounded-sm bg-[#fffdf8]/90 text-[#8b1e1e] text-xs font-bold border border-[#8b1e1e]/40">
                    Büyük Boy İncele
                  </span>
                </div>
              </div>

              {activeEvidence.mediaCaption && (
                <p className="text-[11px] text-[#4a443c] italic font-typewriter pt-1">
                  {activeEvidence.mediaCaption}
                </p>
              )}
            </div>
          )}

          {/* CCTV Surveillance Video Player */}
          {activeEvidence.mediaType === 'video' && (
            <div className="p-3.5 sm:p-4 bg-[#fffdf8] rounded-sm border border-[#8b1e1e]/30 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-typewriter">
                <span className="flex items-center gap-2 text-[#8b1e1e] font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#8b1e1e] inline-block" />
                  <Video className="w-4 h-4 text-[#8b1e1e]" />
                  <span>CCTV GÜVENLİK KAMERASI · [CAM-02 ÇEVRE KAYDI]</span>
                </span>
                <span className="text-[10px] text-[#4a443c] bg-[#fffdf8] px-2 py-0.5 rounded border border-[#d6cdbc]">
                  REC ● 23:45:12
                </span>
              </div>

              {activeEvidence.mediaUrl ? (
                <div className="relative rounded-sm overflow-hidden border border-[#d6cdbc] bg-black">
                  {getVideoEmbedUrl(activeEvidence.mediaUrl) ? (
                    <div className="relative aspect-video w-full">
                      <iframe
                        src={getVideoEmbedUrl(activeEvidence.mediaUrl)}
                        title={activeEvidence.title}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <video
                      src={activeEvidence.mediaUrl}
                      controls
                      playsInline
                      className="w-full max-h-80 object-contain bg-black"
                    />
                  )}
                  {/* Subtle CCTV timestamp watermark overlay */}
                  <div className="absolute top-2 left-2 pointer-events-none px-2 py-0.5 rounded bg-black/75 text-[10px] font-typewriter text-[#faf6ed] border border-[#faf6ed]/30">
                    CAM_SEC_02 · {activeEvidence.metadata?.date || '2026-11-04'}
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[#fffdf8]/60 rounded-sm border border-[#d6cdbc]/80 flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs text-[#1f1c18] font-semibold font-typewriter">
                      📹 {activeEvidence.mediaCaption || 'Güvenlik Kamerası Video Bandı İncelendi'}
                    </p>
                    <p className="text-[11px] text-[#4a443c]">
                      Kamera görüntüleri ve hareket logları aşağıdaki resmi rapora aktarılmıştır.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playKeyClick();
                      soundManager.playSuccessSound();
                    }}
                    className="px-3 py-1.5 bg-[#8b1e1e]/80 hover:bg-[#8b1e1e] border border-[#701616]/50 text-[#faf6ed] rounded-sm text-xs font-bold font-typewriter transition-colors shrink-0 cursor-pointer"
                  >
                    Kayıt Logunu Aç
                  </button>
                </div>
              )}

              {activeEvidence.mediaCaption && (
                <p className="text-[11px] text-[#4a443c] italic font-typewriter pt-1">
                  {activeEvidence.mediaCaption}
                </p>
              )}
            </div>
          )}

          {/* Summary Box (hidden when Pure Document Mode is enabled) */}
          {pureDocumentMode ? (
            <div className="px-3 py-2 bg-[#faf6ed] rounded-sm border border-dashed border-[#c8bfae] text-[11px] font-typewriter text-[#7c7265]">
              Saf Belge Modu aktif — özet gizlendi, çıkarımı ham rapordan yapın.
            </div>
          ) : (
            <div className="p-3.5 bg-[#faf6ed]/60 rounded-sm border border-[#d6cdbc]/80">
              <span className="text-[10px] font-typewriter text-[#575046] uppercase tracking-wider block mb-1 font-bold">
                ÖZET BULGU:
              </span>
              <p className="text-sm text-[#1f1c18] leading-relaxed font-typewriter">
                {activeEvidence.summary}
              </p>
            </div>
          )}

          {/* Official Report Text */}
          <div>
            <span className="text-[10px] font-typewriter uppercase tracking-wider text-[#575046] block mb-1.5 font-bold">
              RESMİ RAPOR METNİ:
            </span>
            <div className="p-4 bg-[#fffdf8] border border-[#d6cdbc]/80 rounded-sm text-sm text-[#1f1c18] whitespace-pre-line leading-[1.7] font-typewriter">
              {activeEvidence.fullReport}
            </div>
          </div>

          {/* Interactive Killer Cipher / Riddle */}
          {activeEvidence.puzzle && (
            <InteractivePuzzleCard
              puzzle={activeEvidence.puzzle}
              isSolved={solvedPuzzleIds.includes(activeEvidence.puzzle.id)}
              onSolved={handlePuzzleSolved}
              onShareFinding={
                onSharePin
                  ? async (title, excerpt) => {
                      await handleShareCurrentEvidence({
                        ...activeEvidence,
                        id: `${activeEvidence.id}_puzzle`,
                        title: `[ŞİFRE ÇÖZÜLDÜ] ${title}`,
                        summary: excerpt,
                      });
                    }
                  : undefined
              }
            />
          )}

        </div>
      ) : null}

      {/* Bottom Thumb-Zone Document Navigation Bar */}
      {activeEvidence && displayedEvidenceList.length > 1 && (
        <div className="bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-2.5 sm:p-3 shadow-[0_2px_12px_rgba(31,28,24,0.07)] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handlePrevEvidence(true)}
            disabled={safeCurrentIndex <= 0}
            className={`px-3 py-2.5 rounded-sm border text-xs font-typewriter font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              safeCurrentIndex <= 0
                ? 'border-[#d6cdbc] text-[#7c7265] bg-[#faf6ed]/50 cursor-not-allowed opacity-50'
                : 'border-[#c8bfae] text-[#1f1c18] bg-[#faf6ed] hover:border-[#8b1e1e] hover:text-[#8b1e1e] cursor-pointer active:scale-95'
            }`}
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span>Önceki Belge</span>
          </button>

          <span className="text-xs font-typewriter font-bold text-[#575046] px-2 shrink-0">
            {safeCurrentIndex + 1} / {displayedEvidenceList.length}
          </span>

          <button
            type="button"
            onClick={() => handleNextEvidence(true)}
            disabled={safeCurrentIndex >= displayedEvidenceList.length - 1}
            className={`px-3 py-2.5 rounded-sm border text-xs font-typewriter font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              safeCurrentIndex >= displayedEvidenceList.length - 1
                ? 'border-[#d6cdbc] text-[#7c7265] bg-[#faf6ed]/50 cursor-not-allowed opacity-50'
                : 'border-[#1f1c18] text-[#faf6ed] bg-[#1f1c18] hover:bg-[#36312b] cursor-pointer active:scale-95'
            }`}
          >
            <span>Sonraki Belge</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      )}

      {/* Direct Envelope Advancement, Turn Handoff & Navigation Buttons */}
      <div className="pt-2 space-y-2">
        {currentEnvelope < effectiveUnlocked ? (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                soundManager.playKeyClick();
                if (onSelectEnvelope) onSelectEnvelope(effectiveUnlocked);
              }}
              className="w-full py-3.5 bg-[#8b1e1e] hover:bg-[#701616] text-[#faf6ed] font-bold rounded-sm text-xs sm:text-sm transition-all shadow-[0_2px_12px_rgba(31,28,24,0.07)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>← Arşivden Çık: Güncel Açık Zarfa Dön (Zarf {effectiveUnlocked})</span>
              <ArrowRight className="w-4 h-4 text-[#faf6ed]" />
            </button>
            {effectiveUnlocked >= totalEnvelopes && (
              <button
                type="button"
                onClick={onGoToAccusation}
                className="w-full py-3 bg-[#fffdf8] hover:bg-[#d6cdbc] border border-[#c8bfae] text-[#4a443c] font-medium rounded-sm text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4 text-[#8b1e1e]" />
                <span>Final Suçlama ve Test Aşamasına Doğrudan Geç &rarr;</span>
              </button>
            )}
          </div>
        ) : !isSoloMode && nextInspector && onPassTurn && !isEnvelopeCompleted ? (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                soundManager.playKeyClick();
                onPassTurn();
              }}
              className="w-full py-3.5 bg-[#1f1c18] hover:bg-[#36312b] text-[#faf6ed] font-bold rounded-sm text-xs sm:text-sm transition-all shadow-[0_2px_12px_rgba(31,28,24,0.07)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Belgelerimi İnceledim — Cihazı {nextInspector.name} Adlı Dedektife Devret</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundManager.playSuccessSound();
                if (effectiveUnlocked < totalEnvelopes && onAdvanceEnvelope) {
                  onAdvanceEnvelope();
                } else {
                  onGoToAccusation();
                }
              }}
              className="w-full py-2.5 bg-[#faf6ed] hover:bg-[#ebe5d8] border border-[#c8bfae] text-[#575046] font-medium rounded-sm text-xs transition-all cursor-pointer"
            >
              {effectiveUnlocked < totalEnvelopes
                ? `Sıra Devrini Atla ve Zarf ${effectiveUnlocked + 1}’i Aç`
                : 'Sıra Devrini Atla ve Suçlamaya Geç'}
            </button>
          </div>
        ) : effectiveUnlocked < totalEnvelopes ? (
          <button
            type="button"
            onClick={() => {
              soundManager.playSuccessSound();
              if (onAdvanceEnvelope) onAdvanceEnvelope();
            }}
            className="w-full py-3.5 bg-[#fffdf8] hover:bg-[#ebe5d8] border-2 border-[#8b1e1e]/70 hover:border-[#8b1e1e] text-[#8b1e1e] font-bold rounded-sm text-xs sm:text-sm transition-all shadow-[0_2px_12px_rgba(31,28,24,0.07)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>✓ Zarf {effectiveUnlocked} İncelendi — Zarf {effectiveUnlocked + 1}’i Aç</span>
            <ArrowRight className="w-4 h-4 text-[#8b1e1e]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onGoToAccusation}
            className="w-full py-3.5 bg-[#276749] hover:bg-[#1e4e38] text-white font-bold rounded-sm text-xs sm:text-sm transition-all shadow-[0_2px_12px_rgba(31,28,24,0.07)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>✓ Son Zarf ({totalEnvelopes}) Tamamlandı — Final Suçlama ve Test Aşamasına Geç &rarr;</span>
          </button>
        )}
        <p className="text-[11px] text-[#575046] text-center font-typewriter">
          * İstediğiniz zaman üst bardaki Z1–Z{totalEnvelopes} butonlarından önceki zarflara dönebilirsiniz.
        </p>
      </div>

      {/* Forensic Photo Zoom Lightbox Modal */}
      {isPhotoModalOpen && activeEvidence && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeEvidence.title}
          onClick={() => setIsPhotoModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[90vh] flex flex-col items-center bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-3 sm:p-4 shadow-[0_2px_12px_rgba(31,28,24,0.07)] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setIsPhotoModalOpen(false)}
              aria-label="Görseli kapat"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 text-[#575046] hover:text-[#1f1c18] bg-[#fffdf8]/90 hover:bg-[#d6cdbc] border border-[#d6cdbc] rounded-sm transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="overflow-hidden rounded-sm w-full flex items-center justify-center bg-black">
              <img
                src={activeEvidence.mediaUrl || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80'}
                alt={activeEvidence.title}
                className="max-h-[70vh] sm:max-h-[75vh] w-auto max-w-full object-contain rounded-sm"
              />
            </div>
            <div className="w-full pt-3 px-1 sm:px-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-xs text-[#575046]">
              <span className="font-typewriter text-[#8b1e1e] font-bold uppercase tracking-wider shrink-0">
                [DELİL İNCELEME - BÜYÜTÜLMÜŞ GÖRÜNTÜ]
              </span>
              <span className="font-typewriter text-[#1f1c18] break-words min-w-0">
                {activeEvidence.mediaCaption || activeEvidence.title}
              </span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
