import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { isOfferCurrentlyActive } from '../../utils/format';

export function AdminOffersPage() {
  const offers = useBakeryStore((s) => s.offers);
  const products = useBakeryStore((s) => s.products);
  const addOffer = useBakeryStore((s) => s.addOffer);
  const updateOffer = useBakeryStore((s) => s.updateOffer);
  const deleteOffer = useBakeryStore((s) => s.deleteOffer);
  const showToast = useBakeryStore((s) => s.showToast);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(10);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState('2027-12-31');
  const [applyToAll, setApplyToAll] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addOffer({
      title: title.trim(),
      subtitle: subtitle.trim() || 'Seasonal promotional offer',
      image: '/assets/images/hero-celebration-cake.jpg',
      discountType,
      discountValue: Number(discountValue) || 0,
      applicableProductIds: applyToAll ? [] : selectedIds,
      applyToAll,
      startDate,
      endDate,
      active: true,
    });
    setTitle('');
    setSubtitle('');
    showToast('Promotional offer created.');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="h-fit space-y-3.5 rounded-2xl border border-[#E8D8DF] bg-white p-5 lg:col-span-5"
      >
        <h2 className="text-base font-extrabold text-[#33201E]">Create Offer</h2>
        <input
          type="text"
          placeholder="Offer title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Short description"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
            className="rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (₹)</option>
          </select>
          <input
            type="number"
            value={discountValue}
            onChange={(e) => setDiscountValue(Number(e.target.value) || 0)}
            className="rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-[#8C1556]">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-2.5 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#8C1556]">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-2.5 py-1.5 text-xs"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={applyToAll}
            onChange={(e) => setApplyToAll(e.target.checked)}
            className="accent-[#CC117B]"
          />
          Apply to all ready-made cakes
        </label>

        {!applyToAll && (
          <div className="max-h-32 space-y-1 overflow-y-auto rounded-lg border border-[#E8D8DF] p-2 text-xs">
            {products.map((p) => (
              <label key={p.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(p.id)}
                  onChange={(e) =>
                    setSelectedIds((prev) =>
                      e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                    )
                  }
                  className="accent-[#CC117B]"
                />
                {p.name}
              </label>
            ))}
          </div>
        )}

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#CC117B] py-2.5 text-xs font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          Save Offer
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        {offers.map((offer) => {
          const live = isOfferCurrentlyActive(offer.startDate, offer.endDate, offer.active);
          return (
            <div
              key={offer.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8D8DF] bg-white p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-[#33201E]">{offer.title}</p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      live ? 'bg-[#287D4F]/15 text-[#287D4F]' : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {live ? 'Active' : offer.active ? 'Expired / Scheduled' : 'Disabled'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#33201E]/70">
                  {offer.discountType === 'percentage'
                    ? `${offer.discountValue}% off`
                    : `₹${offer.discountValue} off`}{' '}
                  · {offer.startDate} to {offer.endDate}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateOffer(offer.id, { active: !offer.active })}
                  className="rounded-lg border border-[#E8D8DF] px-3 py-1.5 text-xs font-bold"
                >
                  {offer.active ? 'Disable' : 'Enable'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteOffer(offer.id);
                    showToast('Offer deleted.');
                  }}
                  className="rounded-lg border border-[#E8D8DF] p-1.5 text-[#C53030]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
