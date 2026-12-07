/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Home, Volume2, VolumeX } from 'lucide-react';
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
  onBackToLobby?: () => void;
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
  isMuted = false,
  onToggleMute,
  onBackToLobby,
}) => {
  const [isConfirmingLobby, setIsConfirmingLobby] = useState(false);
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
      <div className="max-w-4xl mx-auto px-2.5 sm:px-4 py-2 flex items-center justify-between gap-1.5 sm:gap-3">
        
        {/* Left: Lobby Button + Detective Name & Role */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          {onBackToLobby && (
            <button
              type="button"
              onClick={() => setIsConfirmingLobby((prev) => !prev)}
              aria-expanded={isConfirmingLobby}
              aria-label="Lobiye Dön"
              title="Lobiye Dön"
              className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] sm:text-xs font-typewriter font-bold border transition-all cursor-pointer active:scale-95 ${
                isConfirmingLobby
                  ? 'bg-[#1f1c18] text-[#faf6ed] border-[#1f1c18]'
                  : 'bg-[#fffdf8] text-[#1f1c18] border-[#c8bfae] hover:border-[#1f1c18]'
              }`}
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span>Lobi</span>
            </button>
          )}
          <div className="w-2 h-2 rounded-full bg-[#8b1e1e] shrink-0 hidden sm:block" />
          <div className="truncate text-xs sm:text-sm min-w-0">
            <span className="font-bold text-[#1f1c18]">{activePlayer.name}</span>
            <span className="text-[#575046] mx-1.5 font-mono hidden sm:inline">·</span>
            <span className="text-[#575046] font-medium text-xs hidden sm:inline">
              {roleLabels[activePlayer.role] || activePlayer.role}
            </span>
          </div>
        </div>

        {/* Right: Envelope Switcher & Audio Mute */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <div className="flex items-center gap-1 sm:gap-1.5 max-w-[44vw] sm:max-w-none overflow-x-auto scrollbar-none py-0.5">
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
                  className={`shrink-0 whitespace-nowrap px-2 py-0.5 sm:px-2.5 sm:py-1 rounded text-[11px] sm:text-xs font-typewriter font-bold transition-all border ${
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

          {onToggleMute && (
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Sesi Aç' : 'Sesi Kapat'}
              title={isMuted ? 'Sesi Aç' : 'Sesi Kapat'}
              className={`shrink-0 inline-flex items-center justify-center p-1.5 rounded border transition-all cursor-pointer active:scale-95 ${
                isMuted
                  ? 'bg-[#ebe5d8] text-[#8b1e1e] border-[#c8bfae] hover:border-[#8b1e1e]'
                  : 'bg-[#fffdf8] text-[#1f1c18] border-[#c8bfae] hover:border-[#1f1c18]'
              }`}
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

      </div>

      {/* Slim Inline Lobby Confirmation Strip */}
      {onBackToLobby && isConfirmingLobby && (
        <div className="border-t border-[#d6cdbc] bg-[#ebe5d8]/95">
          <div className="max-w-4xl mx-auto px-2.5 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-typewriter">
            <span className="text-[#1f1c18] font-medium whitespace-normal leading-snug">
              Lobiye dön? Yerel ilerleme saklanır.
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsConfirmingLobby(false);
                  onBackToLobby();
                }}
                className="px-2.5 py-1 rounded bg-[#1f1c18] text-[#faf6ed] hover:bg-[#36312b] font-bold cursor-pointer active:scale-95 transition-all"
              >
                Lobiye Dön
              </button>
              <button
                type="button"
                onClick={() => setIsConfirmingLobby(false)}
                className="px-2 py-1 rounded border border-[#c8bfae] bg-[#fffdf8] text-[#575046] hover:text-[#1f1c18] cursor-pointer active:scale-95 transition-all"
              >
                İptal
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
