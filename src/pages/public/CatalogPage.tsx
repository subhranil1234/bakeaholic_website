import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CakeSlice, Search, Sparkles } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { ProductCard } from '../../components/product/ProductCard';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOccasion = searchParams.get('occasion') ?? 'All';

  const catalogContent = useBakeryStore((s) => s.content.catalog);
  const products = useBakeryStore((s) => s.products);
  const categories = useBakeryStore((s) => s.categories);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedOccasion, setSelectedOccasion] = useState<string>(initialOccasion);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible).sort((a, b) => a.order - b.order),
    [categories]
  );

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const allOccasions = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.occasions.forEach((o) => set.add(o)));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (!p.published) return false;
      const cat = categories.find((c) => c.id === p.categoryId);
      if (cat && !cat.visible) return false;
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (selectedOccasion !== 'All' && !p.occasions.includes(selectedOccasion)) return false;
      if (onlyAvailable && !p.available) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${p.name} ${p.description} ${p.flavours.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, categories, selectedCategory, selectedOccasion, onlyAvailable, query]);

  const handleOccasionChange = (occ: string) => {
    setSelectedOccasion(occ);
    if (occ === 'All') {
      searchParams.delete('occasion');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ occasion: occ }, { replace: true });
    }
  };

  return (
    <div className="editorial-paper">
      {/* Header & Two Primary Branches */}
      <section className="border-b border-[#E8D8DF] bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#CC117B]">
              Two Ways to Celebrate
            </p>
            <h1
              className="mt-2 font-editorial font-bold text-[#33201E]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)' }}
            >
              {catalogContent.pageTitle}
            </h1>
            <p className="mt-3 text-base text-[#33201E]/75">{catalogContent.pageSubtitle}</p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {/* Branch A */}
            <a
              href="#choose-your-cake"
              className="group flex flex-col justify-between rounded-3xl border-2 border-[#CC117B] bg-[#FFF7F9] p-6 transition hover:shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CC117B] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                    <CakeSlice className="h-3.5 w-3.5" />
                    Ready-Made Collection
                  </span>
                  <ArrowRight className="h-5 w-5 text-[#CC117B] transition group-hover:translate-x-1" />
                </div>
                <h2 className="mt-4 font-editorial text-2xl font-bold text-[#33201E]">
                  {catalogContent.branchATitle}
                </h2>
                <p className="mt-1.5 text-sm text-[#33201E]/75">
                  {catalogContent.branchADescription}
                </p>
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                Browse {filteredProducts.length} visible cakes below ↓
              </p>
            </a>

            {/* Branch B */}
            <Link
              to="/catalog/customise"
              className="group flex flex-col justify-between rounded-3xl border-2 border-[#8C1556]/40 bg-gradient-to-br from-[#8C1556] to-[#CC117B] p-6 text-white transition hover:shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                    <Sparkles className="h-3.5 w-3.5" />
                    Custom Studio
                  </span>
                  <ArrowRight className="h-5 w-5 text-white transition group-hover:translate-x-1" />
                </div>
                <h2 className="mt-4 font-editorial text-2xl font-bold text-white">
                  {catalogContent.branchBTitle}
                </h2>
                <p className="mt-1.5 text-sm text-white/85">
                  {catalogContent.branchBDescription}
                </p>
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#FFCA00]">
                Launch Step-by-Step Customiser →
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Branch A — Browse & Filter Ready-Made Cakes */}
      <section id="choose-your-cake" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Filter Controls */}
        <div className="rounded-2xl border border-[#E8D8DF] bg-white p-4 shadow-2xs sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#33201E]/45" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search cakes, flavours (e.g., Truffle, Berry)..."
                aria-label="Search cakes"
                className="w-full rounded-xl border border-[#E8D8DF] bg-[#FFF7F9] py-2.5 pr-4 pl-10 text-sm"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedOccasion}
                onChange={(e) => handleOccasionChange(e.target.value)}
                aria-label="Filter by occasion"
                className="w-full rounded-xl border border-[#E8D8DF] bg-[#FFF7F9] px-3.5 py-2.5 text-sm"
              >
                {allOccasions.map((occ) => (
                  <option key={occ} value={occ}>
                    Occasion: {occ}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 md:col-span-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#33201E]">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="h-4 w-4 accent-[#CC117B]"
                />
                Available only
              </label>

              {(query || selectedCategory !== 'all' || selectedOccasion !== 'All' || onlyAvailable) && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedCategory('all');
                    handleOccasionChange('All');
                    setOnlyAvailable(false);
                  }}
                  className="text-xs font-bold text-[#CC117B] underline"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Category Pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                selectedCategory === 'all'
                  ? 'bg-[#CC117B] text-white'
                  : 'border border-[#E8D8DF] bg-[#FFF7F9] text-[#33201E]/80 hover:border-[#CC117B]'
              }`}
            >
              All Categories
            </button>
            {visibleCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  selectedCategory === cat.id
                    ? 'bg-[#CC117B] text-white'
                    : 'border border-[#E8D8DF] bg-[#FFF7F9] text-[#33201E]/80 hover:border-[#CC117B]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#E8D8DF] bg-white p-12 text-center">
            <p className="font-editorial text-2xl font-bold text-[#33201E]">
              No matching cakes found
            </p>
            <p className="mt-2 text-sm text-[#33201E]/70">
              Try adjusting your filters or create a bespoke cake in Bake Your Cake.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/catalog/customise"
                className="rounded-full bg-[#CC117B] px-6 py-2.5 text-sm font-semibold text-white"
              >
                Go to Bake Your Cake
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                categoryName={categoryMap.get(product.categoryId)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
