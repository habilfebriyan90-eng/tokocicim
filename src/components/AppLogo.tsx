import React from 'react';

interface AppLogoProps {
  logoKey: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LOGO_OPTIONS: { key: string; label: string }[] = [
  { key: 'netflix', label: 'Netflix' },
  { key: 'prime', label: 'Amazon Prime' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'vidio', label: 'Vidio' },
  { key: 'disney', label: 'Disney+' },
  { key: 'hbo', label: 'HBO Max' },
  { key: 'viu', label: 'Viu' },
  { key: 'youku', label: 'Youku' },
  { key: 'loklok', label: 'Loklok' },
  { key: 'wetv', label: 'WeTV' },
  { key: 'iqiyi', label: 'iQIYI' },
  { key: 'crunchyroll', label: 'Crunchyroll' },
  { key: 'bstation', label: 'Bstation' },
  { key: 'rcti', label: 'RCTI+' },
  { key: 'vision', label: 'Vision+' },
  { key: 'bein', label: 'beIN Sport' },
  { key: 'xtream', label: 'Premium Xtream' },
  { key: 'gagaoolala', label: 'GagaOOLala' },
  { key: 'mangotv', label: 'Mango TV' },
  { key: 'melolo', label: 'Melolo' },
  { key: 'dramawave', label: 'DramaWave' },
  { key: 'reelshort', label: 'ReelShort' },
  { key: 'dramabox', label: 'DramaBox' },
  { key: 'shortmax', label: 'ShortMax' },
  { key: 'netshort', label: 'NetShort' },
  { key: 'viki', label: 'Viki Rakuten' },
  { key: 'drakorid', label: 'Drakor ID' },
  { key: 'custom', label: 'Custom / Lainnya' },
];

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-10 h-10 rounded-xl text-xs',
  md: 'w-13 h-13 rounded-2xl text-sm',
  lg: 'w-16 h-16 rounded-2xl text-base',
};

/**
 * Custom recognizable brand-style app icon tiles matching the authentic logos
 * shown in the reference catalog.
 */
