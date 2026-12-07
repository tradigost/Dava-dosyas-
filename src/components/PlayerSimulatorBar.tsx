/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Player, EnvelopeNumber } from '../types';
import { DetectiveProfile } from '../services/firebase';

interface PlayerSimulatorBarProps {
  players: Player[];
  activePlayerId: string;
  onSelectPlayer?: (id: string) => void;
  currentEnvelope: EnvelopeNumber;
  unlockedEnvelope?: number;
  totalEnvelopes?: number;
  onSelectEnvelope?: (envNum: number) => void;
  unreadCountByPlayer?: Record<string, number>;
  isMuted?: boolean;
  onToggleMute?: () => void;
  onlineRoomCode?: string | null;
  currentUser?: DetectiveProfile | null;
  onOpenOnlineModal?: () => void;
}

export const PlayerSimulatorBar: React.FC<PlayerSimulatorBarProps> = ({
  players,
  activePlayerId,
  currentEnvelope,
  unlockedEnvelope,
  totalEnvelopes = 3,
  onSelectEnvelope,
}) => {
  const activePlayer = players.find((p) => p.id === activePlayerId) || players[0];
  const maxUnlocked = unlockedEnvelope !== undefined ? unlockedEnvelope : currentEnvelope;

  const roleLabels: Record<string, string> = {
    forensics: 'Adli Tıp & Kripto',
    cryptology: 'Kriptoloji',
    profiler: 'Profilleme & Sorgu',
    field: 'Saha Ajanı',
    ballistics: 'Kriminalistik',
    archive: 'Arşiv',
  };

  return (
    <header className="sticky top-0 z-40 bg-[#faf6ed]/95 backdrop-blur border-b border-[#d6cdbc] shadow-md">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-2 sm:gap-3">
        
        {/* Left: Detective Name & Role */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="w-2 h-2 rounded-full bg-[#8b1e1e] shrink-0" />
          <div className="truncate text-xs sm:text-sm min-w-0">
            <span className="font-bold text-[#1f1c18]">{activePlayer.name}</span>
            <span className="text-[#575046] mx-1.5 font-mono">·</span>
            <span className="text-[#575046] font-medium text-xs">
              {roleLabels[activePlayer.role] || activePlayer.role}
            </span>
          </div>
        </div>

        {/* Right: Envelope Switcher & History Navigation Chips */}
        <div className="flex items-center gap-1.5 shrink-0 max-w-[56vw] sm:max-w-none overflow-x-auto scrollbar-none py-0.5">
          {Array.from({ length: totalEnvelopes }).map((_, idx) => {
            const envNum = idx + 1;
            const isUnlocked = envNum <= maxUnlocked;
            const isViewing = envNum === currentEnvelope;

            return (
              <button
                key={envNum}
                type="button"
                disabled={!isUnlocked}
                onClick={() => {
                  if (isUnlocked && onSelectEnvelope) {
                    onSelectEnvelope(envNum);
                  }
                }}
                className={`shrink-0 whitespace-nowrap px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] sm:text-xs font-typewriter font-bold transition-all border ${
                  isViewing
                    ? 'bg-[#1f1c18] text-[#faf6ed] border-[#1f1c18] shadow ring-1 ring-[#1f1c18]/40 cursor-default'
                    : isUnlocked
                    ? 'bg-[#fffdf8] border-[#c8bfae] text-[#1f1c18] hover:border-[#1f1c18] cursor-pointer active:scale-95'
                    : 'bg-[#ebe5d8] border-[#d6cdbc] text-[#7c7265] cursor-not-allowed opacity-60'
                }`}
                title={
                  isViewing
                    ? `Zarf ${envNum} (Şu an inceleniyor)`
                    : isUnlocked
                    ? `Zarf ${envNum} Dosyalarına Dön`
                    : `Zarf ${envNum} Kilitli`
                }
              >
                <span>Z{envNum}</span>
                {!isUnlocked && <span className="ml-0.5 text-[9px]">🔒</span>}
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};
