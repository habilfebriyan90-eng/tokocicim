import React, { useMemo, useState } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import {
  Check,
  CloudUpload,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  Music,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_MUSIC_CONFIG,
  PRODUCT_CATEGORIES,
  type MusicConfig,
  type MusicSourceType,
  type Product,
  type ProductCategory,
  type ProductPlan,
} from '../types';
import {
  activeFirebaseInfo,
  auth,
  db,
  handleFirestoreError,
  OperationType,
  parsePriceToNumber,
} from '../lib/firebase';
import { DEFAULT_PRODUCTS } from '../data/products';
import { AppLogo, LOGO_OPTIONS } from './AppLogo';
import { detectMusicSource, extractTikTokVideoId, extractYouTubeId } from './MusicPlayer';

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  isAdmin: boolean;
  adminCheckError?: string | null;
  onRecheckAdmin?: () => Promise<void> | void;
  products: Product[];
  musicConfig: MusicConfig;
}

function slugifyId(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function sanitizePlans(plans: ProductPlan[]): ProductPlan[] {
  return plans
    .map((pl, idx) => {
      const priceText = (pl.priceText || '').trim().slice(0, 40) || 'harga menyusul';
      const parsed = parsePriceToNumber(priceText);
      return {
        id: (pl.id || `plan-${idx + 1}`).replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 60),
        group: (pl.group || 'UMUM').trim().slice(0, 60),
        label: (pl.label || 'Paket').trim().slice(0, 80),
        priceText,
        price: Number.isFinite(pl.price) && pl.price >= 0 ? Math.round(pl.price) : parsed.price,
        isRange: typeof pl.isRange === 'boolean' ? pl.isRange : parsed.isRange,
      };
    })
    .slice(0, 60);
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  open,
  onClose,
  user,
  isAdmin,
  adminCheckError,
  onRecheckAdmin,
  products,
  musicConfig,
}) => {
  const [activeTab, setActiveTab] = useState<'pricelist' | 'music'>('pricelist');
  const [search, setSearch] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [uidCopied, setUidCopied] = useState(false);
  const [actionStatus, setActionStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);

  // Music editor draft state synced when admin switches to music tab
  const [musicDraft, setMusicDraft] = useState<MusicConfig>(musicConfig);

  const openMusicTab = () => {
    setMusicDraft({ ...musicConfig });
    setEditing(null);
    setActiveTab('music');
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...products]
      .sort((a, b) => a.order - b.order)
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }, [products, search]);

  if (!open) return null;

  const notify = (type: 'success' | 'error', message: string) => {
    setActionStatus({ type, message });
    window.setTimeout(() => {
      setActionStatus((curr) => (curr?.message === message ? null : curr));
    }, 3500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setAuthError('Email dan password wajib diisi ya.');
      return;
    }

    setLoggingIn(true);
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      setPassword('');
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setAuthError(
          `Email atau password salah (${code}). Pastikan akun sudah dibuat di Firebase project "${activeFirebaseInfo.projectId}" → Authentication → Users.`,
        );
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError(
          `Metode Email/Password belum diaktifkan (${code}). Buka Firebase project "${activeFirebaseInfo.projectId}" → Authentication → Sign-in method → Email/Password → Enable.`,
        );
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Domain "${window.location.hostname}" belum diizinkan (${code}). Tambahkan persis "${window.location.hostname}" di Firebase Console → Authentication → Settings → Authorized domains.`,
        );
      } else if (code === 'auth/invalid-api-key' || code === 'auth/configuration-not-found') {
        setAuthError(
          `Konfigurasi Firebase tidak valid (${code}). Cek VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, dan VITE_FIREBASE_APP_ID di Vercel lalu Redeploy.`,
        );
      } else if (code === 'auth/invalid-email') {
        setAuthError(`Format email tidak valid (${code}).`);
      } else if (code === 'auth/network-request-failed') {
        setAuthError(`Koneksi ke Firebase gagal (${code}). Cek internet atau coba matikan ad-blocker.`);
      } else if (code === 'auth/too-many-requests') {
        setAuthError(`Terlalu banyak percobaan gagal (${code}). Tunggu sebentar lalu coba lagi ya.`);
      } else {
        setAuthError(
          err instanceof Error
            ? `Gagal login${code ? ` (${code})` : ''}: ${err.message}`
            : 'Gagal login admin. Coba lagi ya!',
        );
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setUidCopied(true);
      window.setTimeout(() => setUidCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = user.uid;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setUidCopied(true);
        window.setTimeout(() => setUidCopied(false), 2000);
      } finally {
        ta.remove();
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setEditing(null);
  };

  const startNewProduct = () => {
    setIsNew(true);
    setEditing({
      id: '',
      name: '',
      category: 'apps BikIn PintAr',
      logoKey: 'custom',
      description: '',
      accentColor: '#e86b99',
      order: products.length + 1,
      active: true,
      notes: '',
      plans: [
        {
          id: `pl-${Date.now()}`,
          group: 'SHARING',
          label: '1 bulan',
          priceText: '15K',
          price: 15000,
          isRange: false,
        },
      ],
    });
  };

  const startEditProduct = (p: Product) => {
    setIsNew(false);
    setEditing({
      ...p,
      notes: p.notes || '',
      plans: p.plans.map((pl) => ({ ...pl })),
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !isAdmin) return;

    const cleanName = editing.name.trim().slice(0, 60);
    if (!cleanName) {
      notify('error', 'Nama aplikasi wajib diisi.');
      return;
    }

    const docId = (isNew ? slugifyId(editing.id || cleanName) : editing.id).slice(0, 80);
    if (!docId || !/^[a-zA-Z0-9_\-]+$/.test(docId)) {
      notify('error', 'ID produk hanya boleh huruf, angka, tanda strip, atau underscore.');
      return;
    }

    const cleanPlans = sanitizePlans(editing.plans);
    if (cleanPlans.length === 0) {
      notify('error', 'Tambahkan minimal 1 opsi durasi / harga.');
      return;
    }

    setBusy(true);
    try {
      const ref = doc(db, 'products', docId);
      const existsInCloud = editing.source === 'cloud' && !isNew;

      if (existsInCloud) {
        const updatePayload: Record<string, unknown> = {
          name: cleanName,
          category: editing.category,
          logoKey: (editing.logoKey || 'custom').slice(0, 40),
          description: (editing.description || '').trim().slice(0, 200),
          accentColor: (editing.accentColor || '#e86b99').slice(0, 20),
          order: Math.max(0, Math.min(10000, Math.round(Number(editing.order) || 0))),
          active: Boolean(editing.active),
          notes: (editing.notes || '').trim().slice(0, 300),
          plans: cleanPlans,
          updatedAt: serverTimestamp(),
        };
        await updateDoc(ref, updatePayload);
      } else {
        const createPayload: Record<string, unknown> = {
          id: docId,
          name: cleanName,
          category: editing.category,
          logoKey: (editing.logoKey || 'custom').slice(0, 40),
          description: (editing.description || '').trim().slice(0, 200),
          accentColor: (editing.accentColor || '#e86b99').slice(0, 20),
          order: Math.max(0, Math.min(10000, Math.round(Number(editing.order) || 0))),
          active: Boolean(editing.active),
          notes: (editing.notes || '').trim().slice(0, 300),
          plans: cleanPlans,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(ref, createPayload);
      }

      notify('success', `${cleanName} berhasil disimpan permanen & live!`);
      setEditing(null);
    } catch (err) {
      notify('error', 'Gagal menyimpan perubahan ke Firestore. Pastikan akun admin sudah terverifikasi.');
      try {
        handleFirestoreError(err, OperationType.WRITE, `products/${docId}`);
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (p: Product) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      const ref = doc(db, 'products', p.id);
      if (p.source === 'cloud') {
        await updateDoc(ref, {
          active: !p.active,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          id: p.id,
          name: p.name.slice(0, 60),
          category: p.category,
          logoKey: p.logoKey.slice(0, 40),
          description: p.description.slice(0, 200),
          accentColor: p.accentColor.slice(0, 20),
          order: Math.round(p.order),
          active: !p.active,
          notes: (p.notes || '').slice(0, 300),
          plans: sanitizePlans(p.plans),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      notify('success', `${p.name} sekarang ${!p.active ? 'ditampilkan' : 'disembunyikan'}.`);
    } catch (err) {
      notify('error', 'Gagal mengubah status produk.');
      try {
        handleFirestoreError(err, OperationType.WRITE, `products/${p.id}`);
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCloudDoc = async (p: Product) => {
    if (!isAdmin || p.source !== 'cloud') return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'products', p.id));
      notify(
        'success',
        DEFAULT_PRODUCTS.some((d) => d.id === p.id)
          ? `${p.name} dikembalikan ke harga bawaan.`
          : `${p.name} dihapus permanen.`,
      );
      if (editing?.id === p.id) setEditing(null);
    } catch (err) {
      notify('error', 'Gagal menghapus produk.');
      try {
        handleFirestoreError(err, OperationType.DELETE, `products/${p.id}`);
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSyncAllDefaults = async () => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      const batch = writeBatch(db);
      for (const item of DEFAULT_PRODUCTS) {
        const ref = doc(db, 'products', item.id);
        batch.set(ref, {
          id: item.id,
          name: item.name,
          category: item.category,
          logoKey: item.logoKey,
          description: item.description,
          accentColor: item.accentColor,
          order: item.order,
          active: true,
          notes: item.notes || '',
          plans: sanitizePlans(item.plans),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      notify('success', `Semua ${DEFAULT_PRODUCTS.length} aplikasi pricelist berhasil disimpan ke Firestore!`);
    } catch (err) {
      notify('error', 'Gagal menyinkronkan pricelist awal.');
      try {
        handleFirestoreError(err, OperationType.WRITE, 'products');
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const updatePlanField = (
    idx: number,
    field: keyof ProductPlan,
    value: string | number | boolean,
  ) => {
    if (!editing) return;
    const nextPlans = editing.plans.map((pl, i) => {
      if (i !== idx) return pl;
      const updated = { ...pl, [field]: value };
      if (field === 'priceText' && typeof value === 'string') {
        const parsed = parsePriceToNumber(value);
        updated.price = parsed.price;
        updated.isRange = parsed.isRange;
      }
      return updated;
    });
    setEditing({ ...editing, plans: nextPlans });
  };

  const addPlanRow = () => {
    if (!editing || editing.plans.length >= 60) return;
    const lastGroup = editing.plans[editing.plans.length - 1]?.group || 'SHARING';
    setEditing({
      ...editing,
      plans: [
        ...editing.plans,
        {
          id: `pl-${Date.now()}-${editing.plans.length}`,
          group: lastGroup,
          label: '1 bulan',
          priceText: '15K',
          price: 15000,
          isRange: false,
        },
      ],
    });
  };

  const removePlanRow = (idx: number) => {
    if (!editing) return;
    setEditing({
      ...editing,
      plans: editing.plans.filter((_, i) => i !== idx),
    });
  };

  const handleSaveMusic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    const cleanTitle = musicDraft.title.trim().slice(0, 80);
    const cleanArtist = musicDraft.artist.trim().slice(0, 60);
    const cleanUrl = musicDraft.url.trim().slice(0, 500);

    if (!cleanTitle) {
      notify('error', 'Judul lagu wajib diisi.');
      return;
    }
    if (!/^(https?:\/\/.+|\/audio\/[a-zA-Z0-9_\-]+\.(mp3|m4a|wav|ogg))$/i.test(cleanUrl)) {
      notify('error', 'URL lagu harus https://..., http://..., atau /audio/nama-file.mp3');
      return;
    }

    let embedId = '';
    if (musicDraft.sourceType === 'tiktok') {
      embedId = (
        extractTikTokVideoId(cleanUrl) ||
        musicDraft.embedId?.trim() ||
        ''
      ).slice(0, 40);
    } else if (musicDraft.sourceType === 'youtube') {
      embedId = (
        extractYouTubeId(cleanUrl) ||
        musicDraft.embedId?.trim() ||
        ''
      ).slice(0, 40);
    }

    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        title: cleanTitle,
        artist: cleanArtist,
        sourceType: musicDraft.sourceType,
        url: cleanUrl,
        originalShortUrl: (musicDraft.originalShortUrl || cleanUrl).trim().slice(0, 500),
        embedId,
        enabled: Boolean(musicDraft.enabled),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'settings', 'music'), payload);
      notify('success', 'Pengaturan lagu tersimpan permanen & langsung live!');
    } catch (err) {
      notify('error', 'Gagal menyimpan lagu ke Firestore. Cek izin admin.');
      try {
        handleFirestoreError(err, OperationType.WRITE, 'settings/music');
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResetDefaultMusic = () => {
    setMusicDraft({ ...DEFAULT_MUSIC_CONFIG });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Panel Admin Pricelist TOKO CICIM"
    >
      <div
        className="absolute inset-0 bg-[#4a2d36]/45 backdrop-blur-[3px]"
        onClick={onClose}
      />

      <div className="relative w-full max-w-5xl max-h-[92vh] bg-[#fffaf5] rounded-[2rem] border-2 border-sakura shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-sakura/50 bg-gradient-to-r from-butter-soft via-white to-sakura-soft flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-berry leading-none">
              Admin Pricelist
            </h2>
            <p className="text-xs font-semibold text-cocoa-soft mt-1">
              Ubah & tambah harga — langsung tersimpan permanen & tampil real-time!
            </p>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[40px] px-3 py-1.5 rounded-full bg-white border border-sakura text-xs font-bold text-cocoa-soft hover:text-berry flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel admin"
              className="min-w-[42px] min-h-[42px] rounded-full bg-white border border-sakura text-cocoa flex items-center justify-center hover:bg-sakura-soft cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Toast */}
        {actionStatus && (
          <div
            className={`px-5 py-2.5 text-xs font-bold flex items-center gap-2 ${
              actionStatus.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-b border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-b border-rose-200'
            }`}
          >
            {actionStatus.type === 'success' && <Check className="w-4 h-4" />}
            <span>{actionStatus.message}</span>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {!user ? (
            <form
              onSubmit={handleLogin}
              className="max-w-sm mx-auto py-8 space-y-4"
            >
              <div className="text-center space-y-1.5">
                <p className="text-5xl">🔐</p>
                <h3 className="font-display text-2xl text-cocoa">
                  Login Admin TOKO CICIM
                </h3>
                <p className="text-xs sm:text-sm text-cocoa-soft leading-relaxed">
                  Masuk pakai email &amp; password admin yang sudah kamu buat di
                  Firebase Console.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-bold text-cocoa mb-1"
                  >
                    Email Admin
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@emailkamu.com"
                    className="w-full min-h-[44px] px-4 rounded-2xl bg-white border border-sakura focus:border-berry focus:outline-none focus:ring-2 focus:ring-sakura/60 text-sm text-cocoa"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-bold text-cocoa mb-1"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password admin"
                      className="w-full min-h-[44px] pl-4 pr-11 rounded-2xl bg-white border border-sakura focus:border-berry focus:outline-none focus:ring-2 focus:ring-sakura/60 text-sm text-cocoa"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                      className="min-w-[38px] min-h-[38px] rounded-full text-cocoa-soft hover:text-berry flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {authError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-berry text-white font-bold text-sm shadow-md hover:bg-sakura-deep inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                {loggingIn ? 'Memeriksa...' : 'Masuk Admin'}
              </button>

              <p className="text-[11px] text-center text-cocoa-soft leading-relaxed">
                Terhubung ke project Firebase:{' '}
                <strong className="font-mono text-cocoa">{activeFirebaseInfo.projectId}</strong>
                <br />
                Database:{' '}
                <span className="font-mono">{activeFirebaseInfo.databaseId}</span>
                {' · '}Domain:{' '}
                <span className="font-mono">{typeof window !== 'undefined' ? window.location.hostname : ''}</span>
              </p>
            </form>
          ) : !isAdmin ? (
            <div className="max-w-md mx-auto py-8 text-center space-y-4">
              <p className="text-5xl">🛠️</p>
              <h3 className="font-display text-2xl text-cocoa">
                Akun belum didaftarkan jadi admin
              </h3>
              <p className="text-xs sm:text-sm text-cocoa-soft leading-relaxed">
                Kamu berhasil login sebagai <strong>{user.email}</strong> di project{' '}
                <code className="font-mono text-[11px]">{activeFirebaseInfo.projectId}</code>,
                tapi UID akun ini belum terbaca di koleksi Firestore{' '}
                <code className="font-mono text-[11px]">admins</code>. Tambahkan
                dokumen dengan ID di bawah ini di Firebase Console → Firestore:
              </p>

              {adminCheckError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-left"
                >
                  {adminCheckError}
                </p>
              )}

              <div className="rounded-2xl bg-white border border-sakura p-3 flex items-center justify-between gap-2 text-left">
                <code className="text-[11px] font-mono text-cocoa break-all">
                  {user.uid}
                </code>
                <button
                  type="button"
                  onClick={handleCopyUid}
                  className="min-h-[36px] px-3 rounded-full bg-butter-soft border border-butter-deep text-xs font-bold text-cocoa flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {uidCopied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  {uidCopied ? 'Disalin' : 'Salin'}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {onRecheckAdmin && (
                  <button
                    type="button"
                    onClick={() => void onRecheckAdmin()}
                    className="min-h-[44px] px-5 py-2.5 rounded-full bg-butter border border-butter-deep font-bold text-sm text-cocoa hover:bg-butter-deep/60 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Cek Ulang Status Admin
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-white border border-sakura font-bold text-sm text-cocoa hover:bg-sakura-soft cursor-pointer"
                >
                  Keluar / Ganti Akun
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Admin Tab Switcher */}
              <div className="flex items-center gap-2 border-b border-sakura/50 pb-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('pricelist')}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-all ${
                    activeTab === 'pricelist'
                      ? 'bg-berry text-white shadow-sm'
                      : 'bg-butter-soft text-cocoa-soft hover:bg-butter hover:text-cocoa'
                  }`}
                >
                  Pricelist ({products.length})
                </button>
                <button
                  type="button"
                  onClick={openMusicTab}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${
                    activeTab === 'music'
                      ? 'bg-berry text-white shadow-sm'
                      : 'bg-butter-soft text-cocoa-soft hover:bg-butter hover:text-cocoa'
                  }`}
                >
                  <Music className="w-4 h-4" />
                  Lagu Toko
                </button>
              </div>

              {activeTab === 'music' ? (
                <form onSubmit={handleSaveMusic} className="space-y-4 max-w-2xl">
                  <div>
                    <h3 className="font-display text-2xl text-cocoa">
                      Atur Lagu Website (Permanen)
                    </h3>
                    <p className="text-xs text-cocoa-soft mt-0.5">
                      Bisa pakai link video <strong>TikTok</strong> (format panjang dengan{' '}
                      <code className="font-mono text-[11px]">/video/ID</code>),{' '}
                      <strong>YouTube</strong>, atau link <strong>MP3/WAV/M4A langsung</strong>.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-cocoa mb-1">
                        Judul Lagu *
                      </label>
                      <input
                        type="text"
                        maxLength={80}
                        required
                        value={musicDraft.title}
                        onChange={(e) =>
                          setMusicDraft({ ...musicDraft, title: e.target.value })
                        }
                        placeholder="Lagu Pilihan TOKO CICIM"
                        className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-cocoa mb-1">
                        Nama Kreator / Penyanyi
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={musicDraft.artist}
                        onChange={(e) =>
                          setMusicDraft({ ...musicDraft, artist: e.target.value })
                        }
                        placeholder="@leozpreset"
                        className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-cocoa mb-1">
                        Tipe Sumber Lagu
                      </label>
                      <select
                        value={musicDraft.sourceType}
                        onChange={(e) =>
                          setMusicDraft({
                            ...musicDraft,
                            sourceType: e.target.value as MusicSourceType,
                          })
                        }
                        className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm"
                      >
                        <option value="tiktok">TikTok Video Embed (bersuara)</option>
                        <option value="audio">Link MP3 / Audio Langsung</option>
                        <option value="youtube">YouTube Embed (bersuara)</option>
                      </select>
                    </div>

                    <div className="flex items-end">
                      <label className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura flex items-center justify-between text-xs font-bold cursor-pointer">
                        <span>Tampilkan pemutar lagu di web</span>
                        <input
                          type="checkbox"
                          checked={musicDraft.enabled}
                          onChange={(e) =>
                            setMusicDraft({ ...musicDraft, enabled: e.target.checked })
                          }
                          className="accent-berry w-4 h-4"
                        />
                      </label>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-cocoa mb-1">
                        URL Lagu / Video *
                      </label>
                      <input
                        type="text"
                        maxLength={500}
                        required
                        value={musicDraft.url}
                        onChange={(e) => {
                          const nextUrl = e.target.value;
                          const detected = detectMusicSource(nextUrl);
                          setMusicDraft({
                            ...musicDraft,
                            url: nextUrl,
                            sourceType: detected.sourceType,
                            embedId: detected.embedId || musicDraft.embedId,
                          });
                        }}
                        placeholder="/audio/toko-cicim.mp3 atau https://.../lagu.mp3"
                        className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm"
                      />
                    </div>

                    {musicDraft.sourceType === 'tiktok' && (
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-cocoa mb-1">
                          ID Video TikTok (otomatis terisi dari URL)
                        </label>
                        <input
                          type="text"
                          maxLength={40}
                          value={musicDraft.embedId || ''}
                          onChange={(e) =>
                            setMusicDraft({
                              ...musicDraft,
                              embedId: e.target.value.replace(/[^\d]/g, ''),
                            })
                          }
                          placeholder="7460416368530197766"
                          className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm font-mono tabular-nums"
                        />
                      </div>
                    )}

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-cocoa mb-1">
                        Link Asli / Pendek (opsional untuk tombol &ldquo;Buka sumber asli&rdquo;)
                      </label>
                      <input
                        type="url"
                        maxLength={500}
                        value={musicDraft.originalShortUrl || ''}
                        onChange={(e) =>
                          setMusicDraft({
                            ...musicDraft,
                            originalShortUrl: e.target.value,
                          })
                        }
                        placeholder="https://www.tiktok.com/t/ZS9aoCSWMGrvu-VQobc/"
                        className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sakura/50">
                    <button
                      type="button"
                      onClick={handleResetDefaultMusic}
                      className="min-h-[42px] px-4 py-2 rounded-full bg-white border border-sakura text-xs font-bold text-cocoa-soft hover:bg-sakura-soft cursor-pointer"
                    >
                      Kembalikan Lagu Awal
                    </button>
                    <button
                      type="submit"
                      disabled={busy}
                      className="min-h-[44px] px-6 py-2 rounded-full bg-berry text-white font-bold text-sm shadow-md hover:bg-sakura-deep flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      {busy ? 'Menyimpan...' : 'Simpan Lagu Permanen'}
                    </button>
                  </div>
                </form>
              ) : editing ? (
            /* Editor Form */
            <form onSubmit={handleSaveProduct} className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-2xl text-cocoa">
                  {isNew ? 'Tambah Aplikasi Baru' : `Edit ${editing.name}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="text-xs font-bold text-cocoa-soft hover:text-berry underline underline-offset-2 cursor-pointer"
                >
                  Kembali ke daftar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-cocoa mb-1">
                    Nama Aplikasi *
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    required
                    value={editing.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditing({
                        ...editing,
                        name: val,
                        id: isNew ? slugifyId(val) : editing.id,
                      });
                    }}
                    placeholder="Contoh: SPOTIFY"
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-cocoa mb-1">
                    Kategori *
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-cocoa mb-1">
                    Gaya Logo
                  </label>
                  <div className="flex items-center gap-2">
                    <AppLogo logoKey={editing.logoKey} name={editing.name || 'AP'} size="sm" />
                    <select
                      value={editing.logoKey}
                      onChange={(e) =>
                        setEditing({ ...editing, logoKey: e.target.value })
                      }
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-sakura text-sm"
                    >
                      {LOGO_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-cocoa mb-1">
                    Deskripsi Singkat
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={editing.description}
                    onChange={(e) =>
                      setEditing({ ...editing, description: e.target.value })
                    }
                    placeholder="Deskripsi lucu aplikasi..."
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm"
                  />
                </div>

                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-cocoa mb-1">
                      Urutan Tampil
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={10000}
                      value={editing.order}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          order: parseInt(e.target.value, 10) || 0,
                        })
                      }
                      className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm tabular-nums"
                    />
                  </div>
                  <label className="min-h-[42px] px-3 rounded-xl bg-white border border-sakura flex items-center gap-2 text-xs font-bold cursor-pointer whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={editing.active}
                      onChange={(e) =>
                        setEditing({ ...editing, active: e.target.checked })
                      }
                      className="accent-berry w-4 h-4"
                    />
                    Tampil
                  </label>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-bold text-cocoa mb-1">
                    Catatan Harga (opsional)
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={editing.notes || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, notes: e.target.value })
                    }
                    placeholder="Misal: Harga FH +5K–10K atau syarat garansi singkat"
                    className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-sakura text-sm"
                  />
                </div>
              </div>

              {/* Plans Table */}
              <div className="pt-2 border-t border-sakura/50">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div>
                    <h4 className="font-bold text-sm text-cocoa">
                      Daftar Paket & Harga ({editing.plans.length}/60)
                    </h4>
                    <p className="text-[11px] text-cocoa-soft">
                      Harga otomatis terhitung ke keranjang saat ditulis seperti &ldquo;15K&rdquo;, &ldquo;45K&rdquo;, atau range &ldquo;80K–85K&rdquo;.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addPlanRow}
                    disabled={editing.plans.length >= 60}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-butter text-cocoa font-bold text-xs border border-butter-deep hover:bg-butter-deep/60 flex items-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Baris
                  </button>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {editing.plans.map((pl, idx) => (
                    <div
                      key={pl.id || idx}
                      className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-xl border border-sakura/60"
                    >
                      <input
                        type="text"
                        maxLength={60}
                        value={pl.group}
                        onChange={(e) => updatePlanField(idx, 'group', e.target.value)}
                        placeholder="Tipe (SHARING)"
                        aria-label="Tipe paket"
                        className="col-span-12 sm:col-span-4 min-h-[38px] px-2.5 rounded-lg border border-sakura/50 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        maxLength={80}
                        value={pl.label}
                        onChange={(e) => updatePlanField(idx, 'label', e.target.value)}
                        placeholder="Durasi (1 bulan)"
                        aria-label="Durasi paket"
                        className="col-span-7 sm:col-span-4 min-h-[38px] px-2.5 rounded-lg border border-sakura/50 text-xs"
                      />
                      <input
                        type="text"
                        maxLength={40}
                        value={pl.priceText}
                        onChange={(e) => updatePlanField(idx, 'priceText', e.target.value)}
                        placeholder="Harga (15K)"
                        aria-label="Teks harga"
                        className="col-span-4 sm:col-span-3 min-h-[38px] px-2.5 rounded-lg border border-sakura/50 text-xs font-bold text-berry tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => removePlanRow(idx)}
                        aria-label="Hapus baris harga"
                        className="col-span-1 min-h-[38px] rounded-lg text-cocoa-soft hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-sakura/50">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="min-h-[44px] px-5 py-2 rounded-full bg-white border border-sakura text-sm font-bold text-cocoa-soft hover:bg-sakura-soft cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="min-h-[44px] px-6 py-2 rounded-full bg-berry text-white font-bold text-sm shadow-md hover:bg-sakura-deep flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {busy ? 'Menyimpan...' : 'Simpan Permanen'}
                </button>
              </div>
            </form>
          ) : (
            /* Product List */
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-berry/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari aplikasi di admin..."
                    className="w-full min-h-[42px] pl-10 pr-4 rounded-full bg-white border border-sakura text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSyncAllDefaults}
                    className="min-h-[42px] px-4 py-2 rounded-full bg-butter-soft border border-butter-deep text-cocoa font-bold text-xs hover:bg-butter flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <CloudUpload className="w-4 h-4 text-berry" />
                    Sinkron Semua Awal
                  </button>
                  <button
                    type="button"
                    onClick={startNewProduct}
                    className="min-h-[42px] px-4 py-2 rounded-full bg-berry text-white font-bold text-xs hover:bg-sakura-deep flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Aplikasi
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${
                      p.active
                        ? 'bg-white border-sakura/60'
                        : 'bg-slate-50/90 border-slate-200 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AppLogo logoKey={p.logoKey} name={p.name} size="sm" />
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-cocoa truncate">
                          {p.name}
                        </p>
                        <p className="text-[11px] font-semibold text-cocoa-soft tabular-nums">
                          {p.category} · {p.plans.length} paket ·{' '}
                          {p.source === 'cloud' ? 'Tersimpan Cloud' : 'Bawaan'}
                          {!p.active ? ' · Disembunyikan' : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p)}
                        title={p.active ? 'Sembunyikan' : 'Tampilkan'}
                        aria-label={p.active ? `Sembunyikan ${p.name}` : `Tampilkan ${p.name}`}
                        className="min-w-[36px] min-h-[36px] rounded-full hover:bg-sakura-soft text-cocoa-soft flex items-center justify-center cursor-pointer"
                      >
                        {p.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditProduct(p)}
                        aria-label={`Edit ${p.name}`}
                        className="min-w-[36px] min-h-[36px] rounded-full hover:bg-butter text-berry flex items-center justify-center cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {p.source === 'cloud' && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCloudDoc(p)}
                          title="Hapus dari Cloud"
                          aria-label={`Hapus ${p.name} dari cloud`}
                          className="min-w-[36px] min-h-[36px] rounded-full hover:bg-rose-50 text-cocoa-soft hover:text-rose-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
