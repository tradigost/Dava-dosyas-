/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { CaseScenario, Player, Suspect } from '../types';
import { soundManager } from '../utils/audioEffects';
import { Play } from 'lucide-react';

interface BriefingViewProps {
  scenario: CaseScenario;
  isHost: boolean;
  hostName: string;
  firstInspector: Player;
  onFinishBriefing: () => void;
}

function getSuspectInitials(suspect: Suspect): string {
  if (suspect.photoPlaceholder?.initials) {
    return suspect.photoPlaceholder.initials;
  }
  const parts = suspect.name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

const BriefingSuspectAvatar: React.FC<{ suspect: Suspect }> = ({ suspect }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [suspect.photoUrl]);

  if (suspect.photoUrl && !imgFailed) {
    return (
      <img
        src={suspect.photoUrl}
        alt={suspect.name}
        onError={() => setImgFailed(true)}
        className="w-10 h-10 rounded-sm object-cover border border-[#c8bfae] shrink-0 bg-[#ebe5d8]"
      />
    );
  }

  return (
    <div
      className={`w-10 h-10 rounded-sm border border-[#c8bfae] font-typewriter font-bold text-xs flex items-center justify-center shrink-0 ${
        suspect.photoPlaceholder?.silhouetteStyle || 'bg-[#ebe5d8] text-[#1f1c18]'
      }`}
      aria-hidden="true"
    >
      {getSuspectInitials(suspect)}
    </div>
  );
};

