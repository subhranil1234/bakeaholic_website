import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  CheckCircle2,
  Heart,
  ImagePlus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { compressImageFile, saveMediaBlob } from '../../services/mediaDb';
import { formatShortDate, generateId } from '../../utils/format';
import { MediaImage } from '../../components/common/MediaImage';
import type { BakeWallSubmission } from '../../types/domain';

export function BakeWallPage() {
  const bakeWallContent = useBakeryStore((s) => s.content.bakeWall);
  const submissions = useBakeryStore((s) => s.bakeWall);
  const submitBakeWallMemory = useBakeryStore((s) => s.submitBakeWallMemory);
  const addMediaAsset = useBakeryStore((s) => s.addMediaAsset);
  const showToast = useBakeryStore((s) => s.showToast);

  const [occasionFilter, setOccasionFilter] = useState<string>('All');
  const [lightboxItem, setLightboxItem] = useState<BakeWallSubmission | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Form fields
  const [customerName, setCustomerName] = useState('');
  const [occasion, setOccasion] = useState('Birthday');
  const [caption, setCaption] = useState('');
  const [imageRef, setImageRef] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const approvedItems = useMemo(
    () => submissions.filter((s) => s.status === 'approved'),
    [submissions]
  );

  const occasions = useMemo(() => {
    const set = new Set<string>(approvedItems.map((i) => i.occasion));
    return ['All', ...Array.from(set)];
  }, [approvedItems]);

  const filtered = useMemo(() => {
    const list =
      occasionFilter === 'All'
        ? approvedItems
        : approvedItems.filter((i) => i.occasion === occasionFilter);
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [approvedItems, occasionFilter]);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg('');
    try {
      const compressed = await compressImageFile(file);
      const id = generateId('bwimg');
      const url = await saveMediaBlob(id, compressed.blob);
      addMediaAsset({
        id,
        name: `bakewall-${file.name}`,
        mimeType: compressed.mimeType,
        sizeBytes: compressed.sizeBytes,
        createdAt: new Date().toISOString(),
        source: 'uploaded',
        url,
      });
      setImageRef(url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!customerName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!imageRef) {
      setErrorMsg('Please upload a celebration photograph.');
      return;
    }
    if (!caption.trim()) {
      setErrorMsg('Please add a short caption or celebration story.');
      return;
    }
    if (!consentGiven) {
      setErrorMsg('Please confirm publication consent before submitting.');
      return;
    }

    submitBakeWallMemory({
      customerName: customerName.trim(),
      occasion,
      caption: caption.trim(),
      image: imageRef,
      consentGiven,
    });

    setCustomerName('');
    setCaption('');
    setImageRef('');
    setConsentGiven(false);
    setSubmittedNotice(true);
    setShowForm(false);
    showToast('Memory submitted! It awaits admin moderation before publishing.');
  };

  return (
    <div className="editorial-paper pb-16">
      <section className="border-b border-[#E8D8DF] bg-white py-12 sm:py-16">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-hand text-2xl font-bold text-[#CC117B]">
              Digital Celebration Scrapbook
            </p>
            <h1
              className="mt-1 font-editorial font-bold text-[#33201E]"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)' }}
            >
              {bakeWallContent.pageTitle}
            </h1>
            <p className="mt-3 text-base text-[#33201E]/75">
              {bakeWallContent.pageSubtitle}
            </p>
          </div>
          {bakeWallContent.allowSubmissions && (
            <button
              type="button"
              onClick={() => {
                setShowForm((prev) => !prev);
                setSubmittedNotice(false);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#CC117B] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8C1556]"
            >
              <Camera className="h-4 w-4" />
              {showForm ? 'Close Submission Form' : 'Share Your Celebration'}
            </button>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {submittedNotice && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#287D4F]/30 bg-[#287D4F]/10 p-4 text-sm text-[#287D4F]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Thank you for sharing your memory!</p>
              <p className="text-xs">
                Your submission is now in <strong>Pending</strong> status. Only approved memories
                appear publicly on the Bake Wall.
              </p>
            </div>
          </div>
        )}

        {/* Customer Submission Drawer */}
        {showForm && bakeWallContent.allowSubmissions && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 rounded-3xl border border-[#E8D8DF] bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="font-editorial text-2xl font-bold text-[#33201E]">
              Pin a Memory to the Bake Wall
            </h2>
            <p className="mt-1 text-xs text-[#33201E]/70">
              {bakeWallContent.submissionNote}
            </p>

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-[#C53030]/30 bg-[#C53030]/10 px-4 py-2.5 text-xs font-semibold text-[#C53030]">
                {errorMsg}
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Your Name *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Priya & Kabir"
                  className="mt-1.5 w-full rounded-xl border border-[#E8D8DF] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Occasion *
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E8D8DF] px-3.5 py-2.5 text-sm"
                >
                  <option value="Birthday">Birthday</option>
                  <option value="Anniversary">Anniversary</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Gifting">Gifting</option>
                  <option value="Café Adda">Café Adda</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                Celebration Photograph *
              </label>
              {!imageRef ? (
                <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CC117B]/40 bg-[#FFF7F9] px-6 py-8 text-center hover:border-[#CC117B]">
                  <ImagePlus className="h-7 w-7 text-[#CC117B]" />
                  <span className="mt-2 text-sm font-semibold text-[#8C1556]">
                    {uploading ? 'Optimising photograph...' : 'Choose celebration photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              ) : (
                <div className="mt-2 flex items-center gap-4 rounded-2xl border border-[#E8D8DF] bg-[#FFF7F9] p-3">
                  <MediaImage
                    src={imageRef}
                    alt="Submission preview"
                    className="h-24 w-24 rounded-xl object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImageRef('')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#C53030] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove Photo
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                Caption / Story *
              </label>
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Tell us about the celebration moment..."
                className="mt-1.5 w-full rounded-xl border border-[#E8D8DF] px-3.5 py-2.5 text-sm"
              />
            </div>

            <label className="mt-4 flex items-start gap-2.5 text-xs text-[#33201E]/80">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#CC117B]"
              />
              <span>
                I give consent for Bakeaholic Bakery to display this photograph and caption on the
                public Bake Wall after moderation review.
              </span>
            </label>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full border border-[#E8D8DF] px-5 py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#CC117B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#8C1556]"
              >
                Submit for Review
              </button>
            </div>
          </form>
        )}

        {/* Occasion Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {occasions.map((occ) => (
            <button
              key={occ}
              type="button"
              onClick={() => setOccasionFilter(occ)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                occasionFilter === occ
                  ? 'bg-[#CC117B] text-white'
                  : 'border border-[#E8D8DF] bg-white text-[#33201E]/80 hover:border-[#CC117B]'
              }`}
            >
              {occ}
            </button>
          ))}
        </div>

        {/* Polaroid Masonry Scrapbook */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#E8D8DF] bg-white p-12 text-center">
            <Heart className="mx-auto h-8 w-8 text-[#CC117B]" />
            <p className="mt-3 font-editorial text-2xl font-bold text-[#33201E]">
              No approved memories in this category yet
            </p>
            <p className="mt-1 text-sm text-[#33201E]/70">
              Be the first to pin a celebration photograph!
            </p>
          </div>
        ) : (
          <div className="mt-8 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
            {filtered.map((item, idx) => (
              <article
                key={item.id}
                className="editorial-card break-inside-avoid rounded-2xl border border-[#E8D8DF] bg-white p-3.5 pb-5 shadow-sm"
                style={{
                  transform: idx % 2 === 0 ? 'rotate(-0.4deg)' : 'rotate(0.4deg)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="block w-full overflow-hidden rounded-xl text-left"
                >
                  <MediaImage
                    src={item.image}
                    alt={`${item.customerName} — ${item.occasion}`}
                    className="w-full object-cover transition duration-300 hover:scale-[1.03]"
                  />
                </button>
                <div className="mt-3.5 px-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#F8DCE9] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8C1556]">
                      {item.occasion}
                    </span>
                    {item.featured && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#CC117B]">
                        <Sparkles className="h-3 w-3" />
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="mt-2 font-hand text-xl font-bold leading-snug text-[#33201E]">
                    “{item.caption}”
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[#8C1556]">
                    — {item.customerName} · {formatShortDate(item.createdAt)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Full-Screen Lightbox */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#33201E]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Celebration memory lightbox"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-h-[90dvh] w-full max-w-2xl overflow-hidden rounded-3xl bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close lightbox"
              className="absolute top-6 right-6 z-10 rounded-full bg-white/90 p-2 text-[#33201E] shadow-md hover:bg-[#CC117B] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <MediaImage
              src={lightboxItem.image}
              alt={lightboxItem.caption}
              className="max-h-[65dvh] w-full rounded-2xl object-contain bg-[#FFF7F9]"
            />
            <div className="mt-4 px-2 pb-1">
              <span className="rounded-full bg-[#F8DCE9] px-3 py-0.5 text-xs font-bold text-[#8C1556]">
                {lightboxItem.occasion}
              </span>
              <p className="mt-2 font-hand text-2xl font-bold text-[#33201E]">
                “{lightboxItem.caption}”
              </p>
              <p className="mt-1 text-xs font-semibold text-[#8C1556]">
                {lightboxItem.customerName} · {formatShortDate(lightboxItem.createdAt)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
