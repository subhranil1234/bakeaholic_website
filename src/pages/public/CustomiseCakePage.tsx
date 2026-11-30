import { useMemo, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { compressImageFile, saveMediaBlob } from '../../services/mediaDb';
import { formatINR, generateId } from '../../utils/format';
import { MediaImage } from '../../components/common/MediaImage';

const STEPS = [
  'Occasion & Flavour',
  'Weight, Shape & Palette',
  'Inscription & Reference',
  'Customisation Summary',
];

export function CustomiseCakePage() {
  const customConfig = useBakeryStore((s) => s.customisation);
  const openOrderingFlow = useBakeryStore((s) => s.openOrderingFlow);
  const addMediaAsset = useBakeryStore((s) => s.addMediaAsset);
  const showToast = useBakeryStore((s) => s.showToast);

  const byGroup = useMemo(() => {
    const available = customConfig.options.filter((o) => o.available);
    return {
      occasion: available.filter((o) => o.group === 'occasion'),
      flavour: available.filter((o) => o.group === 'flavour'),
      weight: available.filter((o) => o.group === 'weight'),
      shape: available.filter((o) => o.group === 'shape'),
      colour: available.filter((o) => o.group === 'colour'),
      theme: available.filter((o) => o.group === 'theme'),
    };
  }, [customConfig.options]);

  const [step, setStep] = useState(1);
  const [occasionId, setOccasionId] = useState(byGroup.occasion[0]?.id ?? '');
  const [flavourId, setFlavourId] = useState(byGroup.flavour[0]?.id ?? '');
  const [weightId, setWeightId] = useState(byGroup.weight[1]?.id ?? byGroup.weight[0]?.id ?? '');
  const [shapeId, setShapeId] = useState(byGroup.shape[0]?.id ?? '');
  const [colourId, setColourId] = useState(byGroup.colour[0]?.id ?? '');
  const [themeId, setThemeId] = useState(byGroup.theme[0]?.id ?? '');
  const [eggless, setEggless] = useState(false);
  const [inscription, setInscription] = useState('');
  const [budget, setBudget] = useState('');
  const [requiredDate, setRequiredDate] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)
  );
  const [referenceImageUrl, setReferenceImageUrl] = useState<string>('');
  const [uploadingRef, setUploadingRef] = useState(false);
  const [instructions, setInstructions] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const selected = {
    occasion: byGroup.occasion.find((o) => o.id === occasionId) ?? byGroup.occasion[0],
    flavour: byGroup.flavour.find((o) => o.id === flavourId) ?? byGroup.flavour[0],
    weight: byGroup.weight.find((o) => o.id === weightId) ?? byGroup.weight[0],
    shape: byGroup.shape.find((o) => o.id === shapeId) ?? byGroup.shape[0],
    colour: byGroup.colour.find((o) => o.id === colourId) ?? byGroup.colour[0],
    theme: byGroup.theme.find((o) => o.id === themeId) ?? byGroup.theme[0],
  };

  const estimatedPrice = useMemo(() => {
    const mult = Number(selected.weight?.meta ?? 1) || 1;
    const base = Math.round(customConfig.basePricePerKg * mult);
    const extras =
      (selected.occasion?.extraPrice ?? 0) +
      (selected.flavour?.extraPrice ?? 0) +
      (selected.weight?.extraPrice ?? 0) +
      (selected.shape?.extraPrice ?? 0) +
      (selected.colour?.extraPrice ?? 0) +
      (selected.theme?.extraPrice ?? 0) +
      (eggless ? customConfig.egglessSurcharge : 0);
    return base + extras;
  }, [customConfig, selected, eggless]);

  const handleReferenceUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingRef(true);
    setErrorMsg('');
    try {
      const compressed = await compressImageFile(file);
      const id = generateId('ref');
      const refUrl = await saveMediaBlob(id, compressed.blob);
      addMediaAsset({
        id,
        name: `custom-ref-${file.name}`,
        mimeType: compressed.mimeType,
        sizeBytes: compressed.sizeBytes,
        createdAt: new Date().toISOString(),
        source: 'uploaded',
        url: refUrl,
      });
      setReferenceImageUrl(refUrl);
      showToast('Reference photograph attached.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setUploadingRef(false);
    }
  };

  const validateStep = (currentStep: number): boolean => {
    setErrorMsg('');
    if (currentStep === 1 && (!selected.occasion || !selected.flavour)) {
      setErrorMsg('Please choose an occasion and flavour.');
      return false;
    }
    if (currentStep === 2 && (!selected.weight || !selected.shape || !selected.colour || !selected.theme)) {
      setErrorMsg('Please choose weight, shape, colour palette, and theme.');
      return false;
    }
    if (currentStep === 3 && !requiredDate) {
      setErrorMsg('Please select your required celebration date.');
      return false;
    }
    return true;
  };

  const handleContinueToOrder = () => {
    if (!validateStep(3)) return;
    openOrderingFlow({
      branch: 'custom',
      productName: `Custom ${selected.theme?.label ?? 'Celebration'} Cake`,
      image: referenceImageUrl || '/assets/images/designer-watercolor-cake.jpg',
      weight: selected.weight?.label,
      flavour: selected.flavour?.label,
      eggless,
      quantity: 1,
      unitPrice: estimatedPrice,
      quotationPending: true,
      customSpec: {
        occasion: selected.occasion?.label ?? '',
        flavour: selected.flavour?.label ?? '',
        weight: selected.weight?.label ?? '',
        shape: selected.shape?.label ?? '',
        colour: selected.colour?.label ?? '',
        theme: selected.theme?.label ?? '',
        eggless,
        inscription,
        budget,
        requiredDate,
        referenceImageUrl: referenceImageUrl || undefined,
        instructions,
      },
    });
  };

  return (
    <div className="editorial-paper pb-16">
      <section className="border-b border-[#E8D8DF] bg-white py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8C1556] hover:text-[#CC117B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Catalogue
          </Link>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8DCE9] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8C1556]">
                <Sparkles className="h-3.5 w-3.5 text-[#CC117B]" />
                Branch B · Bespoke Studio
              </span>
              <h1 className="mt-2 font-editorial text-3xl font-bold text-[#33201E] sm:text-4xl">
                Bake Your Cake
              </h1>
            </div>
            <div className="rounded-2xl border border-[#E8D8DF] bg-[#FFF7F9] px-4 py-2.5 text-right">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#33201E]/60">
                Indicative Starting Estimate
              </span>
              <span className="text-xl font-extrabold text-[#CC117B]">
                {formatINR(estimatedPrice)}
              </span>
            </div>
          </div>

          {/* Stepper Indicator */}
          <div className="mt-7 grid grid-cols-4 gap-2">
            {STEPS.map((label, idx) => {
              const num = idx + 1;
              const active = num === step;
              const completed = num < step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (num < step || validateStep(step)) setStep(num);
                  }}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? 'border-[#CC117B] bg-[#FFF7F9]'
                      : completed
                        ? 'border-[#287D4F]/30 bg-[#287D4F]/5'
                        : 'border-[#E8D8DF] bg-white'
                  }`}
                >
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8C1556]">
                    Step {num}
                  </span>
                  <span className="hidden truncate text-xs font-semibold text-[#33201E] sm:block">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-5xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#E8D8DF] bg-white p-6 shadow-xs sm:p-8">
          {errorMsg && (
            <div className="mb-5 rounded-xl border border-[#C53030]/30 bg-[#C53030]/10 px-4 py-2.5 text-sm font-medium text-[#C53030]">
              {errorMsg}
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[#33201E]">
                  1. Choose Occasion &amp; Flavour
                </h2>
                <p className="mt-1 text-sm text-[#33201E]/70">
                  Options below sync live with the bakery’s Admin Customisation configuration.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Occasion
                </label>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                  {byGroup.occasion.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setOccasionId(opt.id)}
                      className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                        selected.occasion?.id === opt.id
                          ? 'border-[#CC117B] bg-[#F8DCE9]/60 text-[#8C1556]'
                          : 'border-[#E8D8DF] bg-[#FFF7F9]/50 hover:border-[#CC117B]/40'
                      }`}
                    >
                      {opt.label}
                      {opt.extraPrice > 0 && (
                        <span className="block text-xs font-normal text-[#33201E]/65">
                          +{formatINR(opt.extraPrice)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Sponge &amp; Filling Flavour
                </label>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  {byGroup.flavour.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFlavourId(opt.id)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                        selected.flavour?.id === opt.id
                          ? 'border-[#CC117B] bg-[#F8DCE9]/60 text-[#8C1556]'
                          : 'border-[#E8D8DF] bg-[#FFF7F9]/50 hover:border-[#CC117B]/40'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-xs font-normal text-[#33201E]/65">
                        {opt.extraPrice > 0 ? `+${formatINR(opt.extraPrice)}` : 'Included'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Eggless or Regular
                </span>
                <div className="mt-2 flex max-w-sm gap-3">
                  <button
                    type="button"
                    onClick={() => setEggless(false)}
                    className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold ${
                      !eggless
                        ? 'border-[#CC117B] bg-[#F8DCE9]/60 text-[#8C1556]'
                        : 'border-[#E8D8DF]'
                    }`}
                  >
                    Regular
                  </button>
                  <button
                    type="button"
                    onClick={() => setEggless(true)}
                    className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold ${
                      eggless
                        ? 'border-[#287D4F] bg-[#287D4F]/10 text-[#287D4F]'
                        : 'border-[#E8D8DF]'
                    }`}
                  >
                    Eggless (+{formatINR(customConfig.egglessSurcharge)})
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="font-editorial text-2xl font-bold text-[#33201E]">
                2. Weight, Shape, Colour &amp; Theme
              </h2>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Cake Weight
                </label>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                  {byGroup.weight.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setWeightId(opt.id)}
                      className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold ${
                        selected.weight?.id === opt.id
                          ? 'border-[#CC117B] bg-[#F8DCE9]/60 text-[#8C1556]'
                          : 'border-[#E8D8DF] bg-[#FFF7F9]/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                    Cake Shape
                  </label>
                  <div className="mt-2 space-y-2">
                    {byGroup.shape.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setShapeId(opt.id)}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-semibold ${
                          selected.shape?.id === opt.id
                            ? 'border-[#CC117B] bg-[#F8DCE9]/60 text-[#8C1556]'
                            : 'border-[#E8D8DF]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="text-xs font-normal">
                          {opt.extraPrice > 0 ? `+${formatINR(opt.extraPrice)}` : 'Standard'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                    Colour Palette
                  </label>
                  <div className="mt-2 space-y-2">
                    {byGroup.colour.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setColourId(opt.id)}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-semibold ${
                          selected.colour?.id === opt.id
                            ? 'border-[#CC117B] bg-[#F8DCE9]/60 text-[#8C1556]'
                            : 'border-[#E8D8DF]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className="h-4 w-4 rounded-full border border-[#33201E]/25"
                            style={{ backgroundColor: opt.meta || '#F8DCE9' }}
                          />
                          {opt.label}
                        </span>
                        <span className="text-xs font-normal">
                          {opt.extraPrice > 0 ? `+${formatINR(opt.extraPrice)}` : 'Included'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Artistic Theme
                </label>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  {byGroup.theme.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setThemeId(opt.id)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold ${
                        selected.theme?.id === opt.id
                          ? 'border-[#CC117B] bg-[#F8DCE9]/60 text-[#8C1556]'
                          : 'border-[#E8D8DF]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-xs font-normal">
                        {opt.extraPrice > 0 ? `+${formatINR(opt.extraPrice)}` : 'Included'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-editorial text-2xl font-bold text-[#33201E]">
                3. Inscription, Budget &amp; Reference Image
              </h2>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                    Personalised Inscription
                  </label>
                  <input
                    type="text"
                    value={inscription}
                    onChange={(e) => setInscription(e.target.value)}
                    placeholder="e.g., Happy 30th Maya"
                    className="mt-1.5 w-full rounded-xl border border-[#E8D8DF] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                    Target Budget (Optional)
                  </label>
                  <input
                    type="text"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g., ₹2,000 – ₹2,800"
                    className="mt-1.5 w-full rounded-xl border border-[#E8D8DF] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                    Required Date *
                  </label>
                  <input
                    type="date"
                    value={requiredDate}
                    onChange={(e) => setRequiredDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E8D8DF] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              {/* Reference Image Upload */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Reference Inspiration Photo (Optional)
                </label>
                {!referenceImageUrl ? (
                  <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CC117B]/40 bg-[#FFF7F9] px-6 py-8 text-center transition hover:border-[#CC117B]">
                    <ImagePlus className="h-7 w-7 text-[#CC117B]" />
                    <span className="mt-2 text-sm font-semibold text-[#8C1556]">
                      {uploadingRef ? 'Compressing & saving...' : 'Upload reference photograph'}
                    </span>
                    <span className="mt-1 text-xs text-[#33201E]/60">
                      JPG, PNG or WebP (stored locally in IndexedDB)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleReferenceUpload}
                      className="sr-only"
                    />
                  </label>
                ) : (
                  <div className="mt-2 flex items-center gap-4 rounded-2xl border border-[#E8D8DF] bg-[#FFF7F9] p-3">
                    <MediaImage
                      src={referenceImageUrl}
                      alt="Uploaded cake reference"
                      className="h-24 w-24 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#33201E]">
                        Reference photograph attached
                      </p>
                      <button
                        type="button"
                        onClick={() => setReferenceImageUrl('')}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#C53030] hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove Image
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Additional Design Instructions
                </label>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Describe floral placement, topper style, dietary allergies, or piping textures..."
                  className="mt-1.5 w-full rounded-xl border border-[#E8D8DF] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {/* STEP 4 — Final Customisation Summary */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-editorial text-2xl font-bold text-[#33201E]">
                4. Customisation Summary
              </h2>

              <div className="grid gap-4 rounded-2xl border border-[#E8D8DF] bg-[#FFF7F9] p-5 text-sm sm:grid-cols-2">
                <p><strong>Occasion:</strong> {selected.occasion?.label}</p>
                <p><strong>Flavour:</strong> {selected.flavour?.label}</p>
                <p><strong>Preference:</strong> {eggless ? 'Eggless' : 'Regular'}</p>
                <p><strong>Weight:</strong> {selected.weight?.label}</p>
                <p><strong>Shape:</strong> {selected.shape?.label}</p>
                <p><strong>Colour Palette:</strong> {selected.colour?.label}</p>
                <p><strong>Theme:</strong> {selected.theme?.label}</p>
                <p><strong>Required Date:</strong> {requiredDate}</p>
                <p><strong>Inscription:</strong> {inscription || 'None'}</p>
                <p><strong>Customer Budget:</strong> {budget || 'Open to quote'}</p>
                {instructions && (
                  <p className="sm:col-span-2">
                    <strong>Instructions:</strong> {instructions}
                  </p>
                )}
              </div>

              {referenceImageUrl && (
                <div className="flex items-center gap-3 rounded-2xl border border-[#E8D8DF] p-3">
                  <MediaImage
                    src={referenceImageUrl}
                    alt="Reference preview"
                    className="h-20 w-20 rounded-xl object-cover"
                  />
                  <span className="text-xs font-semibold text-[#8C1556]">
                    Reference photograph included with enquiry
                  </span>
                </div>
              )}

              <div className="rounded-2xl border border-[#B7791F]/35 bg-[#FFF8EB] p-4 text-xs text-[#7B4F10]">
                <p className="font-bold">
                  Estimated Starting Quote: {formatINR(estimatedPrice)} (Not Final)
                </p>
                <p className="mt-1">{customConfig.disclaimerNote}</p>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="mt-8 flex items-center justify-between border-t border-[#E8D8DF] pt-5">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D8DF] px-5 py-2.5 text-sm font-semibold text-[#33201E] hover:bg-[#FFF7F9]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <span />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => {
                  if (validateStep(step)) setStep((s) => s + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#CC117B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8C1556]"
              >
                Next Step
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleContinueToOrder}
                className="inline-flex items-center gap-2 rounded-full bg-[#CC117B] px-7 py-3 text-sm font-bold text-white shadow-md hover:bg-[#8C1556]"
              >
                Continue to Ordering Workflow
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
