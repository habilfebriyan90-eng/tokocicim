import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronUp,
  Music,
  Pause,
  Play,
  Repeat,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { MusicConfig, MusicSourceType } from '../types';

export function extractTikTokVideoId(url: string): string | null {
  const match = url.match(/\/video\/(\d{10,25})/);
  if (match) return match[1];
  const digits = url.match(/^\d{10,25}$/);
  if (digits) return digits[0];
  return null;
}

export function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_\-]{11})/,
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m) return m[1];
  }
  return null;
}

export function detectMusicSource(url: string): {
  sourceType: MusicSourceType;
  embedId: string;
} {
  const trimmed = url.trim();
  if (/^\/audio\/.+\.(mp3|m4a|wav|ogg)$/i.test(trimmed)) {
    return { sourceType: 'audio', embedId: '' };
  }
  const ttId = extractTikTokVideoId(trimmed);
  if (ttId || /tiktok\.com/i.test(trimmed)) {
    return { sourceType: 'tiktok', embedId: ttId || '' };
  }
  const ytId = extractYouTubeId(trimmed);
  if (ytId || /youtu\.?be/i.test(trimmed)) {
    return { sourceType: 'youtube', embedId: ytId || '' };
  }
  return { sourceType: 'audio', embedId: '' };
}

