import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import type { CustomisationGroup, CustomisationOption } from '../../types/domain';
import { formatINR, generateId } from '../../utils/format';

const GROUPS: { id: CustomisationGroup; label: string }[] = [
  { id: 'occasion', label: 'Occasions' },
  { id: 'flavour', label: 'Flavours' },
  { id: 'weight', label: 'Weights' },
  { id: 'shape', label: 'Shapes' },
  { id: 'colour', label: 'Colours' },
  { id: 'theme', label: 'Themes' },
];

export function AdminCustomisationPage() {
  const config = useBakeryStore((s) => s.customisation);
  const updateCustomisationConfig = useBakeryStore((s) => s.updateCustomisationConfig);
  const showToast = useBakeryStore((s) => s.showToast);

  const [activeGroup, setActiveGroup] = useState<CustomisationGroup>('flavour');
  const [label, setLabel] = useState('');
  const [extraPrice, setExtraPrice] = useState(0);
  const [meta, setMeta] = useState('');

  const groupOptions = config.options.filter((o) => o.group === activeGroup);

  const handleAddOption = (e: FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    const nextOpt: CustomisationOption = {
      id: generateId('opt'),
      group: activeGroup,
      label: label.trim(),
      extraPrice: Number(extraPrice) || 0,
      available: true,
      meta: meta.trim() || undefined,
    };
    updateCustomisationConfig({ options: [...config.options, nextOpt] });
    setLabel('');
    setExtraPrice(0);
    setMeta('');
    showToast(`Added "${nextOpt.label}" to Bake Your Cake.`);
  };

  const toggleOption = (id: string) => {
    updateCustomisationConfig({
      options: config.options.map((o) => (o.id === id ? { ...o, available: !o.available } : o)),
    });
  };

  const updateOptionPrice = (id: string, price: number) => {
    updateCustomisationConfig({
      options: config.options.map((o) => (o.id === id ? { ...o, extraPrice: price } : o)),
    });
  };

  const removeOption = (id: string) => {
    updateCustomisationConfig({
      options: config.options.filter((o) => o.id !== id),
    });
    showToast('Option removed.');
  };

  return (
    <div className="space-y-6">
      {/* Base Pricing & Disclaimer */}
      <div className="rounded-2xl border border-[#E8D8DF] bg-white p-5">
        <h2 className="text-base font-extrabold text-[#33201E]">
          Base Custom Pricing &amp; Quotation Note
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">
              Base Price per Kg (₹)
            </label>
            <input
              type="number"
              value={config.basePricePerKg}
              onChange={(e) =>
                updateCustomisationConfig({ basePricePerKg: Number(e.target.value) || 0 })
              }
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#8C1556]">
              Eggless Surcharge (₹)
            </label>
            <input
              type="number"
              value={config.egglessSurcharge}
              onChange={(e) =>
                updateCustomisationConfig({ egglessSurcharge: Number(e.target.value) || 0 })
              }
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#8C1556]">
              Quotation Disclaimer Shown to Customers
            </label>
            <textarea
              rows={2}
              value={config.disclaimerNote}
              onChange={(e) =>
                updateCustomisationConfig({ disclaimerNote: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Group Tabs */}
      <div className="flex flex-wrap gap-2">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActiveGroup(g.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              activeGroup === g.id
                ? 'bg-[#CC117B] text-white'
                : 'border border-[#E8D8DF] bg-white text-[#33201E]'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Add Option */}
        <form
          onSubmit={handleAddOption}
          className="h-fit space-y-3 rounded-2xl border border-[#E8D8DF] bg-white p-5 lg:col-span-4"
        >
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#8C1556]">
            Add {activeGroup} Option
          </h3>
          <div>
            <label className="block text-xs font-bold text-[#33201E]">Label *</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={`New ${activeGroup} name`}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#33201E]">
              Additional Price (₹)
            </label>
            <input
              type="number"
              value={extraPrice}
              onChange={(e) => setExtraPrice(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
          {(activeGroup === 'colour' || activeGroup === 'weight') && (
            <div>
              <label className="block text-xs font-bold text-[#33201E]">
                {activeGroup === 'colour' ? 'Swatch Hex (e.g. #CC117B)' : 'Kg Multiplier (e.g. 1.5)'}
              </label>
              <input
                type="text"
                value={meta}
                onChange={(e) => setMeta(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
              />
            </div>
          )}
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#CC117B] py-2.5 text-xs font-bold text-white hover:bg-[#8C1556]"
          >
            <Plus className="h-4 w-4" />
            Add Option
          </button>
        </form>

        {/* Option List */}
        <div className="space-y-2.5 lg:col-span-8">
          {groupOptions.map((opt) => (
            <div
              key={opt.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D8DF] bg-white p-4"
            >
              <div>
                <p className="text-sm font-bold text-[#33201E]">{opt.label}</p>
                <p className="text-xs text-[#33201E]/60">
                  Extra: {formatINR(opt.extraPrice)}
                  {opt.meta ? ` · Meta: ${opt.meta}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  aria-label={`Extra price for ${opt.label}`}
                  value={opt.extraPrice}
                  onChange={(e) => updateOptionPrice(opt.id, Number(e.target.value) || 0)}
                  className="w-24 rounded-lg border border-[#E8D8DF] px-2.5 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => toggleOption(opt.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    opt.available
                      ? 'bg-[#287D4F]/15 text-[#287D4F]'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {opt.available ? 'Enabled' : 'Disabled'}
                </button>
                <button
                  type="button"
                  onClick={() => removeOption(opt.id)}
                  aria-label={`Remove ${opt.label}`}
                  className="rounded-lg border border-[#E8D8DF] p-1.5 text-[#C53030]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
