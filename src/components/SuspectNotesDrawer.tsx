/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  FileText,
  NotebookPen,
  Trash2,
  X,
} from 'lucide-react';
import { EvidenceItem, Suspect } from '../types';
import { soundManager } from '../utils/audioEffects';
import {
  GENERAL_NOTE_KEY,
  ScenarioNotes,
  SuspectNoteStatus,
  applyScenarioNoteUpdate,
  countActiveNotes,
  getNoteEntry,
  loadScenarioNotes,
  persistScenarioNotes,
} from '../utils/suspectNotes';

export interface SuspectNotesDrawerProps {
  scenarioId: string;
  suspects: Suspect[];
  evidenceList?: EvidenceItem[];
  unlockedEnvelope?: number;
}

interface StatusConfig {
  value: SuspectNoteStatus;
  label: string;
  pillClass: string;
  chipActiveClass: string;
}

const STATUS_OPTIONS: StatusConfig[] = [
  {
    value: 'neutral',
    label: 'Belirsiz',
    pillClass: 'bg-[#ebe5d8] text-[#575046] border border-[#c8bfae]',
    chipActiveClass: 'bg-[#1f1c18] text-[#faf6ed] border-[#1f1c18]',
  },
  {
    value: 'suspect',
    label: 'Şüpheli',
    pillClass: 'bg-[#f5ebd6] text-[#6b3e11] border border-[#b7791f]/50',
    chipActiveClass: 'bg-[#b7791f] text-[#fffdf8] border-[#8c5a12]',
  },
  {
    value: 'contradiction',
    label: 'Çelişki',
    pillClass: 'bg-[#8b1e1e] text-[#faf6ed] border border-[#701616]',
    chipActiveClass: 'bg-[#8b1e1e] text-[#faf6ed] border-[#701616]',
  },
  {
    value: 'cleared',
    label: 'Temiz',
    pillClass: 'bg-[#f0f7f2] text-[#276749] border border-[#276749]/45',
    chipActiveClass: 'bg-[#276749] text-[#faf6ed] border-[#1e4e38]',
  },
];

const STATUS_BY_VALUE: Record<SuspectNoteStatus, StatusConfig> = STATUS_OPTIONS.reduce(
  (acc, item) => {
    acc[item.value] = item;
    return acc;
  },
  {} as Record<SuspectNoteStatus, StatusConfig>
);