export const AppLogo: React.FC<AppLogoProps> = ({
  logoKey,
  name = 'APP',
  size = 'md',
}) => {
  const key = logoKey.toLowerCase();
  const base = `${SIZE_CLASSES[size]} shrink-0 flex items-center justify-center overflow-hidden shadow-md select-none relative`;

  switch (key) {
    case 'netflix':
      return (
        <div className={`${base} bg-[#141414]`} aria-label="Netflix logo">
          <svg viewBox="0 0 64 64" className="w-[74%] h-[74%]">
            <path d="M16 8h10l12 34V8h10v48H38L26 22v34H16z" fill="#b20710" />
            <path d="M16 8h10l22 48H38z" fill="#e50914" />
            <rect x="16" y="8" width="10" height="48" fill="#db0000" opacity="0.25" />
          </svg>
        </div>
      );

    case 'prime':
      return (
        <div className={`${base} bg-[#00a8e1] text-white`} aria-label="Amazon Prime logo">
          <div className="flex flex-col items-center leading-none">
            <span className="font-bold tracking-tight text-[10px] sm:text-[11px]">prime</span>
            <span className="font-semibold tracking-tight text-[9px] sm:text-[10px] -mt-0.5">video</span>
            <svg viewBox="0 0 48 12" className="w-[78%] h-2.5 mt-0.5">
              <path
                d="M4 3c11 8 28 8 38 1"
                fill="none"
                stroke="#fff"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path d="M38 1l5 3-3 5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      );

    case 'youtube':
      return (
        <div className={`${base} bg-white border border-rose-100`} aria-label="YouTube logo">
          <svg viewBox="0 0 64 46" className="w-[78%] h-[62%]">
            <rect x="2" y="3" width="60" height="40" rx="11" fill="#ff0000" />
            <polygon points="26,14 26,32 42,23" fill="#ffffff" />
          </svg>
        </div>
      );

    case 'vidio':
      return (
        <div className={`${base} bg-[#ed1c40]`} aria-label="Vidio logo">
          <svg viewBox="0 0 64 64" className="w-[76%] h-[76%]">
            <path
              d="M16 18c2-3 7-3 9 1l6 20c1.5 4.5 5 5 8 1l8-11c4-6 1-13-5-11-3 1-5 4-4 7"
              fill="none"
              stroke="#ffffff"
              strokeWidth="7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="45" cy="21" r="4" fill="#ffffff" />
          </svg>
        </div>
      );

    case 'disney':
      return (
        <div
          className={`${base} bg-gradient-to-b from-[#062238] via-[#0b4b63] to-[#11738b] text-white`}
          aria-label="Disney+ logo"
        >
          <div className="flex flex-col items-center justify-center leading-none">
            <svg viewBox="0 0 64 18" className="w-[80%] h-3 -mb-0.5">
              <path
                d="M6 15C16 2 44 1 56 12"
                fill="none"
                stroke="#7dd3fc"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-serif italic font-bold text-[10px] tracking-tight">Disney+</span>
            <span className="text-[7px] font-medium tracking-wider opacity-90 mt-0.5">hotstar</span>
          </div>
        </div>
      );

    case 'hbo':
      return (
        <div className={`${base} bg-white border border-slate-200 text-[#111]`} aria-label="HBO Max logo">
          <div className="flex flex-col items-center leading-none">
            <span className="font-black text-[13px] tracking-tighter">HBO</span>
            <span className="font-bold text-[10px] tracking-tight -mt-1 text-[#2b2b36]">max</span>
          </div>
        </div>
      );

    case 'viu':
      return (
        <div className={`${base} bg-[#1e1e1e] text-[#ffcb05]`} aria-label="Viu logo">
          <span className="font-black italic text-[17px] tracking-tight">viu</span>
        </div>
      );

    case 'youku':
      return (
        <div className={`${base} bg-white border border-sky-100`} aria-label="Youku logo">
          <div className="flex flex-col items-center gap-0.5">
            <svg viewBox="0 0 48 32" className="w-[74%] h-[58%]">
              <path
                d="M12 6l16 8-16 8"
                fill="none"
                stroke="#ff4b6e"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M22 14l16 6-16 6"
                fill="none"
                stroke="#1c9aff"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.92"
              />
            </svg>
            <span className="text-[7px] font-extrabold tracking-wide text-[#0f172a]">YOUKU</span>
          </div>
        </div>
      );

    case 'loklok':
      return (
        <div
          className={`${base} bg-gradient-to-br from-[#6a11cb] via-[#9333ea] to-[#d946ef] text-white`}
          aria-label="Loklok logo"
        >
          <span className="font-black text-[9px] tracking-tight">LOKLOK</span>
        </div>
      );

    case 'wetv':
      return (
        <div className={`${base} bg-white border border-sky-100`} aria-label="WeTV logo">
          <div className="flex flex-col items-center justify-center">
            <svg viewBox="0 0 48 36" className="w-[68%] h-[52%]">
              <polygon points="10,4 42,18 10,32" fill="#22c55e" opacity="0.88" />
              <polygon points="10,4 28,12 10,20" fill="#ff6b2b" />
              <polygon points="10,16 32,22 10,32" fill="#0ea5e9" />
              <polygon points="19,11 33,18 19,25" fill="#ffffff" />
            </svg>
            <span className="text-[8px] font-bold text-[#1e293b] -mt-0.5">WeTV</span>
          </div>
        </div>
      );

    case 'iqiyi':
      return (
        <div className={`${base} bg-[#00cc4c] text-white`} aria-label="iQIYI logo">
          <span className="font-black text-[12px] tracking-tight">iQIYI</span>
        </div>
      );

    case 'crunchyroll':
      return (
        <div className={`${base} bg-white border border-orange-100`} aria-label="Crunchyroll logo">
          <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]">
            <circle cx="32" cy="32" r="24" fill="#f47521" />
            <circle cx="36" cy="35" r="15" fill="#ffffff" />
            <circle cx="39" cy="36" r="10" fill="#f47521" />
            <circle cx="44" cy="32" r="3.5" fill="#ffffff" />
          </svg>
        </div>
      );

    case 'bstation':
      return (
        <div className={`${base} bg-[#00aeec] text-white`} aria-label="Bstation logo">
          <svg viewBox="0 0 64 64" className="w-[76%] h-[76%]">
            <path d="M22 12l7 8M42 12l-7 8" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" />
            <rect x="12" y="20" width="40" height="29" rx="7" fill="#fff" />
            <path d="M22 31l4 4M26 31l-4 4M38 31l4 4M42 31l-4 4" stroke="#00aeec" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M26 42c3 3 9 3 12 0" fill="none" stroke="#00aeec" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'rcti':
      return (
        <div
          className={`${base} bg-gradient-to-br from-[#0284c7] to-[#1d4ed8] text-white`}
          aria-label="RCTI+ logo"
        >
          <span className="font-black text-[11px] tracking-tight">RCTI<sup className="text-[8px]">+</sup></span>
        </div>
      );

    case 'vision':
      return (
        <div
          className={`${base} bg-[#111827] text-white border border-emerald-500/30`}
          aria-label="Vision+ logo"
        >
          <svg viewBox="0 0 64 64" className="w-[78%] h-[78%]">
            <path d="M10 18l14 28 14-28" fill="none" stroke="#22c55e" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M40 32h14M47 25v14" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
          </svg>
        </div>
      );

    case 'bein':
      return (
        <div
          className={`${base} bg-gradient-to-br from-[#5c2d91] to-[#3b1566] text-white`}
          aria-label="beIN Sport logo"
        >
          <div className="flex flex-col items-center leading-none">
            <span className="font-black italic text-[13px] tracking-tight">beIN</span>
            <span className="text-[7px] font-bold tracking-widest uppercase text-amber-300 mt-0.5">SPORTS</span>
          </div>
        </div>
      );

    case 'xtream':
      return (
        <div
          className={`${base} bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#334155] text-amber-300`}
          aria-label="Premium Xtream logo"
        >
          <div className="flex flex-col items-center leading-none">
            <span className="font-black text-[18px] tracking-tighter">X</span>
            <span className="text-[6.5px] font-bold tracking-widest text-white/90 -mt-1">IPTV</span>
          </div>
        </div>
      );

    case 'gagaoolala':
      return (
        <div
          className={`${base} bg-gradient-to-tr from-[#f43f5e] via-[#ec4899] to-[#fb923c] text-white`}
          aria-label="GagaOOLala logo"
        >
          <span className="font-black text-[11px] tracking-tight">Gaga</span>
        </div>
      );

    case 'mangotv':
      return (
        <div
          className={`${base} bg-gradient-to-br from-[#ff9800] to-[#ff5722] text-white`}
          aria-label="Mango TV logo"
        >
          <span className="font-black text-[15px] italic tracking-tight">M<sup className="text-[8px]">tv</sup></span>
        </div>
      );

    case 'melolo':
      return (
        <div className={`${base} bg-[#18181b] text-[#fde047]`} aria-label="Melolo logo">
          <div className="flex flex-col items-center leading-[0.9] font-black text-[10px] tracking-tight">
            <span>ME</span>
            <span>LOLO</span>
          </div>
        </div>
      );

    case 'dramawave':
      return (
        <div
          className={`${base} bg-gradient-to-br from-[#4f46e5] via-[#7c3aed] to-[#ec4899] text-white`}
          aria-label="DramaWave logo"
        >
          <svg viewBox="0 0 64 64" className="w-[74%] h-[74%]">
            <path d="M12 38c6-16 14 16 20 0s14-16 20 0" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
            <polygon points="28,16 28,28 39,22" fill="#fde047" />
          </svg>
        </div>
      );

    case 'reelshort':
      return (
        <div className={`${base} bg-[#f43f5e] text-white`} aria-label="ReelShort logo">
          <svg viewBox="0 0 64 64" className="w-[72%] h-[72%]">
            <rect x="12" y="14" width="40" height="36" rx="8" fill="#ffffff" />
            <polygon points="27,24 27,40 42,32" fill="#f43f5e" />
          </svg>
        </div>
      );

    case 'dramabox':
      return (
        <div
          className={`${base} bg-gradient-to-br from-[#e11d48] to-[#ec4899] text-white`}
          aria-label="DramaBox logo"
        >
          <svg viewBox="0 0 64 64" className="w-[74%] h-[74%]">
            <circle cx="32" cy="32" r="22" fill="none" stroke="#fff" strokeWidth="4.5" />
            <path d="M21 24l11 18 11-18" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="32" cy="24" r="3" fill="#fde047" />
          </svg>
        </div>
      );

    case 'shortmax':
      return (
        <div
          className={`${base} bg-gradient-to-br from-[#facc15] via-[#fbbf24] to-[#f97316] text-white`}
          aria-label="ShortMax logo"
        >
          <div className="w-[68%] h-[68%] rounded-full border-[3.5px] border-white flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-[60%] h-[60%] ml-0.5">
              <polygon points="6,4 20,12 6,20" fill="#ffffff" />
            </svg>
          </div>
        </div>
      );

    case 'netshort':
      return (
        <div className={`${base} bg-[#111827] text-white`} aria-label="NetShort logo">
          <svg viewBox="0 0 64 64" className="w-[72%] h-[72%]">
            <path d="M18 48V16h9l13 20V16h8v32h-9L26 28v20z" fill="#ff3b5c" />
          </svg>
        </div>
      );

    case 'viki':
      return (
        <div className={`${base} bg-[#1c97ff] text-white`} aria-label="Viki Rakuten logo">
          <div className="flex flex-col items-center leading-none">
            <span className="font-black text-[13px] tracking-wide">VIKI</span>
            <span className="text-[7px] font-semibold tracking-tight opacity-95 mt-0.5">Rakuten</span>
          </div>
        </div>
      );

    case 'drakorid':
      return (
        <div
          className={`${base} bg-gradient-to-br from-[#0f172a] to-[#1d4ed8] text-white`}
          aria-label="Drakor ID logo"
        >
          <div className="flex flex-col items-center leading-none">
            <svg viewBox="0 0 36 28" className="w-6 h-5">
              <polygon points="8,3 30,14 8,25" fill="#38bdf8" />
              <polygon points="8,3 20,14 8,25" fill="#60a5fa" opacity="0.65" />
            </svg>
            <span className="text-[6.5px] font-bold tracking-tight mt-0.5">DRAKOR.ID</span>
          </div>
        </div>
      );

    default: {
      const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('') || 'AP';
      return (
        <div
          className={`${base} bg-gradient-to-br from-[#f472b6] to-[#fbbf24] text-white font-display tracking-wide`}
          aria-label={`${name} logo`}
        >
          <span>{initials}</span>
        </div>
      );
    }
  }
};
