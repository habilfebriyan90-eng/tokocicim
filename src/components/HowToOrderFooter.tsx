import React from 'react';
import { ExternalLink, MessageCircle, ShieldCheck } from 'lucide-react';
import { STORE_INFO } from '../types';

interface HowToOrderFooterProps {
  onOpenAdmin: () => void;
  isAdmin: boolean;
}

export const HowToOrderFooter: React.FC<HowToOrderFooterProps> = ({
  onOpenAdmin,
  isAdmin,
}) => {
  return (
    <footer className="mt-4 border-t border-sakura/60 bg-white/82 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <p className="font-display text-2xl shimmer-brand tracking-wide leading-none">
              {STORE_INFO.name}
            </p>
            <p className="text-xs text-cocoa-soft mt-1">
              Pilih app → masuk keranjang → isi nama → order otomatis ke WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-bold">
            <a
              href={`https://wa.me/${STORE_INFO.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-butter-soft border border-butter-deep text-cocoa hover:bg-butter flex items-center gap-1.5 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              WA {STORE_INFO.whatsappDisplay}
            </a>

            <a
              href={STORE_INFO.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-sakura-soft border border-sakura text-cocoa hover:bg-sakura/70 flex items-center gap-1.5 whitespace-nowrap"
            >
              X {STORE_INFO.xHandle}
              <ExternalLink className="w-3 h-3" />
            </a>

            <a
              href={STORE_INFO.testiChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white border border-sakura text-berry hover:bg-sakura-soft flex items-center gap-1.5 whitespace-nowrap"
            >
              CH Testi Tele
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="min-h-[38px] px-3 py-1.5 rounded-full hover:bg-sakura-soft text-cocoa-soft hover:text-berry flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {isAdmin ? 'Admin Aktif' : 'Admin'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
