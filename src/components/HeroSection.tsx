import React, { useEffect, useState } from 'react';
import { ExternalLink, MessageSquareHeart, ShoppingBag } from 'lucide-react';
import { STORE_INFO } from '../types';

const TYPING_PHRASES = [
  'Aplikasi premium lucu, murah & sat-set! ✨',
  'Pilih durasi favorit, masuk keranjang, gas order ke WA 💗',
  'Testimoni real-time langsung dari pembeli baik 🎀',
];

interface HeroSectionProps {
  onGoPricelist: () => void;
  onGoTesti: () => void;
  totalApps: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onGoPricelist,
  onGoTesti,
  totalApps,
}) => {
  const [typedText, setTypedText] = useState('');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [avatarOk, setAvatarOk] = useState(true);
  const [bannerOk, setBannerOk] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setTypedText(TYPING_PHRASES[0]);
      return;
    }

    const current = TYPING_PHRASES[phraseIndex];
    let timeout: number;

    if (!isDeleting && typedText.length < current.length) {
      timeout = window.setTimeout(() => {
        setTypedText(current.slice(0, typedText.length + 1));
      }, 42);
    } else if (!isDeleting && typedText.length === current.length) {
      timeout = window.setTimeout(() => setIsDeleting(true), 2100);
    } else if (isDeleting && typedText.length > 0) {
      timeout = window.setTimeout(() => {
        setTypedText(current.slice(0, typedText.length - 1));
      }, 22);
    } else {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % TYPING_PHRASES.length);
    }

    return () => window.clearTimeout(timeout);
  }, [typedText, isDeleting, phraseIndex]);

  const titleChars = Array.from(STORE_INFO.heroTitle);

  return (
    <section
      id="home"
      className="relative pt-4 pb-5 sm:pt-7 sm:pb-6 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Welcome Copy */}
          <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-4">
              {avatarOk ? (
                <img
                  src={STORE_INFO.avatarUrl}
                  alt="Maskot imut TOKO CICIM"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarOk(false)}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover bg-butter-soft border-[3px] border-white shadow-lg"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-butter flex items-center justify-center text-3xl border-[3px] border-white shadow-lg">
                  🧸
                </div>
              )}
              <div className="text-left">
                <p className="font-hand text-xl sm:text-2xl text-cocoa-soft leading-none">
                  Haiii, mampir dulu yuk ke
                </p>
                <p className="font-display text-3xl sm:text-4xl shimmer-brand tracking-wide leading-tight">
                  {STORE_INFO.name}
                </p>
              </div>
            </div>

            {/* Exact required waving hero headline */}
            <h1
              className="font-display text-[clamp(2.35rem,6vw,4.15rem)] leading-[1.12] text-berry mb-4 drop-shadow-[0_2px_0_rgba(255,255,255,0.95)]"
              style={{ textWrap: 'balance' }}
              aria-label={STORE_INFO.heroTitle}
            >
              {titleChars.map((ch, idx) => (
                <span
                  key={idx}
                  className="wave-letter"
                  style={{ animationDelay: `${idx * 0.07}s` }}
                  aria-hidden="true"
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              ))}
            </h1>

            {/* Typing subtitle */}
            <p className="text-base sm:text-lg font-semibold text-cocoa-soft min-h-[2.2rem] mb-6 max-w-xl mx-auto lg:mx-0">
              <span>{typedText}</span>
              <span className="typing-caret" aria-hidden="true" />
            </p>

            {/* Primary & secondary CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={onGoPricelist}
                className="min-h-[48px] px-6 py-3 rounded-full bg-gradient-to-r from-[#e86b99] to-[#c94578] text-white font-bold text-sm sm:text-base shadow-[0_8px_20px_-6px_rgba(184,59,106,0.55)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Lihat Pricelist
              </button>

              <button
                type="button"
                onClick={onGoTesti}
                className="min-h-[48px] px-6 py-3 rounded-full bg-butter-soft border-2 border-butter-deep text-cocoa font-bold text-sm sm:text-base hover:bg-butter active:scale-[0.98] transition-all flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquareHeart className="w-4 h-4 text-berry" />
                Lihat Testi
              </button>

              <a
                href={STORE_INFO.xUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-5 py-3 rounded-full bg-white/90 border border-sakura text-cocoa font-bold text-sm sm:text-base hover:bg-sakura-soft active:scale-[0.98] transition-all flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>X {STORE_INFO.xHandle}</span>
                <ExternalLink className="w-4 h-4 text-cocoa-soft" />
              </a>
            </div>

            {/* Quiet unboxed summary metadata */}
            <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 text-xs sm:text-sm font-semibold text-cocoa-soft">
              <span className="tabular-nums">{totalApps} aplikasi siap order</span>
              <span aria-hidden="true">·</span>
              <span>Proses via WhatsApp {STORE_INFO.whatsappDisplay}</span>
              <span aria-hidden="true">·</span>
              <span>Testimoni real-time</span>
            </div>
          </div>

          {/* Right Cute Showcase Banner */}
          <div className="lg:col-span-5 flex">
            <div className="w-full cicim-card rounded-[2rem] p-3 sm:p-4 flex flex-col justify-between overflow-hidden">
              <div className="relative rounded-[1.4rem] overflow-hidden aspect-[16/10] lg:aspect-auto lg:flex-1 bg-gradient-to-br from-butter-soft to-sakura-soft">
                {bannerOk ? (
                  <img
                    src={STORE_INFO.headerBannerUrl}
                    alt="Banner lucu TOKO CICIM"
                    referrerPolicy="no-referrer"
                    onError={() => setBannerOk(false)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                    <span className="text-5xl mb-2">🎀🧸💗</span>
                    <p className="font-display text-2xl text-berry">{STORE_INFO.name}</p>
                    <p className="text-sm text-cocoa-soft">Jajan aplikasi premium favoritmu!</p>
                  </div>
                )}
              </div>
              <div className="pt-3 px-1 flex items-center justify-between gap-3">
                <p className="font-hand text-xl sm:text-2xl text-berry leading-tight">
                  “Hemat jajan, tetap maraton tenang!”
                </p>
                <span className="text-xs font-bold text-cocoa-soft whitespace-nowrap shrink-0">
                  Admin ramah & fast
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