interface MusicPlayerProps {
  config: MusicConfig;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ config }) => {
  const [open, setOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [loop, setLoop] = useState(true);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const tiktokId =
    config.sourceType === 'tiktok'
      ? config.embedId || extractTikTokVideoId(config.url)
      : null;

  const youtubeId =
    config.sourceType === 'youtube'
      ? config.embedId || extractYouTubeId(config.url)
      : null;

  useEffect(() => {
    setAudioError(null);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.load();
    }
  }, [config.url, config.sourceType]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  if (!config.enabled) return null;

  const toggleDirectAudio = async () => {
    const el = audioRef.current;
    if (!el) return;
    setAudioError(null);
    try {
      if (isPlaying) {
        el.pause();
        setIsPlaying(false);
      } else {
        el.volume = muted ? 0 : volume;
        await el.play();
        setIsPlaying(true);
      }
    } catch {
      setIsPlaying(false);
      setAudioError('Audio belum bisa diputar. Coba tekan tombol Play sekali lagi ya!');
    }
  };

  return (
    <>
      {/* Native HTML5 audio element (pure sound, zero video) */}
      {config.sourceType === 'audio' && (
        <audio
          ref={audioRef}
          src={config.url}
          loop={loop}
          preload="auto"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            if (!loop) setIsPlaying(false);
          }}
          onError={() => {
            setIsPlaying(false);
            setAudioError('File audio gagal dimuat. Cek link MP3 di Panel Admin.');
          }}
        />
      )}

      {/* Floating Audio-Only Pill (bottom-left) */}
      <div className="fixed bottom-5 left-4 sm:left-5 z-40 flex items-center rounded-full bg-[#fffaf5]/95 border-2 border-sakura shadow-[0_12px_26px_-6px_rgba(184,59,106,0.38)] backdrop-blur-md overflow-hidden">
        <button
          type="button"
          onClick={() => {
            if (config.sourceType === 'audio') {
              void toggleDirectAudio();
            } else {
              setOpen((v) => !v);
            }
          }}
          aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
          className="min-h-[52px] pl-2.5 pr-3 sm:pr-3.5 py-2 flex items-center gap-2.5 hover:bg-butter-soft/70 active:scale-[0.97] transition-all cursor-pointer"
        >
          <div
            className={`w-9 h-9 rounded-full bg-gradient-to-br from-[#e86b99] to-[#f5d25d] text-white flex items-center justify-center shrink-0 shadow-sm ${
              isPlaying ? 'animate-spin' : ''
            }`}
            style={{ animationDuration: '5.5s' }}
          >
            {config.sourceType === 'audio' ? (
              isPlaying ? (
                <Pause className="w-4 h-4 fill-white" />
              ) : (
                <Play className="w-4 h-4 fill-white ml-0.5" />
              )
            ) : (
              <Music className="w-4 h-4" />
            )}
          </div>

          <div className="text-left max-w-[120px] sm:max-w-[150px] hidden sm:block">
            <p className="text-xs font-bold text-cocoa truncate leading-tight">
              {config.title}
            </p>
            <p className="text-[10px] font-semibold text-berry truncate leading-tight">
              {isPlaying ? 'Sedang diputar' : 'Ketuk untuk putar'}
            </p>
          </div>
          <span className="text-xs font-bold text-berry sm:hidden pr-0.5">
            {isPlaying ? 'Pause' : 'Play'}
          </span>
        </button>

        {/* Subtle expand button for volume & loop controls */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Tutup kontrol volume' : 'Buka kontrol volume'}
          className="min-h-[52px] px-2.5 border-l border-sakura/60 text-cocoa-soft hover:text-berry hover:bg-sakura-soft/60 flex items-center justify-center cursor-pointer"
        >
          {open ? <X className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {/* Expandable Compact Audio Controls Card */}
      {open && (
        <div
          className="fixed bottom-20 left-4 right-4 sm:right-auto sm:left-5 sm:w-[300px] z-50 rounded-[1.5rem] bg-[#fffaf5]/98 border-2 border-sakura shadow-2xl overflow-hidden backdrop-blur-md"
          role="dialog"
          aria-label="Kontrol Audio TOKO CICIM"
        >
          <div className="px-4 py-2.5 border-b border-sakura/50 bg-gradient-to-r from-butter-soft via-white to-sakura-soft flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display text-base text-berry truncate leading-tight">
                {config.title}
              </p>
              <p className="text-[10px] font-semibold text-cocoa-soft truncate">
                {config.artist || 'Audio Toko'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup panel lagu"
              className="min-w-[32px] min-h-[32px] rounded-full bg-white border border-sakura text-cocoa flex items-center justify-center hover:bg-sakura-soft cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3.5 space-y-2.5">
            {config.sourceType === 'audio' && (
              <>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleDirectAudio}
                    className="min-h-[40px] flex-1 px-4 rounded-full bg-gradient-to-r from-[#e86b99] to-[#c94578] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm hover:brightness-105 cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        Jeda Lagu
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        Putar Lagu
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setLoop((v) => !v)}
                    aria-label={loop ? 'Matikan ulang lagu' : 'Ulang lagu terus'}
                    title={loop ? 'Loop aktif' : 'Loop nonaktif'}
                    className={`min-w-[40px] min-h-[40px] rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                      loop
                        ? 'bg-butter border-butter-deep text-cocoa'
                        : 'bg-white border-sakura text-cocoa-soft'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2 px-1">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
                    className="min-w-[32px] min-h-[32px] rounded-full hover:bg-sakura-soft text-berry flex items-center justify-center cursor-pointer"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setVolume(val);
                      if (val > 0 && muted) setMuted(false);
                    }}
                    aria-label="Volume lagu"
                    className="flex-1 accent-berry cursor-pointer"
                  />
                </div>

                {audioError && (
                  <p className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                    {audioError}
                  </p>
                )}
              </>
            )}

            {/* If admin manually switches to YouTube or TikTok URL later */}
            {config.sourceType === 'youtube' && youtubeId && (
              <div className="rounded-xl overflow-hidden bg-[#111] border border-sakura/60 aspect-video">
                <iframe
                  title={`Pemutar YouTube: ${config.title}`}
                  src={`https://www.youtube.com/embed/${youtubeId}?rel=0&playsinline=1`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            {config.sourceType === 'tiktok' && tiktokId && (
              <div className="rounded-xl overflow-hidden bg-[#111] border border-sakura/60 h-[310px]">
                <iframe
                  title={`Pemutar TikTok: ${config.title}`}
                  src={`https://www.tiktok.com/embed/v2/${tiktokId}?lang=id-ID`}
                  className="w-full h-full border-0"
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