function getInitials(suspect: Suspect): string {
  if (suspect.photoPlaceholder?.initials) {
    return suspect.photoPlaceholder.initials;
  }
  const parts = suspect.name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

const SuspectAvatar: React.FC<{ suspect: Suspect; size?: 'sm' | 'md' }> = ({
  suspect,
  size = 'sm',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [suspect.photoUrl]);

  const sizeClass = size === 'md' ? 'w-11 h-11 text-sm' : 'w-10 h-10 text-xs';

  if (suspect.photoUrl && !imgFailed) {
    return (
      <img
        src={suspect.photoUrl}
        alt={suspect.name}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-sm object-cover border border-[#c8bfae] shrink-0 bg-[#ebe5d8]`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-sm border border-[#c8bfae] bg-[#ebe5d8] text-[#1f1c18] font-typewriter font-bold flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      {getInitials(suspect)}
    </div>
  );
};

export const SuspectNotesDrawer: React.FC<SuspectNotesDrawerProps> = ({
  scenarioId,
  suspects,
  evidenceList = [],
  unlockedEnvelope,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<'notes' | 'timeline'>('notes');
  const [notes, setNotes] = useState<ScenarioNotes>(() => loadScenarioNotes(scenarioId));

  useEffect(() => {
    setNotes(loadScenarioNotes(scenarioId));
    setFocusedId(null);
    setDrawerTab('notes');
  }, [scenarioId]);

  const timelineItems = useMemo(() => {
    const maxEnv = unlockedEnvelope ?? 99;
    return evidenceList
      .map((ev, index) => ({ ev, index }))
      .filter(({ ev }) => ev.envelope <= maxEnv)
      .sort((a, b) => a.ev.envelope - b.ev.envelope || a.index - b.index)
      .map(({ ev }) => ev);
  }, [evidenceList, unlockedEnvelope]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const validIds = useMemo(
    () => [...suspects.map((s) => s.id), GENERAL_NOTE_KEY],
    [suspects]
  );

  const activeCount = useMemo(
    () => countActiveNotes(notes, validIds),
    [notes, validIds]
  );

  const focusedSuspect = useMemo(
    () =>
      focusedId && focusedId !== GENERAL_NOTE_KEY
        ? suspects.find((s) => s.id === focusedId) || null
        : null,
    [focusedId, suspects]
  );

  const isGeneralFocused = focusedId === GENERAL_NOTE_KEY;
  const activeFocusedId = focusedSuspect ? focusedSuspect.id : isGeneralFocused ? GENERAL_NOTE_KEY : null;

  const updateNote = (
    entryId: string,
    patch: { text?: string; status?: SuspectNoteStatus }
  ) => {
    setNotes((prev) => {
      const next = applyScenarioNoteUpdate(prev, entryId, patch);
      persistScenarioNotes(scenarioId, next);
      return next;
    });
  };

  const handleOpen = () => {
    soundManager.playKeyClick();
    setIsOpen(true);
  };

  const handleClose = () => {
    soundManager.playKeyClick();
    setIsOpen(false);
  };

  const handleSaveAndClose = () => {
    soundManager.playKeyClick();
    persistScenarioNotes(scenarioId, notes);
    setIsOpen(false);
    setFocusedId(null);
  };

  const handleSelectCard = (cardId: string) => {
    soundManager.playKeyClick();
    setFocusedId(cardId);
  };

  const handleBackToDeck = () => {
    soundManager.playKeyClick();
    setFocusedId(null);
  };

  const focusedEntry = activeFocusedId ? getNoteEntry(notes, activeFocusedId) : null;

  return (
    <>
      {/* Collapsed Trigger Pill (Mobile Bottom-Right Pill / Desktop Right-Edge Tab) */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Şüpheli Not Kartlarını Aç"
        aria-expanded={isOpen}
        className={`fixed bottom-3 right-3 sm:bottom-auto sm:right-0 sm:top-[42%] sm:-translate-y-1/2 z-40 flex flex-row sm:flex-col items-center gap-1.5 px-3 py-2 sm:px-2.5 sm:py-3 bg-[#faf6ed] hover:bg-[#fffdf8] text-[#1f1c18] border border-[#1f1c18] sm:border-r-0 rounded-sm sm:rounded-r-none sm:rounded-l-sm shadow-[0_4px_16px_rgba(31,28,24,0.22)] sm:shadow-[-3px_2px_12px_rgba(31,28,24,0.16)] font-typewriter transition-all duration-200 cursor-pointer ${
          isOpen
            ? 'opacity-0 translate-y-4 sm:translate-y-0 sm:translate-x-full pointer-events-none'
            : 'opacity-100 translate-y-0 sm:translate-x-0'
        }`}
      >
        <NotebookPen className="w-4 h-4 text-[#8b1e1e] shrink-0" />
        <span className="text-[11px] sm:text-[10px] font-bold tracking-tight leading-none">
          Notlar
        </span>
        <span className="hidden sm:block text-[9px] text-[#575046] leading-tight text-center max-w-[60px]">
          Şüpheli Kartları
        </span>
        <span
          className={`min-w-[20px] h-5 px-1.5 rounded-sm text-[10px] font-bold flex items-center justify-center ${
            activeCount > 0
              ? 'bg-[#8b1e1e] text-[#faf6ed]'
              : 'bg-[#ebe5d8] text-[#575046] border border-[#d6cdbc]'
          }`}
        >
          {activeCount}
        </span>
      </button>

      {/* Backdrop */}
      <div
        onClick={handleClose}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-[#1f1c18]/55 backdrop-blur-[1px] transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Responsive Archival Drawer (Mobile Bottom Sheet / Desktop Right Drawer) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Şüpheli Not Kartları"
        aria-hidden={!isOpen}
        className={`fixed z-50 inset-x-0 bottom-0 max-h-[82vh] rounded-t-sm border-t-2 border-[#1f1c18] sm:inset-y-0 sm:right-0 sm:left-auto sm:bottom-auto sm:max-h-none sm:h-full sm:w-full sm:max-w-md sm:rounded-t-none sm:rounded-l-sm sm:border-t-0 sm:border-l-2 bg-[#ebe5d8] text-[#1f1c18] font-typewriter flex flex-col shadow-[0_-8px_28px_rgba(31,28,24,0.28)] sm:shadow-[-8px_0_32px_rgba(31,28,24,0.25)] transition-all duration-200 ease-out ${
          isOpen
            ? 'translate-y-0 sm:translate-x-0 visible'
            : 'translate-y-full sm:translate-y-0 sm:translate-x-full invisible pointer-events-none'
        }`}
      >
        {/* Mobile Sheet Grip */}
        <div className="sm:hidden pt-2 pb-0.5 flex justify-center shrink-0">
          <div className="w-10 h-1 rounded-full bg-[#c8bfae]" />
        </div>

        {/* Drawer Header */}
        <div className="px-4 py-3 border-b border-[#d6cdbc] bg-[#faf6ed] flex items-center justify-between gap-3 shrink-0 sm:rounded-tl-sm">
          {activeFocusedId ? (
            <button
              type="button"
              onClick={handleBackToDeck}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1f1c18] hover:text-[#8b1e1e] transition-colors cursor-pointer py-1 pr-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tüm Kartlar</span>
            </button>
          ) : (
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#8b1e1e] font-bold block">
                SORUŞTURMA DEFTERİ
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-[#1f1c18]">
                  Şüpheli Not Kartları
                </h2>
                <span className="text-[10px] px-1.5 py-0.5 rounded-sm bg-[#ebe5d8] border border-[#c8bfae] text-[#575046] font-bold">
                  {activeCount} aktif
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleClose}
            aria-label="Not kartlarını kapat"
            className="p-1.5 rounded-sm text-[#575046] hover:text-[#1f1c18] hover:bg-[#ebe5d8] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        {!activeFocusedId ? (
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-2.5">
            {evidenceList.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5 pb-1">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playKeyClick();
                    setDrawerTab('notes');
                  }}
                  aria-pressed={drawerTab === 'notes'}
                  className={`px-2.5 py-2 rounded-sm border text-xs font-bold transition-colors cursor-pointer ${
                    drawerTab === 'notes'
                      ? 'bg-[#1f1c18] text-[#faf6ed] border-[#1f1c18]'
                      : 'bg-[#faf6ed] text-[#575046] border-[#c8bfae] hover:border-[#1f1c18] hover:text-[#1f1c18]'
                  }`}
                >
                  Şüpheli Kartları
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playKeyClick();
                    setDrawerTab('timeline');
                  }}
                  aria-pressed={drawerTab === 'timeline'}
                  className={`px-2.5 py-2 rounded-sm border text-xs font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                    drawerTab === 'timeline'
                      ? 'bg-[#1f1c18] text-[#faf6ed] border-[#1f1c18]'
                      : 'bg-[#faf6ed] text-[#575046] border-[#c8bfae] hover:border-[#1f1c18] hover:text-[#1f1c18]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Zaman Çizelgesi</span>
                </button>
              </div>
            )}

            {drawerTab === 'timeline' && evidenceList.length > 0 ? (
              timelineItems.length > 0 ? (
                <div className="relative pl-5 space-y-3 pt-1 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-px before:bg-[#c8bfae]">
                  {timelineItems.map((ev) => (
                    <div key={ev.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[18px] top-2.5 w-2.5 h-2.5 rounded-full bg-[#8b1e1e] border border-[#faf6ed]"
                      />
                      <div className="bg-[#faf6ed] border border-[#d6cdbc] rounded-sm p-3 shadow-[0_2px_8px_rgba(31,28,24,0.05)] space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-bold">
                          <span className="px-1.5 py-0.5 rounded-sm bg-[#8b1e1e]/10 border border-[#8b1e1e]/30 text-[#8b1e1e]">
                            Z{ev.envelope}
                          </span>
                          {ev.metadata?.date && (
                            <span className="text-[#7c7265]">{ev.metadata.date}</span>
                          )}
                        </div>
                        <p className="text-xs font-bold text-[#1f1c18] leading-snug break-words">
                          {ev.title}
                        </p>
                        <p className="text-[11px] text-[#575046] leading-relaxed break-words">
                          {ev.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-[#faf6ed] border border-dashed border-[#c8bfae] rounded-sm text-center text-xs text-[#575046]">
                  Açılan zarflarda henüz kronolojik delil bulunmuyor.
                </div>
              )
            ) : (
              <>
            {/* Deck View */}
            {suspects.map((suspect) => {
              const entry = getNoteEntry(notes, suspect.id);
              const hasText = entry.text.trim().length > 0;
              const statusMeta = STATUS_BY_VALUE[entry.status];

              return (
                <button
                  key={suspect.id}
                  type="button"
                  onClick={() => handleSelectCard(suspect.id)}
                  className="w-full text-left bg-[#faf6ed] hover:bg-[#fffdf8] border border-[#d6cdbc] hover:border-[#1f1c18] rounded-sm p-3 shadow-[0_2px_8px_rgba(31,28,24,0.06)] transition-colors cursor-pointer flex items-start gap-3"
                >
                  <SuspectAvatar suspect={suspect} size="sm" />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#1f1c18] break-words leading-snug">
                          {suspect.name}
                        </p>
                        <p className="text-xs text-[#575046] break-words leading-snug mt-0.5">
                          {suspect.title}
                        </p>
                      </div>

                      {entry.status !== 'neutral' && (
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wide ${statusMeta.pillClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      )}
                    </div>

                    <p
                      className={`mt-2 text-xs truncate ${
                        hasText ? 'text-[#1f1c18]' : 'text-[#7c7265] italic'
                      }`}
                    >
                      {hasText ? entry.text.trim() : 'Not eklemek için kartı açın...'}
                    </p>
                  </div>
                </button>
              );
            })}

            {/* General Case Notes Card */}
            {(() => {
              const generalEntry = getNoteEntry(notes, GENERAL_NOTE_KEY);
              const hasGeneralText = generalEntry.text.trim().length > 0;

              return (
                <button
                  type="button"
                  onClick={() => handleSelectCard(GENERAL_NOTE_KEY)}
                  className="w-full text-left bg-[#fffdf8] hover:bg-[#faf6ed] border border-dashed border-[#8c8273] hover:border-[#1f1c18] rounded-sm p-3 shadow-[0_2px_8px_rgba(31,28,24,0.05)] transition-colors cursor-pointer flex items-start gap-3"
                >
                  <div className="w-10 h-10 rounded-sm border border-[#c8bfae] bg-[#ebe5d8] text-[#8b1e1e] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1f1c18] break-words leading-snug">
                        Genel Vaka Notları
                      </p>
                      {hasGeneralText && (
                        <span className="shrink-0 px-1.5 py-0.5 rounded-sm text-[10px] font-bold bg-[#ebe5d8] text-[#1f1c18] border border-[#c8bfae]">
                          Kayıtlı
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#575046] break-words leading-snug mt-0.5">
                      Zaman çizelgesi, ortak çelişkiler &amp; hipotezler
                    </p>
                    <p
                      className={`mt-2 text-xs truncate ${
                        hasGeneralText ? 'text-[#1f1c18]' : 'text-[#7c7265] italic'
                      }`}
                    >
                      {hasGeneralText
                        ? generalEntry.text.trim()
                        : 'Genel dava notu eklemek için dokunun...'}
                    </p>
                  </div>
                </button>
              );
            })()}
              </>
            )}
          </div>
        ) : (
          /* Focused Card View */
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 flex flex-col gap-3">
            <div className="bg-[#faf6ed] border border-[#d6cdbc] rounded-sm p-3.5 sm:p-4 shadow-[0_2px_12px_rgba(31,28,24,0.07)] space-y-3.5">
              {focusedSuspect ? (
                <>
                  {/* Suspect Identity */}
                  <div className="flex items-start gap-3 pb-3 border-b border-dashed border-[#d6cdbc]">
                    <SuspectAvatar suspect={focusedSuspect} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-bold text-[#1f1c18] break-words leading-snug">
                        {focusedSuspect.name}
                      </h3>
                      <p className="text-xs text-[#575046] break-words leading-snug mt-0.5">
                        {focusedSuspect.title}
                      </p>
                      {focusedSuspect.relation && (
                        <p className="text-[11px] text-[#7c7265] break-words leading-snug mt-0.5">
                          {focusedSuspect.relation}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 4 Status Chips */}
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#7c7265] font-bold block mb-1.5">
                      Şüphe Durumu
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {STATUS_OPTIONS.map((opt) => {
                        const isSelected = focusedEntry?.status === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              soundManager.playKeyClick();
                              updateNote(focusedSuspect.id, { status: opt.value });
                            }}
                            aria-pressed={isSelected}
                            className={`px-2.5 py-1.5 rounded-sm text-xs font-bold border transition-colors cursor-pointer text-center ${
                              isSelected
                                ? opt.chipActiveClass
                                : 'bg-[#fffdf8] text-[#575046] border-[#c8bfae] hover:border-[#1f1c18] hover:text-[#1f1c18]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                /* General Case Notes Header */
                <div className="flex items-start gap-3 pb-3 border-b border-dashed border-[#d6cdbc]">
                  <div className="w-11 h-11 rounded-sm border border-[#c8bfae] bg-[#ebe5d8] text-[#8b1e1e] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm sm:text-base font-bold text-[#1f1c18] break-words leading-snug">
                      Genel Vaka Notları
                    </h3>
                    <p className="text-xs text-[#575046] break-words leading-snug mt-0.5">
                      Zaman çizelgesi, ortak çelişkiler, kilit deliller ve nihai hipotezleriniz
                    </p>
                  </div>
                </div>
              )}

              {/* Auto-saving Note Textarea (16px on mobile to prevent iOS Safari auto-zoom) */}
              <div>
                <label
                  htmlFor={`suspect-note-textarea-${activeFocusedId}`}
                  className="text-[10px] uppercase tracking-wider text-[#7c7265] font-bold block mb-1.5"
                >
                  Soruşturma Notu
                </label>
                <textarea
                  id={`suspect-note-textarea-${activeFocusedId}`}
                  value={focusedEntry?.text || ''}
                  onChange={(e) =>
                    updateNote(activeFocusedId, { text: e.target.value })
                  }
                  placeholder={
                    focusedSuspect
                      ? `${focusedSuspect.name} hakkında alibi çelişkileri, zaman dilimleri veya şüpheli ifadeler...`
                      : 'Zarf bulgularını, saatleri ve olay örgüsünü buraya not edin...'
                  }
                  className="w-full min-h-[180px] sm:min-h-[220px] p-3 bg-[#fffdf8] border border-[#c8bfae] focus:border-[#1f1c18] focus:outline-none rounded-sm text-base sm:text-sm leading-relaxed text-[#1f1c18] placeholder:text-[#7c7265] font-typewriter resize-y"
                />

                <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                  {focusedEntry && focusedEntry.updatedAt > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[#276749] font-semibold">
                      <Check className="w-3.5 h-3.5" />
                      <span>Otomatik kaydedildi</span>
                    </span>
                  ) : (
                    <span className="text-[#7c7265]">
                      Notlar bu cihazda otomatik saklanır
                    </span>
                  )}

                  {focusedEntry &&
                    (focusedEntry.text.length > 0 || focusedEntry.status !== 'neutral') && (
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playKeyClick();
                          updateNote(activeFocusedId, { text: '', status: 'neutral' });
                        }}
                        className="inline-flex items-center gap-1 text-[#8b1e1e] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Kartı Temizle</span>
                      </button>
                    )}
                </div>
              </div>
            </div>

            {/* Footer Save & Tuck Back Action */}
            <div className="pt-1 pb-1 mt-auto">
              <button
                type="button"
                onClick={handleSaveAndClose}
                className="w-full py-3 px-4 bg-[#1f1c18] hover:bg-[#36312b] text-[#faf6ed] font-bold rounded-sm text-xs sm:text-sm font-typewriter transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-[0_2px_10px_rgba(31,28,24,0.14)]"
              >
                <Check className="w-4 h-4" />
                <span>Kaydet &amp; Kapat</span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
