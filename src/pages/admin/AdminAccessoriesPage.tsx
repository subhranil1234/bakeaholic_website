import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Edit3, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { compressImageFile, saveMediaBlob } from '../../services/mediaDb';
import { formatINR, generateId } from '../../utils/format';
import type { Accessory } from '../../types/domain';
import { MediaImage } from '../../components/common/MediaImage';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export function AdminAccessoriesPage() {
  const accessories = useBakeryStore((s) => s.accessories);
  const addAccessory = useBakeryStore((s) => s.addAccessory);
  const updateAccessory = useBakeryStore((s) => s.updateAccessory);
  const deleteAccessory = useBakeryStore((s) => s.deleteAccessory);
  const addMediaAsset = useBakeryStore((s) => s.addMediaAsset);
  const showToast = useBakeryStore((s) => s.showToast);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(90);
  const [image, setImage] = useState('/assets/images/party-accessories.jpg');
  const [editing, setEditing] = useState<Accessory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Accessory | null>(null);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>, onDone: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const id = generateId('accimg');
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
      showToast('Accessory photograph uploaded.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAccessory({
      name: name.trim(),
      description: description.trim() || 'Celebration add-on',
      image,
      price: Number(price) || 0,
      available: true,
      recommended: true,
    });
    setName('');
    setDescription('');
    setPrice(90);
    showToast('Accessory added to ordering workflow.');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="h-fit space-y-4 rounded-2xl border border-[#E8D8DF] bg-white p-5 lg:col-span-4"
      >
        <h2 className="text-base font-extrabold text-[#33201E]">Add Celebration Accessory</h2>
        <div>
          <label className="block text-xs font-bold text-[#8C1556]">Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Pastel Spiral Candles"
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
        <div>
          <label className="block text-xs font-bold text-[#8C1556]">Price (₹)</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value) || 0)}
            className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-center gap-3">
          <MediaImage src={image} alt="Accessory" className="h-12 w-12 rounded-lg object-cover" />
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
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#CC117B] py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          Add Accessory
        </button>
      </form>

      <div className="space-y-3 lg:col-span-8">
        {accessories.map((acc) => (
          <div
            key={acc.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8D8DF] bg-white p-4"
          >
            <div className="flex items-center gap-3">
              <MediaImage
                src={acc.image}
                alt={acc.name}
                className="h-14 w-14 rounded-xl object-cover"
              />
              <div>
                <p className="font-bold text-[#33201E]">{acc.name}</p>
                <p className="text-xs text-[#33201E]/65">{formatINR(acc.price)}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => updateAccessory(acc.id, { available: !acc.available })}
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  acc.available
                    ? 'bg-[#287D4F]/15 text-[#287D4F]'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {acc.available ? 'Available' : 'Unavailable'}
              </button>
              <button
                type="button"
                onClick={() => updateAccessory(acc.id, { recommended: !acc.recommended })}
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  acc.recommended
                    ? 'bg-[#F8DCE9] text-[#8C1556]'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {acc.recommended ? 'Shown in Popup' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(acc)}
                className="rounded-lg border border-[#E8D8DF] p-1.5"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(acc)}
                className="rounded-lg border border-[#E8D8DF] p-1.5 text-[#C53030]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#33201E]/50 p-4">
          <div className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Edit Accessory</h3>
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
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={editing.price}
              onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) || 0 })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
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
                  updateAccessory(editing.id, editing);
                  setEditing(null);
                  showToast('Accessory updated.');
                }}
                className="rounded-lg bg-[#CC117B] px-4 py-2 text-xs font-bold text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Accessory?"
        message={`Remove "${deleteTarget?.name}" from party accessories?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteAccessory(deleteTarget.id);
            showToast('Accessory deleted.');
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
