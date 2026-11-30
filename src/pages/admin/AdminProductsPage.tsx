import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Copy,
  Edit3,
  ImagePlus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { compressImageFile, saveMediaBlob } from '../../services/mediaDb';
import { formatINR, generateId } from '../../utils/format';
import type { Product, ProductVariant } from '../../types/domain';
import { MediaImage } from '../../components/common/MediaImage';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

type ProductDraft = Omit<Product, 'id' | 'slug' | 'createdAt' | 'updatedAt'>;

export function AdminProductsPage() {
  const products = useBakeryStore((s) => s.products);
  const categories = useBakeryStore((s) => s.categories);
  const mediaLibrary = useBakeryStore((s) => s.mediaLibrary);
  const addProduct = useBakeryStore((s) => s.addProduct);
  const updateProduct = useBakeryStore((s) => s.updateProduct);
  const deleteProduct = useBakeryStore((s) => s.deleteProduct);
  const duplicateProduct = useBakeryStore((s) => s.duplicateProduct);
  const addMediaAsset = useBakeryStore((s) => s.addMediaAsset);
  const showToast = useBakeryStore((s) => s.showToast);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const emptyDraft: ProductDraft = {
    name: '',
    description: '',
    categoryId: categories[0]?.id ?? '',
    occasions: ['Birthday'],
    images: [mediaLibrary[0]?.url ?? '/assets/images/hero-celebration-cake.jpg'],
    startingPrice: 900,
    sizes: ['6 inch'],
    weights: ['0.5 kg', '1 kg'],
    flavours: ['Vanilla Berry'],
    variants: [
      { id: generateId('var'), label: '0.5 kg · 6 inch · Vanilla Berry', weight: '0.5 kg', flavour: 'Vanilla Berry', price: 900, egglessAvailable: true },
    ],
    egglessAvailable: true,
    regularAvailable: true,
    preparationHours: 6,
    available: true,
    published: true,
    featured: false,
    bestselling: false,
  };

  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [occasionsInput, setOccasionsInput] = useState('Birthday');

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (!`${p.name} ${p.description}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [products, categoryFilter, query]);

  const openNew = () => {
    setDraft(emptyDraft);
    setOccasionsInput('Birthday');
    setEditingId('new');
  };

  const openEdit = (p: Product) => {
    setDraft({
      name: p.name,
      description: p.description,
      categoryId: p.categoryId,
      occasions: p.occasions,
      images: p.images,
      startingPrice: p.startingPrice,
      sizes: p.sizes,
      weights: p.weights,
      flavours: p.flavours,
      variants: p.variants,
      egglessAvailable: p.egglessAvailable,
      regularAvailable: p.regularAvailable,
      preparationHours: p.preparationHours,
      available: p.available,
      published: p.published,
      featured: p.featured,
      bestselling: p.bestselling,
    });
    setOccasionsInput(p.occasions.join(', '));
    setEditingId(p.id);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const id = generateId('prodimg');
      const url = await saveMediaBlob(id, compressed.blob);
      addMediaAsset({
        id,
        name: file.name,
        mimeType: compressed.mimeType,
        sizeBytes: compressed.sizeBytes,
        createdAt: new Date().toISOString(),
        source: 'uploaded',
        url,
      });
      setDraft((d) => ({ ...d, images: [...d.images, url] }));
      showToast('Product photograph uploaded to IndexedDB.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const addVariantRow = () => {
    const row: ProductVariant = {
      id: generateId('var'),
      label: '1 kg · Signature Flavour',
      weight: '1 kg',
      flavour: draft.flavours[0] ?? 'Classic',
      price: draft.startingPrice || 1200,
      egglessAvailable: true,
    };
    setDraft((d) => ({ ...d, variants: [...d.variants, row] }));
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      showToast('Product name is required.');
      return;
    }
    const cleanOccasions = occasionsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const minPrice =
      draft.variants.length > 0
        ? Math.min(...draft.variants.map((v) => Number(v.price) || 0))
        : Number(draft.startingPrice) || 0;

    const payload: ProductDraft = {
      ...draft,
      occasions: cleanOccasions.length ? cleanOccasions : ['Birthday'],
      startingPrice: minPrice,
      weights: Array.from(new Set(draft.variants.map((v) => v.weight).filter(Boolean))),
      flavours: Array.from(new Set(draft.variants.map((v) => v.flavour).filter(Boolean))),
    };

    if (editingId === 'new') {
      addProduct(payload);
      showToast(`Created product "${payload.name}".`);
    } else if (editingId) {
      updateProduct(editingId, payload);
      showToast(`Saved changes to "${payload.name}".`);
    }
    setEditingId(null);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D8DF] bg-white p-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#33201E]/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-[#E8D8DF] py-2 pr-3 pl-9 text-sm"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-[#E8D8DF] px-3 py-2 text-sm"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#CC117B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#8C1556]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Product Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E8D8DF] bg-white">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="border-b border-[#E8D8DF] bg-[#FFF7F9] text-[#8C1556]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Starting Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Flags</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-[#E8D8DF]/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <MediaImage
                      src={p.images[0]}
                      alt={p.name}
                      className="h-11 w-11 rounded-lg object-cover"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#33201E]">{p.name}</p>
                      <p className="text-[#33201E]/60">{p.variants.length} variant(s)</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">{categoryMap.get(p.categoryId) ?? 'Uncategorised'}</td>
                <td className="px-4 py-3 font-bold text-[#8C1556]">
                  {formatINR(p.startingPrice)}
                </td>
                <td className="px-4 py-3 space-x-1.5">
                  <button
                    type="button"
                    onClick={() => updateProduct(p.id, { available: !p.available })}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      p.available
                        ? 'bg-[#287D4F]/15 text-[#287D4F]'
                        : 'bg-[#C53030]/15 text-[#C53030]'
                    }`}
                  >
                    {p.available ? 'Available' : 'Unavailable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProduct(p.id, { published: !p.published })}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      p.published
                        ? 'bg-[#F8DCE9] text-[#8C1556]'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {p.published ? 'Published' : 'Hidden'}
                  </button>
                </td>
                <td className="px-4 py-3 text-[11px]">
                  {p.featured && <span className="mr-1 font-semibold text-[#CC117B]">Featured</span>}
                  {p.bestselling && <span className="font-semibold text-[#B7791F]">Bestseller</span>}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      title="Edit product"
                      className="rounded-lg border border-[#E8D8DF] p-1.5 hover:border-[#CC117B]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        duplicateProduct(p.id);
                        showToast(`Duplicated "${p.name}".`);
                      }}
                      title="Duplicate product"
                      className="rounded-lg border border-[#E8D8DF] p-1.5 hover:border-[#CC117B]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      title="Delete product"
                      className="rounded-lg border border-[#E8D8DF] p-1.5 text-[#C53030] hover:bg-[#C53030]/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {editingId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#33201E]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E8D8DF] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E8D8DF] pb-3">
              <h2 className="text-lg font-extrabold text-[#33201E]">
                {editingId === 'new' ? 'Add New Cake Product' : 'Edit Cake Product'}
              </h2>
              <button type="button" onClick={() => setEditingId(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#8C1556]">Product Name *</label>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#8C1556]">Category</label>
                  <select
                    value={draft.categoryId}
                    onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#8C1556]">Description</label>
                <textarea
                  rows={2}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#8C1556]">
                    Occasions (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={occasionsInput}
                    onChange={(e) => setOccasionsInput(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#8C1556]">
                    Preparation Hours
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={draft.preparationHours}
                    onChange={(e) =>
                      setDraft({ ...draft, preparationHours: Number(e.target.value) || 4 })
                    }
                    className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2"
                  />
                </div>
              </div>

              {/* Images */}
              <div>
                <label className="block text-xs font-bold text-[#8C1556]">
                  Product Photographs
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-2.5">
                  {draft.images.map((img, idx) => (
                    <div key={idx} className="relative">
                      <MediaImage
                        src={img}
                        alt="Product preview"
                        className="h-16 w-16 rounded-lg border border-[#E8D8DF] object-cover"
                      />
                      {draft.images.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              images: d.images.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute -top-1.5 -right-1.5 rounded-full bg-[#C53030] p-0.5 text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                  <label className="flex h-16 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-[#CC117B] px-3 text-xs font-semibold text-[#8C1556]">
                    <ImagePlus className="h-4 w-4" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* Variants */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#8C1556]">
                    Size / Weight / Flavour Variants
                  </label>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="text-xs font-bold text-[#CC117B] underline"
                  >
                    + Add Variant
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {draft.variants.map((v, idx) => (
                    <div key={v.id} className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        placeholder="Label"
                        value={v.label}
                        onChange={(e) => {
                          const next = [...draft.variants];
                          next[idx] = { ...v, label: e.target.value };
                          setDraft({ ...draft, variants: next });
                        }}
                        className="col-span-5 rounded-lg border border-[#E8D8DF] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Weight"
                        value={v.weight}
                        onChange={(e) => {
                          const next = [...draft.variants];
                          next[idx] = { ...v, weight: e.target.value };
                          setDraft({ ...draft, variants: next });
                        }}
                        className="col-span-2 rounded-lg border border-[#E8D8DF] px-2 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Flavour"
                        value={v.flavour}
                        onChange={(e) => {
                          const next = [...draft.variants];
                          next[idx] = { ...v, flavour: e.target.value };
                          setDraft({ ...draft, variants: next });
                        }}
                        className="col-span-2 rounded-lg border border-[#E8D8DF] px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="₹"
                        value={v.price}
                        onChange={(e) => {
                          const next = [...draft.variants];
                          next[idx] = { ...v, price: Number(e.target.value) || 0 };
                          setDraft({ ...draft, variants: next });
                        }}
                        className="col-span-2 rounded-lg border border-[#E8D8DF] px-2 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            variants: draft.variants.filter((_, i) => i !== idx),
                          })
                        }
                        className="col-span-1 text-[#C53030]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draft.available}
                    onChange={(e) => setDraft({ ...draft, available: e.target.checked })}
                    className="accent-[#CC117B]"
                  />
                  Available
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draft.published}
                    onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
                    className="accent-[#CC117B]"
                  />
                  Published
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draft.egglessAvailable}
                    onChange={(e) => setDraft({ ...draft, egglessAvailable: e.target.checked })}
                    className="accent-[#CC117B]"
                  />
                  Eggless Option
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draft.regularAvailable}
                    onChange={(e) => setDraft({ ...draft, regularAvailable: e.target.checked })}
                    className="accent-[#CC117B]"
                  />
                  Regular Option
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                    className="accent-[#CC117B]"
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draft.bestselling}
                    onChange={(e) => setDraft({ ...draft, bestselling: e.target.checked })}
                    className="accent-[#CC117B]"
                  />
                  Bestseller
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-[#E8D8DF] pt-4">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-lg border border-[#E8D8DF] px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#CC117B] px-5 py-2 text-xs font-bold text-white hover:bg-[#8C1556]"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product?"
        message={`Remove "${deleteTarget?.name}" from the catalogue? Existing order records will remain intact.`}
        confirmLabel="Delete Product"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteProduct(deleteTarget.id);
            showToast(`Deleted "${deleteTarget.name}".`);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
