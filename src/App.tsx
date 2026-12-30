/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, getDoc, limit, onSnapshot, query } from 'firebase/firestore';
import { ShoppingBag } from 'lucide-react';
import { DEFAULT_PRODUCTS } from './data/products';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './lib/firebase';
import {
  DEFAULT_MUSIC_CONFIG,
  STORE_INFO,
  type CartItem,
  type MusicConfig,
  type MusicSourceType,
  type Product,
  type ProductCategory,
  type ProductPlan,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingDecor } from './components/FloatingDecor';
import { HeroSection } from './components/HeroSection';
import { PricelistSection } from './components/PricelistSection';
import { CartDrawer } from './components/CartDrawer';
import { TestimoniSection } from './components/TestimoniSection';
import { HowToOrderFooter } from './components/HowToOrderFooter';
import { AdminPanel } from './components/AdminPanel';
import { MusicPlayer } from './components/MusicPlayer';

const CART_STORAGE_KEY = 'toko_cicim_cart_v1';
const NAME_STORAGE_KEY = 'toko_cicim_buyer_v1';
const NOTE_STORAGE_KEY = 'toko_cicim_note_v1';

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function StorefrontApp() {
  const [cloudProducts, setCloudProducts] = useState<Product[]>([]);
  const [loadingCloud, setLoadingCloud] = useState(true);
  const [musicConfig, setMusicConfig] = useState<MusicConfig>(DEFAULT_MUSIC_CONFIG);

  const [cart, setCart] = useState<CartItem[]>(() => readStoredCart());
  const [buyerName, setBuyerName] = useState<string>(() => {
    try {
      return localStorage.getItem(NAME_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [buyerNote, setBuyerNote] = useState<string>(() => {
    try {
      return localStorage.getItem(NOTE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [adminOpen, setAdminOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckError, setAdminCheckError] = useState<string | null>(null);

  const verifyAdminStatus = async (currentUser: User | null) => {
    setAdminCheckError(null);
    if (!currentUser) {
      setIsAdmin(false);
      return;
    }
    if (
      STORE_INFO.adminUids.includes(currentUser.uid) ||
      (currentUser.emailVerified &&
        currentUser.email?.toLowerCase() === STORE_INFO.adminEmail.toLowerCase())
    ) {
      setIsAdmin(true);
      return;
    }
    try {
      const snap = await getDoc(doc(db, 'admins', currentUser.uid));
      setIsAdmin(snap.exists());
    } catch (err) {
      setIsAdmin(false);
      setAdminCheckError(
        err instanceof Error
          ? `Gagal mengecek status admin di Firestore: ${err.message}`
          : 'Gagal mengecek koleksi admins di Firestore.',
      );
    }
  };

  // Startup Firestore probe
  useEffect(() => {
    void testConnection();
  }, []);

  // Auth listener for admin privileges (Email/Password or allowlisted UID)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      void verifyAdminStatus(currentUser);
    });
    return unsub;
  }, []);

  // Real-time Firestore listener for pricelist overrides & additions
  useEffect(() => {
    const path = 'products';
    const q = query(collection(db, path), limit(150));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const docs: Product[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: typeof data.id === 'string' ? data.id : d.id,
            name: typeof data.name === 'string' ? data.name : d.id,
            category: (data.category as ProductCategory) || 'Lainnya',
            logoKey: typeof data.logoKey === 'string' ? data.logoKey : 'custom',
            description: typeof data.description === 'string' ? data.description : '',
            accentColor:
              typeof data.accentColor === 'string' ? data.accentColor : '#e86b99',
            order: typeof data.order === 'number' ? data.order : 99,
            active: data.active !== false,
            notes: typeof data.notes === 'string' ? data.notes : '',
            plans: Array.isArray(data.plans) ? data.plans : [],
            source: 'cloud',
          };
        });
        setCloudProducts(docs);
        setLoadingCloud(false);
      },
      (err) => {
        setLoadingCloud(false);
        try {
          handleFirestoreError(err, OperationType.LIST, path);
        } catch {
          // Keep default pricelist visible smoothly if offline or unconfigured.
        }
      },
    );
    return unsub;
  }, []);

  // Real-time Firestore listener for storefront music settings
  useEffect(() => {
    const path = 'settings/music';
    const unsub = onSnapshot(
      doc(db, 'settings', 'music'),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        const st = data.sourceType;
        const validSource: MusicSourceType =
          st === 'tiktok' || st === 'audio' || st === 'youtube' ? st : 'tiktok';
        setMusicConfig({
          title: typeof data.title === 'string' && data.title.trim() ? data.title : DEFAULT_MUSIC_CONFIG.title,
          artist: typeof data.artist === 'string' ? data.artist : '',
          sourceType: validSource,
          url: typeof data.url === 'string' && data.url.trim() ? data.url : DEFAULT_MUSIC_CONFIG.url,
          originalShortUrl:
            typeof data.originalShortUrl === 'string'
              ? data.originalShortUrl
              : DEFAULT_MUSIC_CONFIG.originalShortUrl,
          embedId: typeof data.embedId === 'string' ? data.embedId : '',
          enabled: data.enabled !== false,
          updatedAt: data.updatedAt || null,
        });
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.GET, path);
        } catch {
          // Fallback silently to DEFAULT_MUSIC_CONFIG.
        }
      },
    );
    return unsub;
  }, []);

  // Merge cloud products over built-in defaults (cloud always wins for matching IDs,
  // except untouched legacy pre-update seed docs for the 7 apps mEnongton items).
  const mergedProducts = useMemo(() => {
    const LEGACY_MENONGTON_PLAN_IDS: Record<string, string> = {
      netflix: 'nf-norenew-note',
      'amazon-prime': 'ap-sh-1m-4u',
      youtube: 'yt-mix-4m',
      'disney-plus': 'dp-pre-1d6u',
      viu: 'viu-anl-1d',
      loklok: 'll-bsh-1d',
      'we-tv': 'wt-sh-1m8u',
    };

    const map = new Map<string, Product>();
    for (const def of DEFAULT_PRODUCTS) {
      map.set(def.id, { ...def, source: 'default' });
    }
    for (const cp of cloudProducts) {
      const legacyPlanId = LEGACY_MENONGTON_PLAN_IDS[cp.id];
      const isUntouchedLegacySeed =
        Boolean(legacyPlanId) &&
        cp.category !== 'apps mEnongton' &&
        cp.plans.some((pl) => pl.id === legacyPlanId);
      if (isUntouchedLegacySeed) {
        continue;
      }
      map.set(cp.id, { ...cp, source: 'cloud' });
    }
    return Array.from(map.values()).sort((a, b) => a.order - b.order);
  }, [cloudProducts]);

  const activeCount = useMemo(
    () => mergedProducts.filter((p) => p.active !== false).length,
    [mergedProducts],
  );

  // Persist cart only in localStorage (testimonials NEVER use localStorage)
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(NAME_STORAGE_KEY, buyerName);
    } catch {
      // ignore
    }
  }, [buyerName]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTE_STORAGE_KEY, buyerNote);
    } catch {
      // ignore
    }
  }, [buyerNote]);

  // Hash auto-scroll (e.g. /#testi or /#admin)
  useEffect(() => {
    const hash = window.location.hash;
    if (hash === '#admin') {
      setAdminOpen(true);
      return;
    }
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        window.setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth' });
        }, 180);
      }
    }
  }, []);

  // Subtle scroll reveal for main sections
  useEffect(() => {
    const sections = document.querySelectorAll('.reveal-section');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      sections.forEach((s) => s.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const totalCartQty = cart.reduce((acc, item) => acc + item.quantity, 0);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2000);
  };

  const handleAddToCart = (product: Product, plan: ProductPlan) => {
    const key = `${product.id}::${plan.id}`;
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          productName: product.name,
          logoKey: product.logoKey,
          planId: plan.id,
          group: plan.group,
          label: plan.label,
          priceText: plan.priceText,
          price: plan.price,
          isRange: plan.isRange,
          quantity: 1,
        },
      ];
    });
    showToast(`${product.name} (${plan.label}) masuk keranjang!`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Background image + pastel fallback + subtle veil */}
      <div className="cicim-bg-layer" aria-hidden="true" />
      <div className="cicim-bg-veil" aria-hidden="true" />

      {/* Ambient floating emojis & tap heart burst (pointer-events: none) */}
      <FloatingDecor />

      {/* Top Navigation Bar (clean 3-zone contract, compact <= 56px on mobile) */}
      <header className="sticky top-0 z-30 h-14 sm:h-16 bg-[#fffaf5]/85 backdrop-blur-md border-b border-sakura/55">
        <div className="max-w-6xl h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#home"
            className="font-display text-2xl sm:text-[1.65rem] shimmer-brand tracking-wide whitespace-nowrap shrink-0"
          >
            {STORE_INFO.name}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-cocoa-soft">
            <a
              href="#home"
              className="hover:text-berry transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </a>
            <a
              href="#pricelist"
              className="hover:text-berry transition-colors whitespace-nowrap shrink-0"
            >
              Pricelist
            </a>
            <a
              href="#testi"
              className="hover:text-berry transition-colors whitespace-nowrap shrink-0"
            >
              Testimoni
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="min-h-[40px] px-4 py-1.5 rounded-full bg-berry text-white text-xs sm:text-sm font-bold hover:bg-sakura-deep transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">Keranjang ({totalCartQty})</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 pb-8">
        <HeroSection
          onGoPricelist={() => scrollTo('pricelist')}
          onGoTesti={() => scrollTo('testi')}
          totalApps={activeCount}
        />

        <div className="reveal-section is-visible">
          <PricelistSection
            products={mergedProducts}
            loadingCloud={loadingCloud}
            onAddToCart={handleAddToCart}
          />
        </div>

        <div className="reveal-section">
          <TestimoniSection isAdmin={isAdmin} />
        </div>

        <div className="reveal-section">
          <HowToOrderFooter
            onOpenAdmin={() => setAdminOpen(true)}
            isAdmin={isAdmin}
          />
        </div>
      </main>

      {/* Floating Cart Button & Drawer */}
      <CartDrawer
        open={cartOpen}
        onOpen={() => setCartOpen(true)}
        onClose={() => setCartOpen(false)}
        items={cart}
        buyerName={buyerName}
        onBuyerNameChange={setBuyerName}
        buyerNote={buyerNote}
        onBuyerNoteChange={setBuyerNote}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />

      {/* Floating Music Player (bottom-left) */}
      <MusicPlayer config={musicConfig} />

      {/* Admin Real-Time Pricelist & Music Modal */}
      <AdminPanel
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        user={user}
        isAdmin={isAdmin}
        adminCheckError={adminCheckError}
        onRecheckAdmin={() => verifyAdminStatus(user)}
        products={mergedProducts}
        musicConfig={musicConfig}
      />

      {/* Subtle Add-to-Cart Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-24 right-5 z-50 max-w-xs px-4 py-2.5 rounded-2xl bg-cocoa text-butter-soft text-xs font-bold shadow-xl pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
