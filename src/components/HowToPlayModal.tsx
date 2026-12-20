/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, FolderOpen, Gavel, Users, X } from 'lucide-react';
import { soundManager } from '../utils/audioEffects';

interface HowToPlayModalProps {
  onClose: () => void;
}

const GUIDE_STEPS = [
  {
    id: 0,
    pill: '01 · Masa',
    tag: 'ADIM 1 / 3 · KURULUM',
    title: 'Masayı Kur & Rolleri Dağıt',
    icon: Users,
    accentClass: 'bg-[#1f1c18] text-[#faf6ed]',
    summary:
      'Tek cihazdan sırayla geçirerek (pass-and-play) veya herkes kendi telefonundan Online Masa ile 1–6 kişi oynayabilirsiniz.',
    bullets: [
      'Her oyuncu farklı bir uzmanlık rolü üstlenir (Adli Tıp, Kripto, Profilleme, Saha vb.).',
      'Solo modda tüm departman belgeleri tek ekranda açılır.',
      'Online odada önemli gördüğünüz delili "Masayla Paylaş" butonuyla ortak panoya iğneleyebilirsiniz.',
    ],
  },
  {
    id: 1,
    pill: '02 · Zarf & Notlar',
    tag: 'ADIM 2 / 3 · İNCELEME',
    title: 'Belgeleri İncele, Çelişkileri İşaretle',
    icon: FolderOpen,
    accentClass: 'bg-[#8b1e1e] text-[#faf6ed]',
    summary:
      'Belgeler Belge 1 → Belge 2 şeklinde tek odaklı açılır. Bulguları sesli veya yazılı tartışarak zarf kilidine hazırlanın.',
    bullets: [
      'Sağdaki "Notlar" çekmecesinde şüphelileri işaretleyebilir ve "Zaman Çizelgesi" sekmesinden olay sırasını görebilirsiniz.',
      'Zarf sonundaki mühür sorularında uzmanlığınıza özel "Rol İpucu" kutusunu kullanın.',
      'Daha zor bir deneyim için "Saf Belge Modu" ile özet kutularını gizleyip yalnızca ham tutanakları okuyabilirsiniz.',
    ],
  },
  {
    id: 2,
    pill: '03 · Suçlama',
    tag: 'ADIM 3 / 3 · KARAR',
    title: 'Oyla, İkna Et & Katili Yakala',
    icon: Gavel,
    accentClass: 'bg-[#276749] text-[#faf6ed]',
    summary:
      'Tüm zarflar tamamlandığında her dedektif kendi sınavını yanıtlar; katili, motifi ve kilit delili seçer.',
    bullets: [
      'Masa kararı çoğunluk oyuyla belirlenir: çoğunluk doğru faili bulursa dava çözülür.',
      'Oylar farklı şüphelilere bölünürse 120 saniyelik ihtilaf & ikna sayacı başlar.',
      'Dikkat: Eşitlik bozulmazsa çoğunluk sağlanamadığı için fail elinizden kaçar.',
    ],
  },
] as const;

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const current = GUIDE_STEPS[stepIndex];
  const StepIcon = current.icon;
  const isLastStep = stepIndex === GUIDE_STEPS.length - 1;

  const handleDismiss = () => {
    soundManager.playKeyClick();
    try {
      localStorage.setItem('suc_dosyasi_seen_guide_v1', '1');
    } catch {
      // ignore storage errors
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1f1c18]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md paper-sheet rounded-sm border border-[#1f1c18] p-5 sm:p-6 relative font-typewriter">
        <button
          type="button"
          onClick={handleDismiss}
          className="absolute top-3 right-3 text-[#7c7265] hover:text-[#1f1c18] p-1 cursor-pointer"
          aria-label="Kapat"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#8b1e1e] font-bold">
          <BookOpen className="w-3.5 h-3.5" />
          <span>SUÇ DOSYASI · 60 SN REHBER</span>
        </div>

        {/* Step selector pills */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {GUIDE_STEPS.map((step, idx) => (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                soundManager.playKeyClick();
                setStepIndex(idx);
              }}
              aria-pressed={idx === stepIndex}
              className={`px-2 py-1.5 rounded-sm border text-[10px] font-bold transition-colors cursor-pointer ${
                idx === stepIndex
                  ? 'bg-[#1f1c18] text-[#faf6ed] border-[#1f1c18]'
                  : 'bg-[#fffdf8] text-[#575046] border-[#d6cdbc] hover:border-[#1f1c18]'
              }`}
            >
              {step.pill}
            </button>
          ))}
        </div>

        <div className="mt-4 p-4 bg-[#fffdf8] border border-[#d6cdbc] rounded-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-sm flex items-center justify-center shrink-0 ${current.accentClass}`}>
              <StepIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-[#7c7265] uppercase tracking-wider block">
                {current.tag}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-[#1f1c18] leading-snug">
                {current.title}
              </h3>
            </div>
          </div>

          <p className="text-xs text-[#4a443c] leading-relaxed">
            {current.summary}
          </p>

          <ul className="space-y-1.5 text-[11px] text-[#575046] leading-relaxed border-t border-dashed border-[#d6cdbc] pt-2.5">
            {current.bullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-[#8b1e1e] font-bold shrink-0">•</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={() => {
                soundManager.playKeyClick();
                setStepIndex((prev) => Math.max(0, prev - 1));
              }}
              className="px-3.5 py-2.5 bg-[#faf6ed] hover:bg-[#ebe5d8] text-[#1f1c18] border border-[#c8bfae] font-bold text-xs rounded-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Geri</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDismiss}
              className="px-3 py-2 text-[11px] text-[#7c7265] hover:text-[#1f1c18] underline-offset-4 hover:underline cursor-pointer"
            >
              Atla
            </button>
          )}

          {!isLastStep ? (
            <button
              type="button"
              onClick={() => {
                soundManager.playKeyClick();
                setStepIndex((prev) => Math.min(GUIDE_STEPS.length - 1, prev + 1));
              }}
              className="px-5 py-2.5 bg-[#1f1c18] hover:bg-[#36312b] text-[#faf6ed] font-bold text-xs uppercase tracking-wider rounded-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Sonraki</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDismiss}
              className="px-5 py-2.5 bg-[#8b1e1e] hover:bg-[#701616] text-[#faf6ed] font-bold text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
            >
              Anladım, Masaya Geç
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
