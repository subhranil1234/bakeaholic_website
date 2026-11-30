import { useState, type ChangeEvent } from 'react';
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { compressImageFile, saveMediaBlob } from '../../services/mediaDb';
import { generateId } from '../../utils/format';
import { MediaImage } from '../../components/common/MediaImage';

export function AdminMediaPage() {
  const mediaLibrary = useBakeryStore((s) => s.mediaLibrary);
  const addMediaAsset = useBakeryStore((s) => s.addMediaAsset);
  const replaceMediaAsset = useBakeryStore((s) => s.replaceMediaAsset);
  const deleteMediaAsset = useBakeryStore((s) => s.deleteMediaAsset);
  const showToast = useBakeryStore((s) => s.showToast);

  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressImageFile(file);
      const id = generateId('media');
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
      showToast(`Uploaded "${file.name}" to IndexedDB media store.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (assetId: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const url = await saveMediaBlob(assetId, compressed.blob);
      replaceMediaAsset(assetId, {
        name: file.name,
        mimeType: compressed.mimeType,
        sizeBytes: compressed.sizeBytes,
        source: 'uploaded',
        url,
      });
      showToast(`Replaced media asset "${file.name}".`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Replace failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D8DF] bg-white p-4">
        <div>
          <h2 className="text-base font-extrabold text-[#33201E]">
            IndexedDB Media Library ({mediaLibrary.length} assets)
          </h2>
          <p className="text-xs text-[#33201E]/65">
            Uploaded photographs are compressed to WebP and persisted in IndexedDB (not
            LocalStorage). Active asset deletion is safely guarded.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#CC117B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#8C1556]">
          <ImagePlus className="h-4 w-4" />
          {uploading ? 'Optimising...' : 'Upload Photograph'}
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="sr-only"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {mediaLibrary.map((asset) => (
          <div
            key={asset.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E8D8DF] bg-white p-3"
          >
            <div>
              <MediaImage
                src={asset.url}
                alt={asset.name}
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
              <p className="mt-2 truncate text-xs font-bold text-[#33201E]">{asset.name}</p>
              <p className="text-[11px] text-[#33201E]/60">
                {Math.round(asset.sizeBytes / 1024)} KB · {asset.source}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#E8D8DF] pt-2.5">
              <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-[#8C1556] hover:text-[#CC117B]">
                <RefreshCw className="h-3 w-3" />
                Replace
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleReplace(asset.id, e)}
                  className="sr-only"
                />
              </label>
              <button
                type="button"
                onClick={async () => {
                  const res = await deleteMediaAsset(asset.id);
                  if (!res.ok) {
                    showToast(res.reason ?? 'Asset is in use.');
                  } else {
                    showToast(`Removed "${asset.name}".`);
                  }
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C53030]"
              >
                <Trash2 className="h-3 w-3" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
