import React, { useEffect } from 'react';
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { STORE_INFO, type CartItem } from '../types';
import { formatRupiah } from '../lib/firebase';
import { AppLogo } from './AppLogo';

interface CartDrawerProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  items: CartItem[];
  buyerName: string;
  onBuyerNameChange: (v: string) => void;
  buyerNote: string;
  onBuyerNoteChange: (v: string) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onOpen,
  onClose,
  items,
  buyerName,
  onBuyerNameChange,
  buyerNote,
  onBuyerNoteChange,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalNumeric = items.reduce((acc, item) => {
    if (item.price <= 0) return acc;
    return acc + item.price * item.quantity;
  }, 0);
  const hasVariablePrice = items.some((i) => i.isRange || i.price <= 0);

  const canCheckout = items.length > 0 && buyerName.trim().length > 0;

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const buildWhatsAppUrl = () => {
    const lines: string[] = [
      `Halo admin ${STORE_INFO.name}! Aku mau order aplikasi premium nih 🎀`,
      '',
      `Nama pembeli: ${buyerName.trim()}`,
      '',
      'Daftar pesanan:',
    ];

    items.forEach((item, index) => {
      const subtotalText =
        item.price > 0
          ? item.isRange
            ? `${item.priceText} × ${item.quantity} (estimasi mulai ${formatRupiah(item.price * item.quantity)})`
            : formatRupiah(item.price * item.quantity)
          : `${item.priceText} (konfirmasi admin)`;

      lines.push(
        `${index + 1}. ${item.productName} (${item.group} - ${item.label})`,
      );
      lines.push(
        `   Harga: ${item.priceText} | Jumlah: ${item.quantity} | Subtotal: ${subtotalText}`,
      );
    });

    lines.push('');
    lines.push(
      `Total: ${formatRupiah(totalNumeric)}${hasVariablePrice ? ' + item harga range/FH (mohon konfirmasi)' : ''}`,
    );

    if (buyerNote.trim()) {
      lines.push('');
      lines.push(`Catatan: ${buyerNote.trim()}`);
    }

    lines.push('');
    lines.push('Ditunggu balasan & info pembayarannya ya kak. Makasih banyak! 💗');

    return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <>
      {/* Floating Cart Button */}
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Buka keranjang (${totalItems} item)`}
        className="fixed bottom-5 right-5 z-40 min-h-[58px] px-4 py-3 rounded-full bg-gradient-to-r from-[#e86b99] to-[#b83b6a] text-white shadow-[0_12px_28px_-6px_rgba(184,59,106,0.6)] hover:brightness-105 active:scale-[0.96] transition-all flex items-center gap-2.5 cursor-pointer"
      >
        <div className="relative">
          <ShoppingBag className="w-5 h-5" />
          {totalItems > 0 && (
            <span className="absolute -top-2.5 -right-2.5 min-w-[20px] h-5 px-1 rounded-full bg-butter text-cocoa text-[11px] font-black tabular-nums flex items-center justify-center shadow">
              {totalItems}
            </span>
          )}
        </div>
        <span className="font-bold text-sm whitespace-nowrap hidden sm:inline">
          Keranjang
        </span>
        {totalNumeric > 0 && (
          <span className="text-xs font-bold bg-white/20 px-2 py-0.5 rounded-full tabular-nums hidden sm:inline">
            {formatRupiah(totalNumeric)}
          </span>
        )}
      </button>

      {/* Overlay + Slide-over Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end items-end sm:items-stretch"
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang Belanja TOKO CICIM"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-[#4a2d36]/40 backdrop-blur-[2px]"
            onClick={onClose}
          />

          {/* Panel */}
          <div className="relative w-full sm:max-w-md max-h-[88vh] sm:max-h-full bg-[#fffaf5] rounded-t-[2rem] sm:rounded-t-none sm:rounded-l-[2rem] shadow-2xl flex flex-col overflow-hidden border-t-2 sm:border-t-0 sm:border-l-2 border-sakura">
            {/* Mobile grab handle */}
            <div className="sm:hidden w-11 h-1.5 rounded-full bg-sakura mx-auto mt-2.5" />

            {/* Header */}
            <div className="px-5 py-4 border-b border-sakura/50 flex items-center justify-between gap-3 bg-gradient-to-r from-butter-soft via-white to-sakura-soft">
              <div>
                <h2 className="font-display text-2xl text-berry leading-none">
                  Keranjang Kamu
                </h2>
                <p className="text-xs font-semibold text-cocoa-soft mt-1 tabular-nums">
                  {totalItems} item tersimpan otomatis di perangkat
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup keranjang"
                className="min-w-[44px] min-h-[44px] rounded-full bg-white border border-sakura text-cocoa flex items-center justify-center hover:bg-sakura-soft cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items list */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {items.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-5xl mb-3">🛍️</p>
                  <p className="font-display text-2xl text-cocoa mb-1">
                    Keranjang masih kosong nih
                  </p>
                  <p className="text-sm text-cocoa-soft mb-4">
                    Yuk pilih aplikasi favoritmu di pricelist!
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] px-5 py-2.5 rounded-full bg-butter text-cocoa font-bold text-sm border border-butter-deep hover:bg-butter-deep/60 cursor-pointer"
                  >
                    Lihat Pricelist
                  </button>
                </div>
              ) : (
                <>
                  {items.map((item) => {
                    const lineSubtotal =
                      item.price > 0 ? formatRupiah(item.price * item.quantity) : item.priceText;
                    return (
                      <div
                        key={item.key}
                        className="rounded-2xl bg-white border border-sakura/55 p-3 flex items-start gap-3 shadow-sm"
                      >
                        <AppLogo logoKey={item.logoKey} name={item.productName} size="sm" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="font-bold text-sm text-cocoa truncate">
                                {item.productName}
                              </h3>
                              <p className="text-[11px] font-semibold text-cocoa-soft">
                                {item.group} · {item.label}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Hapus ${item.productName}`}
                              className="min-w-[34px] min-h-[34px] rounded-full text-cocoa-soft hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1 bg-sakura-soft/70 rounded-full p-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label="Kurangi jumlah"
                                className="min-w-[32px] min-h-[32px] rounded-full bg-white text-cocoa flex items-center justify-center hover:bg-butter-soft cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-7 text-center text-xs font-bold tabular-nums text-cocoa">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label="Tambah jumlah"
                                className="min-w-[32px] min-h-[32px] rounded-full bg-white text-cocoa flex items-center justify-center hover:bg-butter-soft cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="text-right">
                              <p className="text-[10px] text-cocoa-soft tabular-nums">
                                {item.priceText} / pcs
                              </p>
                              <p className="text-sm font-bold text-berry tabular-nums">
                                {item.isRange && item.price > 0 ? `~${lineSubtotal}` : lineSubtotal}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="text-xs font-semibold text-cocoa-soft hover:text-rose-600 underline underline-offset-2 cursor-pointer"
                    >
                      Kosongkan keranjang
                    </button>
                  </div>

                  {/* Buyer info form */}
                  <div className="pt-3 border-t border-sakura/50 space-y-3">
                    <div>
                      <label
                        htmlFor="buyer-name"
                        className="block text-xs font-bold text-cocoa mb-1"
                      >
                        Nama Pembeli <span className="text-berry">*</span>
                      </label>
                      <input
                        id="buyer-name"
                        type="text"
                        maxLength={40}
                        value={buyerName}
                        onChange={(e) => onBuyerNameChange(e.target.value)}
                        placeholder="Contoh: Caca / Dinda / Budi"
                        className="w-full min-h-[44px] px-4 rounded-2xl bg-white border border-sakura focus:border-berry focus:outline-none focus:ring-2 focus:ring-sakura/60 text-sm text-cocoa placeholder:text-cocoa-soft/55"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="buyer-note"
                        className="block text-xs font-bold text-cocoa mb-1"
                      >
                        Catatan (opsional)
                      </label>
                      <textarea
                        id="buyer-note"
                        rows={2}
                        maxLength={200}
                        value={buyerNote}
                        onChange={(e) => onBuyerNoteChange(e.target.value)}
                        placeholder="Misal: mau bayar pakai QRIS / minta email sendiri"
                        className="w-full px-4 py-2.5 rounded-2xl bg-white border border-sakura focus:border-berry focus:outline-none focus:ring-2 focus:ring-sakura/60 text-sm text-cocoa placeholder:text-cocoa-soft/55 resize-none"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer Total + WhatsApp CTA */}
            <div className="px-5 py-4 border-t border-sakura/60 bg-white/95 space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-bold text-cocoa-soft">
                  Total Estimasi
                </span>
                <span className="font-display text-2xl text-berry tabular-nums">
                  {totalNumeric > 0 ? formatRupiah(totalNumeric) : 'Tanya admin'}
                </span>
              </div>
              {hasVariablePrice && items.length > 0 && (
                <p className="text-[11px] text-cocoa-soft leading-snug">
                  *Ada item dengan harga range / ikut harga FH, nominal pasti bakal
                  dikonfirmasi admin di WhatsApp ya!
                </p>
              )}
              {!canCheckout && items.length > 0 && (
                <p className="text-[11px] font-semibold text-berry">
                  Isi nama pembeli dulu supaya tombol WhatsApp aktif yaa 💗
                </p>
              )}
              {canCheckout ? (
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[50px] px-5 py-3 rounded-full bg-gradient-to-r from-[#25d366] to-[#1da851] text-white font-bold text-sm sm:text-base shadow-lg hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  Order via WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full min-h-[50px] px-5 py-3 rounded-full bg-slate-200 text-slate-500 font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-not-allowed"
                >
                  <MessageCircle className="w-5 h-5" />
                  Order via WhatsApp
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
