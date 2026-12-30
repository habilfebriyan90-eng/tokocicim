import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  PenLine,
  Send,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { STORE_INFO, type TestimoniItem } from '../types';

interface TestimoniSectionProps {
  isAdmin: boolean;
}

function formatDateId(ts: TestimoniItem['createdAt']): string {
  if (!ts) return 'Baru saja';
  try {
    const d = ts.toDate();
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Baru saja';
  }
}

export const TestimoniSection: React.FC<TestimoniSectionProps> = ({ isAdmin }) => {
  const [items, setItems] = useState<TestimoniItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [nama, setNama] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [pesan, setPesan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const path = 'testimoni';
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(50),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: TestimoniItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            nama: typeof data.nama === 'string' ? data.nama : 'Pembeli',
            rating: typeof data.rating === 'number' ? data.rating : 5,
            pesan: typeof data.pesan === 'string' ? data.pesan : '',
            createdAt: data.createdAt || null,
          };
        });
        setItems(docs);
        setLoading(false);
        setLoadError(null);
      },
      (err) => {
        setLoading(false);
        setLoadError(
          'Gagal memuat testimoni dari database. Cek koneksi internet atau konfigurasi Firebase ya!',
        );
        try {
          handleFirestoreError(err, OperationType.LIST, path);
        } catch {
          // Logged by handleFirestoreError; keep UI friendly.
        }
      },
    );

    return unsubscribe;
  }, []);

  const averageRating = useMemo(() => {
    if (items.length === 0) return 0;
    const sum = items.reduce((acc, it) => acc + it.rating, 0);
    return sum / items.length;
  }, [items]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    const cleanNama = nama.trim();
    const cleanPesan = pesan.trim();
    const intRating = Math.round(rating);

    if (!cleanNama) {
      setSubmitError('Isi nama kamu dulu ya (maks 30 huruf).');
      return;
    }
    if (cleanNama.length > 30) {
      setSubmitError('Nama maksimal 30 karakter.');
      return;
    }
    if (!Number.isInteger(intRating) || intRating < 1 || intRating > 5) {
      setSubmitError('Pilih rating bintang 1 sampai 5.');
      return;
    }
    if (!cleanPesan) {
      setSubmitError('Tulis kesan atau testimoni kamu dulu ya.');
      return;
    }
    if (cleanPesan.length > 300) {
      setSubmitError('Pesan maksimal 300 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'testimoni'), {
        nama: cleanNama,
        rating: intRating,
        pesan: cleanPesan,
        createdAt: serverTimestamp(),
      });
      setNama('');
      setRating(5);
      setPesan('');
      setSubmitSuccess(true);
      setShowForm(false);
      window.setTimeout(() => setSubmitSuccess(false), 3500);
    } catch (err) {
      setSubmitError(
        'Testimoni gagal dikirim ke server Firebase. Coba lagi sebentar ya!',
      );
      try {
        handleFirestoreError(err, OperationType.CREATE, 'testimoni');
      } catch {
        // Logged structurally.
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}/#testi`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } finally {
        ta.remove();
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'testimoni', id));
    } catch (err) {
      setSubmitError('Gagal menghapus testimoni.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `testimoni/${id}`);
      } catch {
        // logged
      }
    }
  };

  const scrollTrack = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === 'left' ? -340 : 340,
      behavior: 'smooth',
    });
  };

  return (
    <section id="testi" className="py-6 sm:py-8 scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Compact Header + Rating + Actions Bar */}
        <div className="cicim-card rounded-[1.6rem] p-4 sm:p-5 mb-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-butter-soft border border-butter-deep flex flex-col items-center justify-center shrink-0">
              <span className="font-display text-xl text-berry leading-none tabular-nums">
                {items.length > 0 ? averageRating.toFixed(1) : '-'}
              </span>
              <span className="text-[10px] font-bold text-cocoa-soft">dari 5</span>
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-cocoa leading-none">
                Testimoni Pembeli
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center gap-0.5" aria-label={`Rata-rata ${averageRating.toFixed(1)} bintang`}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= Math.round(averageRating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-sakura'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-cocoa-soft tabular-nums">
                  {items.length} ulasan · real-time
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="min-h-[40px] px-4 py-2 rounded-full bg-gradient-to-r from-[#e86b99] to-[#c94578] text-white font-bold text-xs sm:text-sm shadow-sm hover:brightness-105 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {showForm ? <X className="w-4 h-4" /> : <PenLine className="w-4 h-4" />}
              {showForm ? 'Tutup Form' : 'Tulis Testimoni'}
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[40px] px-3.5 py-2 rounded-full bg-butter-soft text-cocoa font-bold text-xs border border-butter-deep hover:bg-butter flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Tersalin!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Salin Link
                </>
              )}
            </button>

            <a
              href={STORE_INFO.testiChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 py-2 rounded-full bg-white border border-sakura text-berry font-bold text-xs hover:bg-sakura-soft flex items-center gap-1.5 whitespace-nowrap"
            >
              CH Testi Tele
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {items.length > 2 && (
              <div className="hidden sm:flex items-center gap-1 ml-1">
                <button
                  type="button"
                  onClick={() => scrollTrack('left')}
                  aria-label="Geser testimoni ke kiri"
                  className="min-w-[36px] min-h-[36px] rounded-full bg-white border border-sakura text-berry hover:bg-butter-soft flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack('right')}
                  aria-label="Geser testimoni ke kanan"
                  className="min-w-[36px] min-h-[36px] rounded-full bg-white border border-sakura text-berry hover:bg-butter-soft flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Success notification */}
        {submitSuccess && (
          <div
            role="status"
            className="mb-3 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-700 text-center"
          >
            Makasih banyak! Testimoni kamu sudah tersimpan permanen & langsung muncul!
          </div>
        )}

        {/* Collapsible compact form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="cicim-card rounded-[1.5rem] p-4 sm:p-5 mb-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
              <div className="sm:col-span-4">
                <label
                  htmlFor="testi-nama"
                  className="flex items-center justify-between text-xs font-bold text-cocoa mb-1"
                >
                  <span>Nama Panggilan</span>
                  <span className="text-cocoa-soft tabular-nums">{nama.length}/30</span>
                </label>
                <input
                  id="testi-nama"
                  type="text"
                  maxLength={30}
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Misal: Nisa, Raka"
                  required
                  className="w-full min-h-[42px] px-3.5 rounded-2xl bg-white border border-sakura focus:border-berry focus:outline-none text-sm text-cocoa"
                />
              </div>

              <div className="sm:col-span-3">
                <span className="block text-xs font-bold text-cocoa mb-1">
                  Rating
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || rating);
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Beri ${star} bintang`}
                        className="min-w-[38px] min-h-[42px] rounded-xl bg-white border border-sakura/70 hover:border-amber-400 flex items-center justify-center cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            active
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-sakura'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-5">
                <label
                  htmlFor="testi-pesan"
                  className="flex items-center justify-between text-xs font-bold text-cocoa mb-1"
                >
                  <span>Ulasan (tanpa login)</span>
                  <span className="text-cocoa-soft tabular-nums">{pesan.length}/300</span>
                </label>
                <div className="flex gap-2">
                  <input
                    id="testi-pesan"
                    type="text"
                    maxLength={300}
                    value={pesan}
                    onChange={(e) => setPesan(e.target.value)}
                    placeholder="Cepat banget, admin ramah!"
                    required
                    className="flex-1 min-h-[42px] px-3.5 rounded-2xl bg-white border border-sakura focus:border-berry focus:outline-none text-sm text-cocoa"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[42px] px-4 rounded-full bg-berry text-white font-bold text-xs sm:text-sm hover:bg-sakura-deep flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60 cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {submitting ? 'Kirim...' : 'Kirim'}
                  </button>
                </div>
              </div>
            </div>

            {submitError && (
              <p
                role="alert"
                className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
              >
                {submitError}
              </p>
            )}
          </form>
        )}

        {/* Compact Horizontal Scrolling Testimonials Strip */}
        {loadError ? (
          <div className="cicim-card rounded-2xl p-6 text-center">
            <p className="font-bold text-xs sm:text-sm text-rose-700">{loadError}</p>
          </div>
        ) : loading ? (
          <div className="flex gap-3.5 overflow-hidden">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-[270px] sm:w-[300px] shrink-0 cicim-card rounded-2xl p-4 animate-pulse space-y-2"
              >
                <div className="h-3.5 w-1/2 rounded bg-sakura/50" />
                <div className="h-3 w-full rounded bg-butter/70" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="cicim-card rounded-2xl p-6 text-center flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
            <span className="text-2xl">💌</span>
            <p className="text-sm font-semibold text-cocoa-soft">
              Belum ada testimoni. Yuk jadi pembeli baik pertama yang tulis ulasan!
            </p>
          </div>
        ) : (
          <div
            ref={trackRef}
            className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory pb-2 items-stretch"
          >
            {items.map((t) => (
              <article
                key={t.id}
                className="w-[275px] sm:w-[320px] shrink-0 snap-start cicim-card rounded-2xl p-4 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-cocoa truncate">
                        {t.nama}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="flex items-center gap-0.5" aria-label={`${t.rating} bintang`}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3 h-3 ${
                                s <= t.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-sakura'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[10px] font-semibold text-cocoa-soft">
                          {formatDateId(t.createdAt)}
                        </span>
                      </div>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDelete(t.id)}
                        aria-label={`Hapus testimoni ${t.nama}`}
                        className="min-w-[32px] min-h-[32px] rounded-full text-cocoa-soft hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-cocoa leading-relaxed mt-2 line-clamp-3">
                    {t.pesan}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
