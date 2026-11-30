import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Coffee,
  Edit3,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { compressImageFile, saveMediaBlob } from '../../services/mediaDb';
import { formatINR, generateId } from '../../utils/format';
import type { CafeItem } from '../../types/domain';
import { MediaImage } from '../../components/common/MediaImage';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export function AdminCafePage() {
  const cafeItems = useBakeryStore((s) => s.cafeItems);
  const settings = useBakeryStore((s) => s.settings);
  const updateSettings = useBakeryStore((s) => s.updateSettings);
  const addCafeItem = useBakeryStore((s) => s.addCafeItem);
  const updateCafeItem = useBakeryStore((s) => s.updateCafeItem);
  const deleteCafeItem = useBakeryStore((s) => s.deleteCafeItem);
  const reorderCafeItems = useBakeryStore((s) => s.reorderCafeItems);
  const addMediaAsset = useBakeryStore((s) => s.addMediaAsset);
  const showToast = useBakeryStore((s) => s.showToast);

  const sorted = useMemo(
    () => [...cafeItems].sort((a, b) => a.order - b.order),
    [cafeItems]
  );

  const activeCustomerCount = sorted.filter((c) => c.available && c.recommended).length;

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Pizza');
  const [price, setPrice] = useState(120);
  const [dietaryType, setDietaryType] = useState<'veg' | 'egg' | 'non-veg'>('veg');
  const [image, setImage] = useState('/assets/images/addaholic-spread.jpg');
  const [editing, setEditing] = useState<CafeItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CafeItem | null>(null);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>, onDone: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const id = generateId('cafeimg');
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
      onDone(url);
      showToast('Café dish photo uploaded.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCafeItem({
      name: name.trim(),
      category: category.trim(),
      price: Number(price) || 0,
      dietaryType,
      image,
      available: true,
      recommended: true,
      order: sorted.length + 1,
    });
    setName('');
    showToast(`Added "${name.trim()}" to Addaholic Café items.`);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const ids = sorted.map((c) => c.id);
    [ids[idx], ids[target]] = [ids[target], ids[idx]];
    reorderCafeItems(ids);
  };

  return (
    <div className="space-y-6">
      {/* Addaholic Banner & External Menu Link */}
      <div className="rounded-2xl border-2 border-[#641522] bg-[#641522] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFCA00] text-[#641522]">
              <Coffee className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#FFCA00]">
                Addaholic Food Recommendations Manager
              </h2>
              <p className="text-xs text-white/85">
                {Math.min(15, activeCustomerCount)} of max 15 active recommended items are shown in
                the customer ordering popup. Independent Addaholic DB is untouched.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="url"
              aria-label="External Addaholic Digital Menu URL"
              value={settings.addaholicMenuUrl}
              onChange={(e) => updateSettings({ addaholicMenuUrl: e.target.value })}
              className="w-64 rounded-lg border border-[#FFCA00]/40 bg-white/10 px-3 py-1.5 text-xs text-white placeholder:text-white/60"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreate}
          className="h-fit space-y-3.5 rounded-2xl border border-[#E8D8DF] bg-white p-5 lg:col-span-4"
        >
          <h3 className="text-base font-extrabold text-[#33201E]">Add Café Item</h3>
          <div>
            <label className="block text-xs font-bold text-[#641522]">Dish Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Chicken Cheese Sandwich"
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-[#641522]">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#641522]">Price (₹)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#641522]">Dietary Type</label>
            <select
              value={dietaryType}
              onChange={(e) => setDietaryType(e.target.value as 'veg' | 'egg' | 'non-veg')}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            >
              <option value="veg">Veg</option>
              <option value="egg">Egg</option>
              <option value="non-veg">Non-Veg</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <MediaImage src={image} alt="Cafe item" className="h-12 w-12 rounded-lg object-cover" />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8D8DF] px-3 py-2 text-xs font-semibold">
              <ImagePlus className="h-4 w-4 text-[#641522]" />
              Upload Photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleUpload(e, setImage)}
                className="sr-only"
              />
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#641522] py-2.5 text-xs font-bold text-[#FFCA00] hover:bg-[#4A0F19]"
          >
            <Plus className="h-4 w-4" />
            Add Café Dish
          </button>
        </form>

        <div className="space-y-2.5 lg:col-span-8">
          {sorted.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D8DF] bg-white p-3.5"
            >
              <div className="flex items-center gap-3">
                <MediaImage
                  src={item.image}
                  alt={item.name}
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <div>
                  <p className="text-sm font-bold text-[#33201E]">
                    #{item.order} · {item.name}
                  </p>
                  <p className="text-xs text-[#33201E]/65">
                    {item.category} · {formatINR(item.price)} · {item.dietaryType}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border border-[#E8D8DF] p-1.5 disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === sorted.length - 1}
                  className="rounded-lg border border-[#E8D8DF] p-1.5 disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateCafeItem(item.id, { available: !item.available })}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                    item.available
                      ? 'bg-[#287D4F]/15 text-[#287D4F]'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {item.available ? 'Available' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => updateCafeItem(item.id, { recommended: !item.recommended })}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                    item.recommended
                      ? 'bg-[#FFCA00]/35 text-[#641522]'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {item.recommended ? 'Recommended' : 'Excluded'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="rounded-lg border border-[#E8D8DF] p-1.5"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="rounded-lg border border-[#E8D8DF] p-1.5 text-[#C53030]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#33201E]/50 p-4">
          <div className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Edit Café Dish</h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="text"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={editing.price}
              onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) || 0 })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <div className="flex items-center gap-3">
              <MediaImage
                src={editing.image}
                alt={editing.name}
                className="h-12 w-12 rounded-lg object-cover"
              />
              <label className="cursor-pointer rounded-lg border border-[#E8D8DF] px-3 py-1.5 text-xs font-semibold">
                Replace Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleUpload(e, (url) => setEditing({ ...editing, image: url }))
                  }
                  className="sr-only"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateCafeItem(editing.id, editing);
                  setEditing(null);
                  showToast('Café item updated.');
                }}
                className="rounded-lg bg-[#641522] px-4 py-2 text-xs font-bold text-[#FFCA00]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Café Item?"
        message={`Remove "${deleteTarget?.name}" from Bakeaholic's Addaholic recommendations?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteCafeItem(deleteTarget.id);
            showToast('Café item deleted.');
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
