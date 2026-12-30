import React, { useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
  type ProductPlan,
} from '../types';
import { AppLogo } from './AppLogo';
import { formatCompactK } from '../lib/firebase';

interface PricelistSectionProps {
  products: Product[];
  loadingCloud: boolean;
  onAddToCart: (product: Product, plan: ProductPlan) => void;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, plan: ProductPlan) => void;
}

const FEATURED_SECTIONS: {
  key: ProductCategory;
  title: string;
  subtitle: string;
}[] = [
  {
    key: 'apps BikIn PintAr',
    title: '🍿 apps BikIn PintAr 🤪',
    subtitle: 'AI super kece buat nugas, kerja, & ngoding sat-set',
  },
  {
    key: 'apps MengEdit',
    title: '🍿 apps MengEdit 🤪',
    subtitle: 'Bikin foto, desain & video makin aesthetic pol',
  },
  {
    key: 'apps mEnongton',
    title: '🍿 apps mEnongton 🤪',
    subtitle: 'Marathon film, series & drakor hemat anti iklan',
  },
];

const FEATURED_KEYS = new Set<ProductCategory>(FEATURED_SECTIONS.map((s) => s.key));

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const groups = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const p of product.plans) {
      const g = p.group || 'UMUM';
      if (!seen.has(g)) {
        seen.add(g);
        list.push(g);
      }
    }
    return list;
  }, [product.plans]);

  const [selectedGroup, setSelectedGroup] = useState<string>(groups[0] || 'UMUM');
  const activeGroup = groups.includes(selectedGroup) ? selectedGroup : groups[0] || 'UMUM';

  const groupPlans = useMemo(
    () => product.plans.filter((p) => (p.group || 'UMUM') === activeGroup),
    [product.plans, activeGroup],
  );

  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    groupPlans[0]?.id || '',
  );
  const selectedPlan =
    groupPlans.find((p) => p.id === selectedPlanId) || groupPlans[0];

  const [justAdded, setJustAdded] = useState(false);

  const lowestPrice = useMemo(() => {
    const numeric = product.plans.filter((p) => p.price > 0 && !p.isRange);
    if (numeric.length === 0) return null;
    return Math.min(...numeric.map((p) => p.price));
  }, [product.plans]);

  const handleGroupChange = (g: string) => {
    setSelectedGroup(g);
    const first = product.plans.find((p) => (p.group || 'UMUM') === g);
    if (first) setSelectedPlanId(first.id);
  };

  const handleAdd = () => {
    if (!selectedPlan) return;
    onAddToCart(product, selectedPlan);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="w-[310px] sm:w-[390px] lg:w-[420px] shrink-0 snap-start cicim-card cicim-card-hover rounded-[1.6rem] p-4 flex flex-col justify-between">
      <div>
        {/* Top Row: Logo + Title + Lowest Price */}
        <div className="flex items-center gap-3 mb-2.5">
          <AppLogo logoKey={product.logoKey} name={product.name} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-xl sm:text-[1.3rem] tracking-wide text-cocoa truncate leading-tight">
                {product.name}
              </h3>
              {lowestPrice !== null ? (
                <span className="text-xs font-bold text-berry tabular-nums whitespace-nowrap shrink-0">
                  mulai {formatCompactK(lowestPrice)}
                </span>
              ) : (
                <span className="text-xs font-bold text-cocoa-soft whitespace-nowrap shrink-0">
                  cek harga
                </span>
              )}
            </div>
            <p className="text-[11px] font-semibold text-cocoa-soft mt-0.5 truncate">
              {product.category}
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">{product.plans.length} opsi</span>
            </p>
            <p className="text-[11px] text-cocoa-soft/90 truncate">
              {product.description}
            </p>
          </div>
        </div>

        {/* Group selector tabs */}
        {groups.length > 1 ? (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 mb-2">
            {groups.map((g) => {
              const isActive = g === activeGroup;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleGroupChange(g)}
                  className={`min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-berry text-white shadow-sm'
                      : 'bg-sakura-soft/85 text-cocoa-soft hover:bg-sakura/70 hover:text-cocoa'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-[11px] font-bold text-berry/90 tracking-wide mb-2">
            Tipe: {activeGroup}
          </p>
        )}

        {/* Compact 2-column landscape duration/price grid */}
        <div className="grid grid-cols-2 gap-1.5 max-h-[146px] overflow-y-auto pr-0.5 mb-2.5">
          {groupPlans.map((plan) => {
            const isSelected = selectedPlan?.id === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPlanId(plan.id)}
                className={`min-h-[42px] px-2.5 py-1.5 rounded-xl border text-left flex flex-col justify-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-butter-soft border-berry/75 text-cocoa shadow-sm'
                    : 'bg-white/80 border-sakura/55 text-cocoa-soft hover:border-sakura-deep/60 hover:bg-white'
                }`}
              >
                <span className="text-[11px] font-bold leading-tight truncate">
                  {plan.label}
                </span>
                <span
                  className={`text-xs font-extrabold tabular-nums leading-tight ${
                    isSelected ? 'text-berry' : 'text-cocoa'
                  }`}
                >
                  {plan.priceText}
                </span>
              </button>
            );
          })}
        </div>

        {/* Optional short pricing note */}
        {product.notes && (
          <p className="text-[11px] leading-snug text-cocoa-soft bg-butter-soft/80 rounded-xl px-2.5 py-1.5 mb-2.5 line-clamp-2">
            {product.notes}
          </p>
        )}
      </div>

      {/* Contiguous purchase row */}
      <div className="pt-2.5 border-t border-sakura/45 flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold text-cocoa-soft truncate">
            {selectedPlan ? `${selectedPlan.group} · ${selectedPlan.label}` : 'Pilih paket'}
          </p>
          <p className="font-display text-lg sm:text-xl text-berry leading-tight tabular-nums">
            {selectedPlan ? selectedPlan.priceText : '-'}
          </p>
        </div>

        <button
          type="button"
          disabled={!selectedPlan}
          onClick={handleAdd}
          className={`min-h-[42px] px-4 py-2 rounded-full font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-[0.97] cursor-pointer disabled:opacity-50 ${
            justAdded
              ? 'bg-emerald-500 text-white shadow-md'
              : 'bg-gradient-to-r from-[#e86b99] to-[#c94578] text-white shadow-[0_6px_14px_-4px_rgba(184,59,106,0.5)] hover:brightness-105'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4" />
              Masuk!
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Keranjang
            </>
          )}
        </button>
      </div>
    </article>
  );
};

interface SectionRowProps {
  title: string;
  subtitle?: string;
  items: Product[];
  onAddToCart: (product: Product, plan: ProductPlan) => void;
}

const SectionRow: React.FC<SectionRowProps> = ({
  title,
  subtitle,
  items,
  onAddToCart,
}) => {
  const rowRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const scrollRow = (direction: 'left' | 'right') => {
    const el = rowRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.78);
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-end justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <h3 className="font-display text-2xl sm:text-[1.7rem] text-cocoa tracking-wide leading-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs font-semibold text-cocoa-soft leading-snug">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-bold text-berry tabular-nums bg-white/85 border border-sakura/70 px-2.5 py-1 rounded-full">
            {items.length} app
          </span>
          {items.length > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => scrollRow('left')}
                aria-label={`Geser ${title} ke kiri`}
                className="min-w-[36px] min-h-[36px] rounded-full bg-white/95 border border-sakura text-berry hover:bg-butter-soft shadow-sm flex items-center justify-center active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRow('right')}
                aria-label={`Geser ${title} ke kanan`}
                className="min-w-[36px] min-h-[36px] rounded-full bg-white/95 border border-sakura text-berry hover:bg-butter-soft shadow-sm flex items-center justify-center active:scale-95 transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={rowRef}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 pt-0.5 px-0.5 scroll-smooth items-stretch"
      >
        {items.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </div>
  );
};

export const PricelistSection: React.FC<PricelistSectionProps> = ({
  products,
  loadingCloud,
  onAddToCart,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ProductCategory>(
    'Semua',
  );

  const visibleProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => p.active !== false)
      .filter((p) => selectedCategory === 'Semua' || p.category === selectedCategory)
      .filter((p) => {
        if (!q) return true;
        if (p.name.toLowerCase().includes(q)) return true;
        if (p.category.toLowerCase().includes(q)) return true;
        if (p.description.toLowerCase().includes(q)) return true;
        return p.plans.some(
          (pl) =>
            pl.group.toLowerCase().includes(q) || pl.label.toLowerCase().includes(q),
        );
      })
      .sort((a, b) => a.order - b.order);
  }, [products, search, selectedCategory]);

  const groupedSections = useMemo(() => {
    const pintarItems = visibleProducts.filter((p) => p.category === 'apps BikIn PintAr');
    const editItems = visibleProducts.filter((p) => p.category === 'apps MengEdit');
    const coreNontonItems = visibleProducts.filter((p) => p.category === 'apps mEnongton');
    const extraNontonItems = visibleProducts.filter((p) => !FEATURED_KEYS.has(p.category));
    const nontonItems = [...coreNontonItems, ...extraNontonItems];

    return [
      {
        key: 'apps BikIn PintAr' as ProductCategory,
        title: '🍿 apps BikIn PintAr 🤪',
        subtitle: 'AI super kece buat nugas, kerja, & ngoding sat-set',
        items: pintarItems,
      },
      {
        key: 'apps MengEdit' as ProductCategory,
        title: '🍿 apps MengEdit 🤪',
        subtitle: 'Bikin foto, desain & video makin aesthetic pol',
        items: editItems,
      },
      {
        key: 'apps mEnongton' as ProductCategory,
        title: '🍿 apps mEnongton 🤪',
        subtitle: 'Marathon film, series, drakor, anime & TV hemat anti iklan',
        items: nontonItems,
      },
    ];
  }, [visibleProducts]);

  const categories: ('Semua' | ProductCategory)[] = [
    'Semua',
    ...PRODUCT_CATEGORIES,
  ];

  const isGroupedView = selectedCategory === 'Semua' && !search.trim();

  return (
    <section id="pricelist" className="py-6 sm:py-8 scroll-mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Compact Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <p className="font-hand text-xl sm:text-2xl text-berry leading-none">
              Geser ke samping buat pilih aplikasi
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-cocoa tracking-wide leading-tight">
              Pricelist TOKO CICIM
            </h2>
          </div>

          <span className="text-xs font-bold text-cocoa-soft tabular-nums">
            {visibleProducts.length} aplikasi
            {loadingCloud ? ' · sinkron...' : ''}
          </span>
        </div>

        {/* Compact Search & Filter Bar */}
        <div className="cicim-card rounded-[1.5rem] p-3 mb-5 flex flex-col lg:flex-row lg:items-center gap-2.5">
          <div className="relative lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-berry/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari ChatGPT, Canva, Netflix..."
              aria-label="Cari aplikasi premium"
              className="w-full min-h-[40px] pl-10 pr-9 rounded-full bg-white border border-sakura focus:border-berry focus:outline-none focus:ring-2 focus:ring-sakura/60 text-xs sm:text-sm font-medium text-cocoa placeholder:text-cocoa-soft/60"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Hapus pencarian"
                className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-full text-cocoa-soft hover:bg-sakura-soft absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-berry text-white shadow-sm'
                      : 'bg-butter-soft/90 text-cocoa-soft hover:bg-butter hover:text-cocoa'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grouped Landscape Carousels or Filtered Single Carousel */}
        {visibleProducts.length === 0 ? (
          <div className="cicim-card rounded-3xl p-8 text-center">
            <p className="text-3xl mb-1.5">🥺</p>
            <h3 className="font-display text-xl text-cocoa mb-1">
              Aplikasi nggak ketemu nih
            </h3>
            <p className="text-xs sm:text-sm text-cocoa-soft mb-3">
              Coba kata kunci lain atau pilih kategori &ldquo;Semua&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('Semua');
              }}
              className="min-h-[40px] px-5 py-2 rounded-full bg-berry text-white font-bold text-xs sm:text-sm hover:bg-sakura-deep cursor-pointer"
            >
              Tampilkan Semua
            </button>
          </div>
        ) : isGroupedView ? (
          <div className="space-y-7">
            {groupedSections.map((sec) => (
              <SectionRow
                key={sec.title}
                title={sec.title}
                subtitle={sec.subtitle}
                items={sec.items}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <SectionRow
            title={
              selectedCategory !== 'Semua'
                ? FEATURED_SECTIONS.find((s) => s.key === selectedCategory)?.title ||
                  selectedCategory
                : `Hasil pencarian "${search.trim()}"`
            }
            items={visibleProducts}
            onAddToCart={onAddToCart}
          />
        )}
      </div>
    </section>
  );
};
