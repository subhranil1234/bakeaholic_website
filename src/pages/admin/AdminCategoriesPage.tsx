import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Trash2,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { compressImageFile, saveMediaBlob } from '../../services/mediaDb';
import { generateId } from '../../utils/format';
import type { Category } from '../../types/domain';
import { MediaImage } from '../../components/common/MediaImage';

export function AdminCategoriesPage() {
  const categories = useBakeryStore((s) => s.categories);
  const products = useBakeryStore((s) => s.products);
  const addCategory = useBakeryStore((s) => s.addCategory);
  const updateCategory = useBakeryStore((s) => s.updateCategory);
  const deleteCategory = useBakeryStore((s) => s.deleteCategory);
  const reorderCategories = useBakeryStore((s) => s.reorderCategories);
  const addMediaAsset = useBakeryStore((s) => s.addMediaAsset);
  const showToast = useBakeryStore((s) => s.showToast);

  const sorted = useMemo(
    () => [...categories].sort((a, b) => a.order - b.order),
    [categories]
  );

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/assets/images/hero-celebration-cake.jpg');
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [fallbackId, setFallbackId] = useState('');

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>, onDone: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const id = generateId('catimg');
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
      showToast('Category image uploaded.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCategory({
      name: name.trim(),
      description: description.trim() || 'Custom bakery category',
      image,
      order: sorted.length + 1,
      visible: true,
    });
    setName('');
    setDescription('');
    showToast('Category added.');
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const ids = sorted.map((c) => c.id);
    [ids[idx], ids[target]] = [ids[target], ids[idx]];
    reorderCategories(ids);
  };

  const assignedCount = (catId: string) =>
    products.filter((p) => p.categoryId === catId).length;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Add Category Form */}
      <form
        onSubmit={handleCreate}
        className="h-fit space-y-4 rounded-2xl border border-[#E8D8DF] bg-white p-5 lg:col-span-4"
      >
        <h2 className="text-base font-extrabold text-[#33201E]">Create Category</h2>
        <div>
          <label className="block text-xs font-bold text-[#8C1556]">Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Festive Cheesecakes"
            className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#8C1556]">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-center gap-3">
          <MediaImage src={image} alt="Category" className="h-12 w-12 rounded-lg object-cover" />
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8D8DF] px-3 py-2 text-xs font-semibold">
            <ImagePlus className="h-4 w-4 text-[#CC117B]" />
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
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#CC117B] py-2.5 text-xs font-bold text-white hover:bg-[#8C1556]"
        >
          <Plus className="h-4 w-4" />
          Create Category
        </button>
      </form>

      {/* Category List */}
      <div className="space-y-3 lg:col-span-8">
        {sorted.map((cat, idx) => {
          const count = assignedCount(cat.id);
          return (
            <div
              key={cat.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8D8DF] bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <MediaImage
                  src={cat.image}
                  alt={cat.name}
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <div>
                  <p className="font-bold text-[#33201E]">{cat.name}</p>
                  <p className="text-xs text-[#33201E]/65">
                    {count} product(s) · Order #{cat.order}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="rounded-lg border border-[#E8D8DF] p-1.5 disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === sorted.length - 1}
                  aria-label="Move down"
                  className="rounded-lg border border-[#E8D8DF] p-1.5 disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateCategory(cat.id, { visible: !cat.visible })}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                    cat.visible
                      ? 'border-[#287D4F]/30 text-[#287D4F]'
                      : 'border-gray-300 text-gray-500'
                  }`}
                >
                  {cat.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {cat.visible ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCat(cat)}
                  className="rounded-lg border border-[#E8D8DF] p-1.5"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const other = sorted.find((c) => c.id !== cat.id);
                    setFallbackId(other?.id ?? '');
                    setDeleteTarget(cat);
                  }}
                  className="rounded-lg border border-[#E8D8DF] p-1.5 text-[#C53030]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Modal */}
      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#33201E]/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6">
            <h3 className="text-base font-extrabold">Edit Category</h3>
            <input
              type="text"
              value={editingCat.name}
              onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={editingCat.description}
              onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="rounded-lg border px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateCategory(editingCat.id, {
                    name: editingCat.name,
                    description: editingCat.description,
                  });
                  setEditingCat(null);
                  showToast('Category updated.');
                }}
                className="rounded-lg bg-[#CC117B] px-4 py-2 text-xs font-bold text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Safe Delete / Reassign Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#33201E]/50 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6">
            <h3 className="text-base font-extrabold text-[#C53030]">
              Delete “{deleteTarget.name}”?
            </h3>
            {assignedCount(deleteTarget.id) > 0 ? (
              <div className="space-y-2 text-xs">
                <p className="text-[#33201E]/80">
                  {assignedCount(deleteTarget.id)} product(s) belong to this category. Choose a
                  reassignment category so no product records become orphaned:
                </p>
                <select
                  value={fallbackId}
                  onChange={(e) => setFallbackId(e.target.value)}
                  className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
                >
                  {sorted
                    .filter((c) => c.id !== deleteTarget.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        Move to: {c.name}
                      </option>
                    ))}
                </select>
              </div>
            ) : (
              <p className="text-xs text-[#33201E]/75">
                No products are currently assigned to this category.
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = deleteCategory(
                    deleteTarget.id,
                    assignedCount(deleteTarget.id) > 0 ? fallbackId : undefined
                  );
                  if (!res.ok) {
                    showToast(res.reason ?? 'Cannot delete category.');
                  } else {
                    showToast(`Removed category "${deleteTarget.name}".`);
                  }
                  setDeleteTarget(null);
                }}
                className="rounded-lg bg-[#C53030] px-4 py-2 text-xs font-bold text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