const BriefingSuspectsGrid: React.FC<{ suspects: Suspect[] }> = ({ suspects }) => {
  if (!suspects || suspects.length === 0) return null;

  return (
    <div className="bg-[#faf6ed] border border-[#d6cdbc] rounded-sm p-4 sm:p-5 space-y-3 text-left">
      <div className="flex items-baseline justify-between gap-2 border-b border-dashed border-[#c8bfae] pb-2">
        <h3 className="text-[11px] font-typewriter uppercase tracking-[0.16em] text-[#1f1c18] font-bold">
          Dosyadaki Şüpheliler
        </h3>
        <span className="text-[11px] font-typewriter text-[#7c7265]">
          {suspects.length} şüpheli
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {suspects.map((suspect) => (
          <div
            key={suspect.id}
            className="flex items-center gap-2.5 bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-2.5 min-w-0"
          >
            <BriefingSuspectAvatar suspect={suspect} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#1f1c18] break-words leading-snug">
                {suspect.name}
              </p>
              <p className="text-[11px] text-[#575046] break-words leading-snug mt-0.5">
                {suspect.title}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BriefingView: React.FC<BriefingViewProps> = ({
  scenario,
  isHost,
  hostName,
  firstInspector,
  onFinishBriefing,
}) => {
  return (
    <div className="max-w-3xl mx-auto py-6 sm:py-10 px-3 sm:px-4">
      {isHost ? (
        /* Host View: Reads the case prologue aloud to the table */
        <div className="bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-4 sm:p-8 shadow-[0_2px_12px_rgba(31,28,24,0.08)] space-y-6 relative overflow-hidden">
          
          {/* Header Banner */}
          <div className="border-b border-[#1f1c18] pb-3">
            <div className="flex items-center gap-2 text-[#8b1e1e] text-xs font-typewriter font-bold uppercase tracking-widest mb-1.5">
              MASA ŞEFİ OLAY YERİ BRİFİNGİ
            </div>
            <h2 className="text-xl sm:text-3xl font-bold font-typewriter text-[#1f1c18] tracking-tight break-words">
              {scenario.title.toUpperCase()}
            </h2>
            <p className="text-sm text-[#575046] mt-1 break-words">
              {scenario.subtitle}
            </p>
          </div>

          {/* Attention Directive Box */}
          <div className="border-l-2 border-[#8b1e1e] bg-[#faf6ed] p-3 text-xs sm:text-sm text-[#1f1c18] leading-relaxed">
            📢 <strong>Masadaki Dedektiflerin Dikkatini Toplayın:</strong> Lütfen aşağıdaki olay yeri özetini masadaki arkadaşlarınıza <strong>yüksek sesle</strong> okuyun.
          </div>

          {/* Victim & Crime Scene Dossier Sheet */}
          <div className="bg-[#faf6ed] border border-[#d6cdbc] rounded-sm p-4 sm:p-5 space-y-4 text-xs sm:text-sm leading-relaxed">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-y border-dashed border-[#c8bfae] py-3">
              <div className="min-w-0">
                <span className="text-[10px] font-typewriter text-[#575046] uppercase block">Maktul:</span>
                <strong className="text-[#1f1c18] break-words">{scenario.victim.name} ({scenario.victim.age})</strong>
                <span className="text-[#4a443c] block text-[11px] break-words">{scenario.victim.title}</span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-typewriter text-[#575046] uppercase block">Olay Yeri & Tahmini Saat:</span>
                <span className="text-[#1f1c18] break-words">{scenario.victim.locationOfBody}</span>
                <span className="text-[#8b1e1e] block font-typewriter text-[11px] break-words">{scenario.victim.timeOfDeath}</span>
              </div>
            </div>

            {/* Narrative Story */}
            <div className="text-[#1f1c18] font-typewriter text-sm sm:text-base leading-relaxed space-y-3 break-words">
              <p>
                {scenario.synopsis}
              </p>
              <div className="pt-2 border-t border-[#c8bfae] text-xs text-[#4a443c] font-typewriter space-y-1">
                <p>
                  <strong className="text-[#1f1c18]">İlk Olay Yeri Tespiti:</strong> {scenario.victim.causeInitial}
                </p>
                <p>
                  <strong className="text-[#1f1c18]">Cesedin Bulunduğu Konum:</strong> {scenario.victim.locationOfBody}
                </p>
              </div>
            </div>
          </div>

          {/* Suspect Cast Grid */}
          <BriefingSuspectsGrid suspects={scenario.suspects} />

          {/* Transition Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                soundManager.playSuccessSound();
                onFinishBriefing();
              }}
              className="w-full py-3.5 sm:py-4 px-4 bg-[#1f1c18] hover:bg-[#36312b] text-[#faf6ed] font-bold rounded-sm uppercase tracking-wider text-xs sm:text-base transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer text-center"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>
                MASAYA SESLİ OKUDUM · 1. ZARFI BAŞLAT
              </span>
            </button>
            <p className="text-[11px] text-[#575046] text-center mt-2 font-typewriter">
              * Devam ettiğinizde 1. Zarf doğrudan {firstInspector.name}&apos;e teslim edilecektir.
            </p>
          </div>

        </div>
      ) : (
        /* Guest View: Shows logo & waiting status */
        <div className="bg-[#fffdf8] border border-[#d6cdbc] rounded-sm p-6 sm:p-12 text-center shadow-[0_2px_12px_rgba(31,28,24,0.08)] space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#8b1e1e]/10 border border-[#8b1e1e]/40 flex items-center justify-center mx-auto text-[#8b1e1e]">
            <Play className="w-8 h-8 text-[#8b1e1e]" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-typewriter uppercase tracking-widest text-[#8b1e1e] block">
              SUÇ DOSYASI · VAKA BRİFİNGİ
            </span>
            <h2 className="text-xl sm:text-2xl font-bold font-typewriter text-[#1f1c18] break-words">
              Masa Şefi ({hostName}) Olay Yeri Brifingini Okuyor...
            </h2>
            <p className="text-xs sm:text-sm text-[#4a443c] max-w-md mx-auto leading-relaxed">
              Lütfen masa şefinizin sesli anlatımını dinleyin. Olayın genel tablosu dinlendikten sonra 1. Zarf ilgili uzmanın telefonunda açılacaktır.
            </p>
          </div>

          {/* Suspect Cast Grid for Guests */}
          <BriefingSuspectsGrid suspects={scenario.suspects} />

        </div>
      )}
    </div>
  );
};
