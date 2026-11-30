import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coffee,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import type { OrderCustomerInfo, OrderEnquiry, OrderLineItem } from '../../types/domain';
import { formatINR, isOfferCurrentlyActive } from '../../utils/format';
import { MediaImage } from '../common/MediaImage';
import { DigitalOrderSlip } from './DigitalOrderSlip';

const STEP_LABELS = [
  'Customer Details',
  'Accessories',
  'Addaholic Café',
  'Order Summary',
  'Order Slip',
];

export function OrderingModal() {
  const { isOpen, cake } = useBakeryStore((s) => s.orderingDraft);
  const closeOrderingFlow = useBakeryStore((s) => s.closeOrderingFlow);
  const accessories = useBakeryStore((s) => s.accessories);
  const cafeItems = useBakeryStore((s) => s.cafeItems);
  const offers = useBakeryStore((s) => s.offers);
  const settings = useBakeryStore((s) => s.settings);
  const submitOrderEnquiry = useBakeryStore((s) => s.submitOrderEnquiry);
  const showToast = useBakeryStore((s) => s.showToast);

  const [step, setStep] = useState<number>(1);
  const [customer, setCustomer] = useState<OrderCustomerInfo>({
    name: '',
    phone: '',
    email: '',
    occasionDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    requiredTime: '18:00',
    fulfillmentType: settings.pickupAvailable ? 'pickup' : 'delivery',
    deliveryAddress: '',
    deliveryArea: settings.deliveryAreas[0] ?? '',
    specialInstructions: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [accessoryQty, setAccessoryQty] = useState<Record<string, number>>({});
  const [cafeQty, setCafeQty] = useState<Record<string, number>>({});
  const [submittedOrder, setSubmittedOrder] = useState<OrderEnquiry | null>(null);

  const availableAccessories = useMemo(
    () => accessories.filter((a) => a.available && a.recommended),
    [accessories]
  );

  // Maximum 15 available recommended items on the customer side
  const recommendedCafeItems = useMemo(
    () =>
      cafeItems
        .filter((c) => c.available && c.recommended)
        .sort((a, b) => a.order - b.order)
        .slice(0, 15),
    [cafeItems]
  );

  const selectedAccessories: OrderLineItem[] = useMemo(
    () =>
      availableAccessories
        .filter((a) => (accessoryQty[a.id] ?? 0) > 0)
        .map((a) => ({
          id: a.id,
          name: a.name,
          price: a.price,
          quantity: accessoryQty[a.id],
        })),
    [availableAccessories, accessoryQty]
  );

  const selectedCafeItems: OrderLineItem[] = useMemo(
    () =>
      recommendedCafeItems
        .filter((c) => (cafeQty[c.id] ?? 0) > 0)
        .map((c) => ({
          id: c.id,
          name: c.name,
          price: c.price,
          quantity: cafeQty[c.id],
          category: c.category,
        })),
    [recommendedCafeItems, cafeQty]
  );

  const pricing = useMemo(() => {
    if (!cake) {
      return { cakeTotal: 0, accTotal: 0, cafeTotal: 0, subtotal: 0, discount: 0, deliveryCharge: 0, total: 0, activeOffer: undefined };
    }
    const cakeTotal = cake.unitPrice * cake.quantity;
    const accTotal = selectedAccessories.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const cafeTotal = selectedCafeItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const subtotal = cakeTotal + accTotal + cafeTotal;

    // Apply best eligible active offer on ready-made cake
    let discount = 0;
    let activeOffer: { id: string; title: string; discountAmount: number } | undefined;
    if (cake.branch === 'ready_made') {
      const eligible = offers.filter(
        (o) =>
          isOfferCurrentlyActive(o.startDate, o.endDate, o.active) &&
          (o.applyToAll || (cake.productId ? o.applicableProductIds.includes(cake.productId) : false))
      );
      for (const offer of eligible) {
        const amt =
          offer.discountType === 'percentage'
            ? Math.round((cakeTotal * offer.discountValue) / 100)
            : Math.min(cakeTotal, offer.discountValue);
        if (amt > discount) {
          discount = amt;
          activeOffer = { id: offer.id, title: offer.title, discountAmount: amt };
        }
      }
    }

    const deliveryCharge = customer.fulfillmentType === 'delivery' ? settings.baseDeliveryCharge : 0;
    const total = Math.max(0, subtotal - discount + deliveryCharge);
    return { cakeTotal, accTotal, cafeTotal, subtotal, discount, deliveryCharge, total, activeOffer };
  }, [cake, selectedAccessories, selectedCafeItems, offers, customer.fulfillmentType, settings.baseDeliveryCharge]);

  if (!isOpen || !cake) return null;

  const resetAndClose = () => {
    setStep(1);
    setFormErrors({});
    setAccessoryQty({});
    setCafeQty({});
    setSubmittedOrder(null);
    closeOrderingFlow();
  };

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!customer.name.trim()) errors.name = 'Please enter your name.';
    if (!customer.phone.trim() || customer.phone.replace(/[^\d]/g, '').length < 8) {
      errors.phone = 'Please enter a valid mobile number.';
    }
    if (!customer.occasionDate) errors.occasionDate = 'Select an occasion date.';
    if (!customer.requiredTime) errors.requiredTime = 'Select a preferred time.';
    if (customer.fulfillmentType === 'delivery' && !customer.deliveryAddress?.trim()) {
      errors.deliveryAddress = 'Please enter your delivery address.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleConfirmEnquiry = () => {
    const order = submitOrderEnquiry({
      customer,
      cake,
      accessories: selectedAccessories,
      cafeItems: selectedCafeItems,
      offerApplied: pricing.activeOffer,
      estimatedSubtotal: pricing.subtotal,
      deliveryCharge: pricing.deliveryCharge,
      estimatedTotal: pricing.total,
      hasQuotationPending: cake.quotationPending,
    });
    setSubmittedOrder(order);
    setStep(5);
    showToast(`Order enquiry ${order.enquiryCode} saved!`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#33201E]/60 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Celebration ordering workflow"
    >
      <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-[#E8D8DF] bg-[#FFF7F9] shadow-2xl sm:rounded-3xl">
        {/* Top Modal Header */}
        <div className="no-print flex items-center justify-between border-b border-[#E8D8DF] bg-white px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#CC117B]">
              Step {step} of 5 · {STEP_LABELS[step - 1]}
            </p>
            <h2 className="font-editorial text-lg font-bold text-[#33201E] sm:text-xl">
              {cake.productName}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close ordering modal"
            className="rounded-full p-2 text-[#33201E]/70 hover:bg-[#F8DCE9] hover:text-[#8C1556]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="no-print grid grid-cols-5 gap-1 bg-white px-5 pb-3">
          {STEP_LABELS.map((label, idx) => {
            const num = idx + 1;
            const active = num <= step;
            return (
              <div key={label} className="space-y-1">
                <div
                  className={`h-1.5 rounded-full transition ${
                    active ? 'bg-[#CC117B]' : 'bg-[#E8D8DF]'
                  }`}
                />
                <p className="hidden truncate text-[10px] font-semibold text-[#33201E]/65 sm:block">
                  {label}
                </p>
              </div>
            );
          })}
        </div>

        {/* Scrollable Step Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {/* STEP 1 — Customer Information */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#E8D8DF] bg-white p-4">
                <div className="flex items-center gap-3">
                  <MediaImage
                    src={cake.image}
                    alt={cake.productName}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-[#33201E]">{cake.productName}</p>
                    <p className="text-xs text-[#33201E]/70">
                      {cake.eggless ? 'Eggless' : 'Regular'} · Qty {cake.quantity}
                      {cake.variantLabel ? ` · ${cake.variantLabel}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#8C1556]">
                      {formatINR(cake.unitPrice * cake.quantity)}
                    </p>
                    {cake.quotationPending && (
                      <span className="text-[10px] font-semibold text-[#B7791F]">
                        Est. starting quote
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#8C1556]">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    value={customer.name}
                    onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                    placeholder="e.g., Ananya Sharma"
                    className="mt-1 w-full rounded-xl border border-[#E8D8DF] bg-white px-3.5 py-2.5 text-sm"
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-xs text-[#C53030]">{formErrors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#8C1556]">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    placeholder="e.g., +91 98765 43210"
                    className="mt-1 w-full rounded-xl border border-[#E8D8DF] bg-white px-3.5 py-2.5 text-sm"
                  />
                  {formErrors.phone && (
                    <p className="mt-1 text-xs text-[#C53030]">{formErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#8C1556]">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={customer.email ?? ''}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-xl border border-[#E8D8DF] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#8C1556]">
                      Occasion Date *
                    </label>
                    <input
                      type="date"
                      value={customer.occasionDate}
                      onChange={(e) => setCustomer({ ...customer, occasionDate: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#E8D8DF] bg-white px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#8C1556]">
                      Time *
                    </label>
                    <input
                      type="time"
                      value={customer.requiredTime}
                      onChange={(e) => setCustomer({ ...customer, requiredTime: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#E8D8DF] bg-white px-3 py-2.5 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#8C1556]">
                  Pickup or Delivery Preference
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={!settings.pickupAvailable}
                    onClick={() => setCustomer({ ...customer, fulfillmentType: 'pickup' })}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                      customer.fulfillmentType === 'pickup'
                        ? 'border-[#CC117B] bg-[#F8DCE9]/60 text-[#8C1556]'
                        : 'border-[#E8D8DF] bg-white text-[#33201E]/80'
                    }`}
                  >
                    Bakery Pickup
                    <span className="block text-xs font-normal text-[#33201E]/65">
                      No delivery charge
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={!settings.deliveryAvailable}
                    onClick={() => setCustomer({ ...customer, fulfillmentType: 'delivery' })}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                      customer.fulfillmentType === 'delivery'
                        ? 'border-[#CC117B] bg-[#F8DCE9]/60 text-[#8C1556]'
                        : 'border-[#E8D8DF] bg-white text-[#33201E]/80'
                    }`}
                  >
                    Local Delivery
                    <span className="block text-xs font-normal text-[#33201E]/65">
                      Est. {formatINR(settings.baseDeliveryCharge)}
                    </span>
                  </button>
                </div>
              </div>

              {customer.fulfillmentType === 'delivery' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#8C1556]">
                      Delivery Area
                    </label>
                    <select
                      value={customer.deliveryArea}
                      onChange={(e) => setCustomer({ ...customer, deliveryArea: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#E8D8DF] bg-white px-3.5 py-2.5 text-sm"
                    >
                      {settings.deliveryAreas.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#8C1556]">
                      Delivery Address *
                    </label>
                    <input
                      type="text"
                      value={customer.deliveryAddress ?? ''}
                      onChange={(e) => setCustomer({ ...customer, deliveryAddress: e.target.value })}
                      placeholder="Flat / Street / Landmark"
                      className="mt-1 w-full rounded-xl border border-[#E8D8DF] bg-white px-3.5 py-2.5 text-sm"
                    />
                    {formErrors.deliveryAddress && (
                      <p className="mt-1 text-xs text-[#C53030]">{formErrors.deliveryAddress}</p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#8C1556]">
                  Special Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={customer.specialInstructions ?? ''}
                  onChange={(e) =>
                    setCustomer({ ...customer, specialInstructions: e.target.value })
                  }
                  placeholder="Cake message, candle digits, allergy note..."
                  className="mt-1 w-full rounded-xl border border-[#E8D8DF] bg-white px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {/* STEP 2 — Celebration Accessories */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-editorial text-xl font-bold text-[#33201E]">
                    Add Celebration Accessories
                  </h3>
                  <p className="text-xs text-[#33201E]/70">
                    Optional candles, keepsake toppers, and celebration touches.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="rounded-full border border-[#8C1556]/30 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#8C1556] hover:bg-[#F8DCE9]"
                >
                  Skip Accessories →
                </button>
              </div>

              {availableAccessories.length === 0 ? (
                <div className="rounded-2xl border border-[#E8D8DF] bg-white p-6 text-center text-sm text-[#33201E]/70">
                  No accessories are currently listed. You may proceed to the next step.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {availableAccessories.map((acc) => {
                    const qty = accessoryQty[acc.id] ?? 0;
                    return (
                      <div
                        key={acc.id}
                        className={`flex gap-3 rounded-2xl border p-3 transition ${
                          qty > 0
                            ? 'border-[#CC117B] bg-white shadow-sm'
                            : 'border-[#E8D8DF] bg-white/85'
                        }`}
                      >
                        <MediaImage
                          src={acc.image}
                          alt={acc.name}
                          className="h-20 w-20 shrink-0 rounded-xl object-cover"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <p className="text-sm font-bold text-[#33201E]">{acc.name}</p>
                            <p className="line-clamp-2 text-xs text-[#33201E]/65">
                              {acc.description}
                            </p>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-sm font-bold text-[#8C1556]">
                              {formatINR(acc.price)}
                            </span>
                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setAccessoryQty((prev) => ({ ...prev, [acc.id]: 1 }))
                                }
                                className="rounded-full bg-[#F8DCE9] px-3 py-1 text-xs font-bold text-[#8C1556] hover:bg-[#CC117B] hover:text-white"
                              >
                                + Add
                              </button>
                            ) : (
                              <div className="inline-flex items-center gap-2 rounded-full border border-[#CC117B] bg-[#FFF7F9] px-2 py-0.5">
                                <button
                                  type="button"
                                  aria-label={`Decrease ${acc.name}`}
                                  onClick={() =>
                                    setAccessoryQty((prev) => ({
                                      ...prev,
                                      [acc.id]: Math.max(0, qty - 1),
                                    }))
                                  }
                                  className="p-1 text-[#8C1556]"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="text-xs font-bold">{qty}</span>
                                <button
                                  type="button"
                                  aria-label={`Increase ${acc.name}`}
                                  onClick={() =>
                                    setAccessoryQty((prev) => ({
                                      ...prev,
                                      [acc.id]: qty + 1,
                                    }))
                                  }
                                  className="p-1 text-[#8C1556]"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 3 — Addaholic Café Food Recommendations */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-[#641522] bg-[#641522] p-4 text-white">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFCA00] text-[#641522]">
                      <Coffee className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="inline-block rounded-sm bg-[#FFCA00] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#641522]">
                        Addaholic Café Pairing
                      </span>
                      <h3 className="mt-1 font-editorial text-lg font-bold text-white">
                        Complete the Celebration Table
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="rounded-full bg-[#FFCA00] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#641522] transition hover:bg-white"
                  >
                    Skip Café Items →
                  </button>
                </div>
                <p className="mt-2 text-xs text-white/85">
                  Verified dishes from the Addaholic Café menu — pizzas, momos, pastas, burgers,
                  sandwiches &amp; coffee.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {recommendedCafeItems.map((item) => {
                  const qty = cafeQty[item.id] ?? 0;
                  return (
                    <div
                      key={item.id}
                      className={`flex gap-3 rounded-2xl border p-3 transition ${
                        qty > 0
                          ? 'border-[#641522] bg-[#FFCA00]/15 shadow-xs'
                          : 'border-[#641522]/20 bg-white'
                      }`}
                    >
                      <MediaImage
                        src={item.image}
                        alt={item.name}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#641522]">
                              {item.category}
                            </span>
                            <span
                              className={`rounded-sm px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                item.dietaryType === 'veg'
                                  ? 'bg-[#287D4F]/15 text-[#287D4F]'
                                  : 'bg-[#C53030]/15 text-[#C53030]'
                              }`}
                            >
                              {item.dietaryType}
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm font-bold text-[#33201E]">{item.name}</p>
                          {item.variantLabel && (
                            <p className="text-[11px] text-[#33201E]/65">{item.variantLabel}</p>
                          )}
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-sm font-extrabold text-[#641522]">
                            {formatINR(item.price)}
                          </span>
                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => setCafeQty((prev) => ({ ...prev, [item.id]: 1 }))}
                              className="rounded-full bg-[#641522] px-3 py-1 text-xs font-bold text-[#FFCA00] hover:bg-[#4B0E18]"
                            >
                              + Add
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#641522] bg-[#FFCA00]/30 px-2 py-0.5">
                              <button
                                type="button"
                                aria-label={`Decrease ${item.name}`}
                                onClick={() =>
                                  setCafeQty((prev) => ({
                                    ...prev,
                                    [item.id]: Math.max(0, qty - 1),
                                  }))
                                }
                                className="p-1 text-[#641522]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-bold text-[#641522]">{qty}</span>
                              <button
                                type="button"
                                aria-label={`Increase ${item.name}`}
                                onClick={() =>
                                  setCafeQty((prev) => ({ ...prev, [item.id]: qty + 1 }))
                                }
                                className="p-1 text-[#641522]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4 — Order Summary */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="font-editorial text-xl font-bold text-[#33201E]">
                Review Your Celebration Enquiry
              </h3>

              <div className="rounded-2xl border border-[#E8D8DF] bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                    Customer &amp; Schedule
                  </p>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-semibold text-[#CC117B] underline"
                  >
                    Edit Details
                  </button>
                </div>
                <p className="mt-2 text-sm font-semibold">
                  {customer.name} · {customer.phone}
                </p>
                <p className="text-xs text-[#33201E]/75">
                  {customer.occasionDate} at {customer.requiredTime} ·{' '}
                  {customer.fulfillmentType === 'delivery'
                    ? `Delivery to ${customer.deliveryAddress}`
                    : 'Bakery Counter Pickup'}
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8D8DF] bg-white p-4 space-y-3">
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#33201E]">
                      {cake.productName} × {cake.quantity}
                    </p>
                    <p className="text-xs text-[#33201E]/70">
                      {cake.eggless ? 'Eggless' : 'Regular'}
                      {cake.variantLabel ? ` · ${cake.variantLabel}` : ''}
                    </p>
                    {cake.quotationPending && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#B7791F]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#B7791F]">
                        <Sparkles className="h-3 w-3" />
                        Custom quotation pending bakery confirmation
                      </span>
                    )}
                  </div>
                  <span className="font-semibold">{formatINR(pricing.cakeTotal)}</span>
                </div>

                {selectedAccessories.length > 0 && (
                  <div className="border-t border-[#E8D8DF] pt-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-[#8C1556]">Accessories</span>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-semibold text-[#CC117B] underline"
                      >
                        Edit
                      </button>
                    </div>
                    {selectedAccessories.map((a) => (
                      <div key={a.id} className="mt-1 flex justify-between text-sm">
                        <span>
                          {a.name} × {a.quantity}
                        </span>
                        <span>{formatINR(a.price * a.quantity)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {selectedCafeItems.length > 0 && (
                  <div className="border-t border-[#E8D8DF] pt-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-[#641522]">
                        Addaholic Café
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="text-xs font-semibold text-[#641522] underline"
                      >
                        Edit
                      </button>
                    </div>
                    {selectedCafeItems.map((c) => (
                      <div key={c.id} className="mt-1 flex justify-between text-sm">
                        <span>
                          {c.name} × {c.quantity}
                        </span>
                        <span>{formatINR(c.price * c.quantity)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-1.5 border-t border-dashed border-[#E8D8DF] pt-3 text-sm">
                  <div className="flex justify-between text-[#33201E]/75">
                    <span>Estimated Subtotal</span>
                    <span>{formatINR(pricing.subtotal)}</span>
                  </div>
                  {pricing.activeOffer && (
                    <div className="flex justify-between text-[#287D4F]">
                      <span>{pricing.activeOffer.title}</span>
                      <span>-{formatINR(pricing.activeOffer.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#33201E]/75">
                    <span>Delivery Charge</span>
                    <span>{pricing.deliveryCharge > 0 ? formatINR(pricing.deliveryCharge) : '₹0'}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#8C1556]">
                    <span>
                      Estimated Total{cake.quotationPending ? ' (Indicative)' : ''}
                    </span>
                    <span>{formatINR(pricing.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5 — Digital Order Slip & Confirmation */}
          {step === 5 && submittedOrder && (
            <div className="space-y-4">
              <div className="no-print flex items-center gap-3 rounded-2xl border border-[#287D4F]/30 bg-[#287D4F]/10 p-4 text-[#287D4F]">
                <CheckCircle2 className="h-6 w-6 shrink-0" />
                <div>
                  <p className="text-sm font-bold">
                    Order Enquiry {submittedOrder.enquiryCode} Recorded
                  </p>
                  <p className="text-xs">
                    Your digital order slip is ready below. Share it on WhatsApp or save as PDF.
                  </p>
                </div>
              </div>
              <DigitalOrderSlip order={submittedOrder} settings={settings} />
            </div>
          )}
        </div>

        {/* Sticky Footer Controls */}
        <div className="no-print flex items-center justify-between gap-3 border-t border-[#E8D8DF] bg-white px-5 py-3.5">
          {step < 5 ? (
            <>
              <div className="text-xs">
                <span className="block text-[#33201E]/65">Estimated Total</span>
                <span className="text-base font-bold text-[#8C1556]">
                  {formatINR(pricing.total)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E8D8DF] px-4 py-2 text-sm font-semibold text-[#33201E] hover:bg-[#FFF7F9]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>
                )}
                {step < 4 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (step === 1 && !validateStep1()) return;
                      setStep((s) => s + 1);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#CC117B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8C1556]"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleConfirmEnquiry}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#CC117B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8C1556]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Generate Order Slip
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex w-full justify-end">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-full bg-[#33201E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#8C1556]"
              >
                Done &amp; Return
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
