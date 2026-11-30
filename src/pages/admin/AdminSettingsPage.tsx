import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, RotateCcw, Save } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { compressImageFile, saveMediaBlob } from '../../services/mediaDb';
import { generateId } from '../../utils/format';
import { MediaImage } from '../../components/common/MediaImage';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export function AdminSettingsPage() {
  const settings = useBakeryStore((s) => s.settings);
  const updateSettings = useBakeryStore((s) => s.updateSettings);
  const resetDemoData = useBakeryStore((s) => s.resetDemoData);
  const addMediaAsset = useBakeryStore((s) => s.addMediaAsset);
  const showToast = useBakeryStore((s) => s.showToast);

  const [draft, setDraft] = useState(settings);
  const [areasText, setAreasText] = useState(settings.deliveryAreas.join(', '));
  const [confirmReset, setConfirmReset] = useState(false);

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const id = generateId('logo');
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
      setDraft((d) => ({ ...d, logoUrl: url }));
      showToast('Logo uploaded — click Save Settings to apply.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Logo upload failed.');
    }
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...draft,
      deliveryAreas: areasText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    showToast('Business settings saved and updated across the storefront.');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-[#E8D8DF] bg-white p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8D8DF] pb-4">
          <h2 className="text-base font-extrabold text-[#33201E]">
            Business Identity &amp; Storefront Settings
          </h2>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#CC117B] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#8C1556]"
          >
            <Save className="h-4 w-4" />
            Save Settings
          </button>
        </div>

        <div className="flex items-center gap-4">
          <MediaImage
            src={draft.logoUrl}
            alt="Business logo"
            className="h-16 w-16 rounded-full border border-[#E8D8DF] object-cover"
          />
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8D8DF] px-3.5 py-2 text-xs font-semibold">
            <ImagePlus className="h-4 w-4 text-[#CC117B]" />
            Upload Custom Logo
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="sr-only"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">Business Name</label>
            <input
              type="text"
              value={draft.businessName}
              onChange={(e) => setDraft({ ...draft, businessName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">Tagline</label>
            <input
              type="text"
              value={draft.tagline}
              onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">Phone Number</label>
            <input
              type="text"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">
              WhatsApp Number (digits with country code)
            </label>
            <input
              type="text"
              value={draft.whatsappNumber}
              onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">Email Address</label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">Opening Hours</label>
            <input
              type="text"
              value={draft.openingHours}
              onChange={(e) => setDraft({ ...draft, openingHours: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#8C1556]">Store Address</label>
            <input
              type="text"
              value={draft.storeAddress}
              onChange={(e) => setDraft({ ...draft, storeAddress: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">Google Maps Link</label>
            <input
              type="url"
              value={draft.googleMapsLink}
              onChange={(e) => setDraft({ ...draft, googleMapsLink: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">
              Google Business Review Link
            </label>
            <input
              type="url"
              value={draft.googleReviewLink}
              onChange={(e) => setDraft({ ...draft, googleReviewLink: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">
              Delivery Areas (comma-separated)
            </label>
            <input
              type="text"
              value={areasText}
              onChange={(e) => setAreasText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">
              Base Delivery Charge (₹)
            </label>
            <input
              type="number"
              value={draft.baseDeliveryCharge}
              onChange={(e) =>
                setDraft({ ...draft, baseDeliveryCharge: Number(e.target.value) || 0 })
              }
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">SEO Title</label>
            <input
              type="text"
              value={draft.seoTitle}
              onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">SEO Description</label>
            <input
              type="text"
              value={draft.seoDescription}
              onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-2 text-xs font-bold">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.pickupAvailable}
              onChange={(e) => setDraft({ ...draft, pickupAvailable: e.target.checked })}
              className="accent-[#CC117B]"
            />
            Pickup Available
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.deliveryAvailable}
              onChange={(e) => setDraft({ ...draft, deliveryAvailable: e.target.checked })}
              className="accent-[#CC117B]"
            />
            Delivery Available
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.showDemoPlaceholdersNotice}
              onChange={(e) =>
                setDraft({ ...draft, showDemoPlaceholdersNotice: e.target.checked })
              }
              className="accent-[#CC117B]"
            />
            Show Demo Placeholder Notice on Visit Page
          </label>
        </div>
      </form>

      {/* Reset Demo Data */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C53030]/30 bg-white p-5">
        <div>
          <h3 className="text-sm font-extrabold text-[#C53030]">Reset Demonstration Data</h3>
          <p className="text-xs text-[#33201E]/70">
            Restores the initial seeded products, 15 Addaholic items, Bake Wall entries, and clears
            uploaded IndexedDB media.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C53030] px-4 py-2 text-xs font-bold text-[#C53030] hover:bg-[#C53030] hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Demo Data
        </button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset All Demonstration Data?"
        message="This will erase any edited products, submitted enquiries, and uploaded IndexedDB photos and restore the original demo seed."
        confirmLabel="Yes, Reset Demo"
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          await resetDemoData();
          setConfirmReset(false);
        }}
      />
    </div>
  );
}
