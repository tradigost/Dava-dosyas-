/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  FileText,
  Headphones,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { soundManager } from '../utils/audioEffects';

const SPEED_STEPS = [1, 1.25, 1.5, 0.75] as const;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface ArchiveAudioPlayerProps {
  src: string;
  label: string;
  caption?: string;
  transcript?: string;
}

export const ArchiveAudioPlayer: React.FC<ArchiveAudioPlayerProps> = ({
  src,
  label,
  caption,
  transcript,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);

  const playbackRate = SPEED_STEPS[speedIndex];

  useEffect(() => {
    setIsPlaying(false);
    setHasError(false);
    setCurrentTime(0);
    setDuration(0);
    setShowTranscript(false);
  }, [src]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, src]);

  const handleTogglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    soundManager.playKeyClick();
    if (isPlaying) {
      el.pause();
      return;
    }
    try {
      setHasError(false);
      await el.play();
    } catch {
      setHasError(true);
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    const nextTime = Number(e.target.value);
    if (!Number.isFinite(nextTime)) return;
    setCurrentTime(nextTime);
    if (el) {
      el.currentTime = nextTime;
    }
  };

  const handleCycleSpeed = () => {
    soundManager.playKeyClick();
    setSpeedIndex((prev) => (prev + 1) % SPEED_STEPS.length);
  };

  const handleRetry = () => {
    soundManager.playKeyClick();
    setHasError(false);
    const el = audioRef.current;
    if (el) {
      el.load();
      const promise = el.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {
          setIsPlaying(false);
        });
      }
    }
  };

  const sliderMax = duration > 0 ? duration : 1;

  return (
    <div className="p-3.5 bg-[#faf6ed] border border-[#c8bfae] rounded-sm space-y-2.5 font-typewriter">
      <audio
        ref={audioRef}
        key={src}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          setHasError(false);
          setDuration(e.currentTarget.duration || 0);
          e.currentTarget.playbackRate = playbackRate;
        }}
        onDurationChange={(e) => {
          setDuration(e.currentTarget.duration || 0);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime || 0);
        }}
        onPlay={() => {
          setHasError(false);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setHasError(true);
        }}
      />

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-2 text-[#1f1c18] font-bold min-w-0">
          <Headphones className="w-4 h-4 text-[#8b1e1e] shrink-0" />
          <span className="truncate">{label}</span>
        </span>
        <span className="text-[10px] text-[#575046] bg-[#fffdf8] px-2 py-0.5 rounded-sm border border-[#d6cdbc] shrink-0">
          {hasError ? 'HATA' : isPlaying ? '● OYNATILIYOR' : 'HAZIR'}
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Duraklat' : 'Oynat'}
          className="w-9 h-9 rounded-sm bg-[#1f1c18] hover:bg-[#36312b] text-[#faf6ed] flex items-center justify-center shrink-0 transition-colors cursor-pointer active:scale-95"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" />
          )}
        </button>

        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <input
            type="range"
            min={0}
            max={sliderMax}
            step={0.1}
            value={Math.min(currentTime, sliderMax)}
            onChange={handleSeek}
            aria-label="Ses kaydı konumu"
            className="w-full h-1.5 bg-[#d6cdbc] rounded-sm appearance-none cursor-pointer accent-[#8b1e1e]"
          />
          <div className="flex items-center justify-between text-[10px] text-[#575046]">
            <span>{formatTime(currentTime)}</span>
            <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCycleSpeed}
          aria-label={`Oynatma hızı ${playbackRate}x`}
          title="Oynatma hızını değiştir"
          className="px-2 py-1.5 rounded-sm border border-[#c8bfae] bg-[#fffdf8] hover:border-[#1f1c18] text-[11px] font-bold text-[#1f1c18] shrink-0 transition-colors cursor-pointer min-w-[46px] text-center"
        >
          {playbackRate}x
        </button>
      </div>

      {hasError && (
        <div
          role="alert"
          className="p-2.5 bg-[#fffdf8] border border-[#8b1e1e]/50 rounded-sm flex flex-wrap items-center justify-between gap-2 text-xs text-[#8b1e1e]"
        >
          <span className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#8b1e1e]" />
            <span>Ses kaydı yüklenemedi veya oynatılamadı. Bağlantınızı kontrol edip tekrar deneyin.</span>
          </span>
          <button
            type="button"
            onClick={handleRetry}
            className="px-2.5 py-1 bg-[#8b1e1e] hover:bg-[#701616] text-[#faf6ed] rounded-sm text-[11px] font-bold transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Tekrar Dene</span>
          </button>
        </div>
      )}

      {(caption || transcript) && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          {caption ? (
            <p className="text-[11px] text-[#575046] italic leading-snug min-w-0 flex-1">
              {caption}
            </p>
          ) : (
            <span />
          )}

          {transcript && (
            <button
              type="button"
              onClick={() => {
                soundManager.playKeyClick();
                setShowTranscript((prev) => !prev);
              }}
              aria-expanded={showTranscript}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-sm border border-[#c8bfae] bg-[#fffdf8] hover:border-[#1f1c18] text-[10px] font-bold text-[#1f1c18] cursor-pointer shrink-0 transition-colors"
            >
              <FileText className="w-3 h-3 text-[#8b1e1e]" />
              <span>{showTranscript ? 'Çözümü Gizle' : 'Metin Çözümü'}</span>
            </button>
          )}
        </div>
      )}

      {transcript && showTranscript && (
        <div className="p-3 bg-[#fffdf8] border border-dashed border-[#c8bfae] rounded-sm text-xs text-[#1f1c18] whitespace-pre-line leading-relaxed max-h-56 overflow-y-auto">
          {transcript}
        </div>
      )}
    </div>
  );
};
