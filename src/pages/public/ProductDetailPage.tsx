import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { formatINR, isOfferCurrentlyActive } from '../../utils/format';
import { MediaImage } from '../../components/common/MediaImage';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const products = useBakeryStore((s) => s.products);
  const categories = useBakeryStore((s) => s.categories);
  const offers = useBakeryStore((s) => s.offers);
  const openOrderingFlow = useBakeryStore((s) => s.openOrderingFlow);

  const product = products.find((p) => p.id === id);
  const category = categories.find((c) => c.id === product?.categoryId);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product?.variants[0]?.id ?? ''
  );
  const [eggless, setEggless] = useState<boolean>(
    product ? (product.regularAvailable ? false : product.egglessAvailable) : false
  );
  const [quantity, setQuantity] = useState<number>(1);

  const selectedVariant = useMemo(() => {
    if (!product) return undefined;
    return (
      product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0]
    );
  }, [product, selectedVariantId]);

  const activeOffer = useMemo(() => {
    if (!product) return undefined;
    return offers.find(
      (o) =>
        isOfferCurrentlyActive(o.startDate, o.endDate, o.active) &&
        (o.applyToAll || o.applicableProductIds.includes(product.id))
    );
  }, [offers, product]);

  if (!product || !product.published) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-editorial text-3xl font-bold text-[#33201E]">
          Cake Not Found
        </h1>
        <p className="mt-2 text-sm text-[#33201E]/75">
          This product may have been unpublished or removed.
        </p>
        <Link
          to="/catalog"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#CC117B] px-6 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const unitPrice = selectedVariant?.price ?? product.startingPrice;
  const totalEstimated = unitPrice * quantity;

  const handleOrderClick = () => {
    if (!product.available) return;
    openOrderingFlow({
      branch: 'ready_made',
      productId: product.id,
      productName: product.name,
      image: product.images[0],
      variantLabel: selectedVariant?.label,
      weight: selectedVariant?.weight ?? product.weights[0],
      flavour: selectedVariant?.flavour ?? product.flavours[0],
      eggless,
      quantity,
      unitPrice,
      quotationPending: false,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/catalog"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8C1556] hover:text-[#CC117B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catalogue
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-3 lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-[#E8D8DF] bg-white p-2.5">
            <MediaImage
              src={product.images[activeImageIdx] ?? product.images[0]}
              alt={product.name}
              loading="eager"
              className="aspect-[4/3] w-full rounded-2xl object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`overflow-hidden rounded-xl border-2 transition ${
                    activeImageIdx === idx ? 'border-[#CC117B]' : 'border-[#E8D8DF]'
                  }`}
                >
                  <MediaImage
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="h-16 w-20 object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Configuration Panel */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            {category && (
              <span className="rounded-full bg-[#F8DCE9] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                {category.name}
              </span>
            )}
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                product.available
                  ? 'bg-[#287D4F]/12 text-[#287D4F]'
                  : 'bg-[#C53030]/12 text-[#C53030]'
              }`}
            >
              {product.available ? 'Available for Enquiry' : 'Currently Unavailable'}
            </span>
          </div>

          <h1 className="mt-3 font-editorial text-3xl font-bold text-[#33201E] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-[#8C1556]">
              {formatINR(totalEstimated)}
            </span>
            <span className="text-xs text-[#33201E]/65">
              Demo illustrative price ({formatINR(unitPrice)} each)
            </span>
          </div>

          {activeOffer && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#287D4F]/30 bg-[#287D4F]/10 px-3.5 py-2 text-xs font-semibold text-[#287D4F]">
              <Tag className="h-3.5 w-3.5" />
              {activeOffer.title}
            </div>
          )}

          <p className="mt-5 text-base leading-relaxed text-[#33201E]/80">
            {product.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#33201E]/70">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#CC117B]" />
              Prep time: ~{product.preparationHours} hours
            </span>
            <span>Occasions: {product.occasions.join(', ')}</span>
          </div>

          {/* Variants (Size, Weight, Flavour) */}
          {product.variants.length > 0 && (
            <div className="mt-6">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                Select Weight, Size &amp; Flavour
              </label>
              <div className="mt-2.5 grid gap-2.5">
                {product.variants.map((variant) => {
                  const selected = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                        selected
                          ? 'border-[#CC117B] bg-white shadow-xs ring-1 ring-[#CC117B]'
                          : 'border-[#E8D8DF] bg-white/75 hover:border-[#CC117B]/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-[#CC117B] bg-[#CC117B] text-white'
                              : 'border-[#E8D8DF]'
                          }`}
                        >
                          {selected && <Check className="h-3 w-3" />}
                        </span>
                        <span className="text-sm font-semibold text-[#33201E]">
                          {variant.label}
                        </span>
                      </div>
                      <span className="text-sm font-bold text-[#8C1556]">
                        {formatINR(variant.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Regular vs Eggless + Quantity */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                Baking Preference
              </span>
              <div className="mt-2 flex gap-2">
                {product.regularAvailable && (
                  <button
                    type="button"
                    onClick={() => setEggless(false)}
                    className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      !eggless
                        ? 'border-[#CC117B] bg-[#F8DCE9]/60 text-[#8C1556]'
                        : 'border-[#E8D8DF] bg-white text-[#33201E]/75'
                    }`}
                  >
                    Regular
                  </button>
                )}
                {product.egglessAvailable && (
                  <button
                    type="button"
                    onClick={() => setEggless(true)}
                    className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      eggless
                        ? 'border-[#287D4F] bg-[#287D4F]/12 text-[#287D4F]'
                        : 'border-[#E8D8DF] bg-white text-[#33201E]/75'
                    }`}
                  >
                    Eggless
                  </button>
                )}
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                Quantity
              </span>
              <div className="mt-2 inline-flex items-center gap-4 rounded-xl border border-[#E8D8DF] bg-white px-4 py-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="text-[#8C1556]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[1.5rem] text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="text-[#8C1556]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {!product.available ? (
            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-[#C53030]/30 bg-[#C53030]/10 p-4 text-sm text-[#C53030]">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>
                This cake is currently marked unavailable by the bakery and cannot be ordered right now.
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleOrderClick}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#CC117B] px-7 py-4 text-sm font-bold tracking-wide text-white shadow-md transition hover:bg-[#8C1556]"
            >
              <ShoppingBag className="h-4 w-4" />
              Proceed to Order Enquiry · {formatINR(totalEstimated)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
