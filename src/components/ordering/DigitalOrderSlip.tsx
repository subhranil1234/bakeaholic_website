import { useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Printer,
  Sparkles,
} from 'lucide-react';
import type { BusinessSettings, OrderEnquiry } from '../../types/domain';
import { buildWhatsAppUrl, formatINR, formatShortDate } from '../../utils/format';
import { MediaImage } from '../common/MediaImage';

interface DigitalOrderSlipProps {
  order: OrderEnquiry;
  settings: BusinessSettings;
  defaultView?: 'customer' | 'owner';
}

export function buildOrderPlainText(order: OrderEnquiry, settings: BusinessSettings): string {
  const lines: string[] = [
    `*${settings.businessName} — Order Enquiry Slip*`,
    `Enquiry ID: ${order.enquiryCode}`,
    `Date: ${formatShortDate(order.createdAt)}`,
    `Status: ${order.status.replace('_', ' ').toUpperCase()}`,
    '',
    `*Customer:* ${order.customer.name} (${order.customer.phone})`,
    `Occasion Date & Time: ${order.customer.occasionDate} at ${order.customer.requiredTime}`,
    `Fulfillment: ${
      order.customer.fulfillmentType === 'delivery'
        ? `Delivery — ${order.customer.deliveryAddress ?? ''} (${order.customer.deliveryArea ?? ''})`
        : 'Bakery Counter Pickup'
    }`,
    '',
    `*Cake Selection (${order.cake.branch === 'custom' ? 'Bake Your Cake Custom' : 'Ready-Made'}):*`,
    `- ${order.cake.productName} × ${order.cake.quantity}`,
    `- Preference: ${order.cake.eggless ? 'Eggless' : 'Regular'}`,
  ];

  if (order.cake.variantLabel) lines.push(`- Variant: ${order.cake.variantLabel}`);
  if (order.cake.customSpec) {
    const cs = order.cake.customSpec;
    lines.push(
      `- Occasion: ${cs.occasion} | Flavour: ${cs.flavour}`,
      `- Weight: ${cs.weight} | Shape: ${cs.shape}`,
      `- Palette: ${cs.colour} | Theme: ${cs.theme}`,
      `- Inscription: "${cs.inscription || 'None'}"`,
      `- Customer Budget: ${cs.budget || 'Flexible'}`
    );
    if (cs.instructions) lines.push(`- Custom Notes: ${cs.instructions}`);
  }

  if (order.accessories.length > 0) {
    lines.push('', '*Celebration Accessories:*');
    order.accessories.forEach((a) =>
      lines.push(`- ${a.name} × ${a.quantity} (${formatINR(a.price * a.quantity)})`)
    );
  }

  if (order.cafeItems.length > 0) {
    lines.push('', '*Addaholic Café Selections:*');
    order.cafeItems.forEach((c) =>
      lines.push(`- ${c.name} × ${c.quantity} (${formatINR(c.price * c.quantity)})`)
    );
  }

  lines.push(
    '',
    `Estimated Subtotal: ${formatINR(order.estimatedSubtotal)}`,
    ...(order.offerApplied
      ? [`Demo Offer (${order.offerApplied.title}): -${formatINR(order.offerApplied.discountAmount)}`]
      : []),
    `Delivery Charge: ${order.deliveryCharge > 0 ? formatINR(order.deliveryCharge) : 'Free / Pickup'}`,
    `Estimated Total: ${formatINR(order.estimatedTotal)}${
      order.hasQuotationPending ? ' (Custom cake quotation pending confirmation)' : ''
    }`,
    '',
    'Note: Enquiry slip only — not a paid invoice or confirmed booking.'
  );
  return lines.join('\n');
}

export function DigitalOrderSlip({
  order,
  settings,
  defaultView = 'customer',
}: DigitalOrderSlipProps) {
  const [viewMode, setViewMode] = useState<'customer' | 'owner'>(defaultView);
  const [copied, setCopied] = useState(false);

  const plainText = buildOrderPlainText(order, settings);
  const whatsappHref = buildWhatsAppUrl(settings.whatsappNumber, plainText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="space-y-4">
      {/* Preview switcher & utility actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8D8DF] bg-[#FFF7F9] p-2.5">
        <div className="flex rounded-lg bg-white p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setViewMode('customer')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'customer'
                ? 'bg-[#CC117B] text-white'
                : 'text-[#33201E]/75 hover:text-[#CC117B]'
            }`}
          >
            Customer Slip Preview
          </button>
          <button
            type="button"
            onClick={() => setViewMode('owner')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'owner'
                ? 'bg-[#8C1556] text-white'
                : 'text-[#33201E]/75 hover:text-[#8C1556]'
            }`}
          >
            Owner Slip Preview
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8D8DF] bg-white px-3 py-1.5 text-xs font-semibold text-[#33201E] hover:border-[#CC117B]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#287D4F]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Details'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8D8DF] bg-white px-3 py-1.5 text-xs font-semibold text-[#33201E] hover:border-[#CC117B]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#287D4F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#20653F]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Send WhatsApp Enquiry
          </a>
        </div>
      </div>

      {/* Printable Digital Order Slip */}
      <div className="print-only-slip rounded-2xl border border-[#E8D8DF] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#E8D8DF] pb-4">
          <div className="flex items-center gap-3">
            <MediaImage
              src={settings.logoUrl}
              alt={settings.businessName}
              className="h-12 w-12 rounded-full border border-[#E8D8DF] object-cover"
            />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#CC117B]">
                {viewMode === 'owner' ? 'Kitchen & Counter Copy' : 'Digital Order Enquiry Slip'}
              </p>
              <h3 className="font-editorial text-xl font-bold text-[#33201E]">
                {settings.businessName}
              </h3>
              <p className="text-xs text-[#33201E]/65">{settings.tagline}</p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="inline-block rounded-full bg-[#F8DCE9] px-3 py-1 text-xs font-bold text-[#8C1556]">
              ID: {order.enquiryCode}
            </span>
            <p className="mt-1.5 text-xs text-[#33201E]/65">
              Generated {formatShortDate(order.createdAt)}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[#B7791F]/30 bg-[#FFF8EB] px-3.5 py-2.5 text-xs text-[#7B4F10]">
          <strong>Enquiry Confirmation Only:</strong> This digital slip records your cake enquiry
          and estimated total. It is <strong>not a paid invoice or confirmed booking</strong>. Final
          availability{order.hasQuotationPending ? ', custom cake quotation,' : ''} and payment are
          confirmed separately by our team.
        </div>

        {/* Customer & Fulfillment Grid */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-[#FFF7F9] p-3.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#8C1556]">Customer Details</p>
            <p className="mt-1.5 text-sm font-semibold text-[#33201E]">{order.customer.name}</p>
            <p className="text-[#33201E]/80">{order.customer.phone}</p>
            {order.customer.email && <p className="text-[#33201E]/70">{order.customer.email}</p>}
          </div>
          <div className="rounded-xl bg-[#FFF7F9] p-3.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-[#8C1556]">Schedule &amp; Handover</p>
            <p className="mt-1.5 font-semibold text-[#33201E]">
              {order.customer.occasionDate} · {order.customer.requiredTime}
            </p>
            <p className="mt-0.5 capitalize text-[#33201E]/80">
              {order.customer.fulfillmentType === 'delivery'
                ? `Delivery: ${order.customer.deliveryAddress ?? ''} (${order.customer.deliveryArea ?? ''})`
                : 'Self Pickup at Bakeaholic Counter'}
            </p>
            {order.customer.specialInstructions && (
              <p className="mt-1 text-[#33201E]/70">Note: {order.customer.specialInstructions}</p>
            )}
          </div>
        </div>

        {/* Cake Details */}
        <div className="mt-5 border-t border-[#E8D8DF] pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#8C1556]">
            Cake Selection
          </p>
          <div className="mt-2 flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-[#33201E]">
                {order.cake.productName} × {order.cake.quantity}
              </p>
              <p className="text-xs text-[#33201E]/75">
                {order.cake.eggless ? 'Eggless' : 'Regular'}
                {order.cake.variantLabel ? ` · ${order.cake.variantLabel}` : ''}
              </p>
              {order.cake.quotationPending && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#B7791F]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#B7791F]">
                  <Sparkles className="h-3 w-3" />
                  Custom Quotation Pending Confirmation
                </span>
              )}
            </div>
            <p className="font-semibold text-[#33201E]">
              {formatINR(order.cake.unitPrice * order.cake.quantity)}
            </p>
          </div>

          {order.cake.customSpec && (
            <div className="mt-3 grid gap-2 rounded-xl border border-[#E8D8DF] bg-[#FFF7F9]/70 p-3 text-xs sm:grid-cols-2">
              <p><strong>Occasion:</strong> {order.cake.customSpec.occasion}</p>
              <p><strong>Flavour:</strong> {order.cake.customSpec.flavour}</p>
              <p><strong>Weight:</strong> {order.cake.customSpec.weight}</p>
              <p><strong>Shape:</strong> {order.cake.customSpec.shape}</p>
              <p><strong>Palette:</strong> {order.cake.customSpec.colour}</p>
              <p><strong>Theme:</strong> {order.cake.customSpec.theme}</p>
              <p><strong>Inscription:</strong> {order.cake.customSpec.inscription || 'None'}</p>
              <p><strong>Budget:</strong> {order.cake.customSpec.budget || 'Flexible'}</p>
              {order.cake.customSpec.instructions && (
                <p className="sm:col-span-2">
                  <strong>Instructions:</strong> {order.cake.customSpec.instructions}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Accessories */}
        {order.accessories.length > 0 && (
          <div className="mt-4 border-t border-[#E8D8DF] pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#8C1556]">
              Celebration Accessories
            </p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {order.accessories.map((item) => (
                <li key={item.id} className="flex justify-between">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium">{formatINR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Addaholic Cafe Items */}
        {order.cafeItems.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#641522]/25 bg-[#FFCA00]/12 p-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#641522]">
              Addaholic Café Selections
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-[#33201E]">
              {order.cafeItems.map((item) => (
                <li key={item.id} className="flex justify-between">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium">{formatINR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Totals */}
        <div className="mt-5 space-y-1.5 border-t border-dashed border-[#E8D8DF] pt-4 text-sm">
          <div className="flex justify-between text-[#33201E]/75">
            <span>Estimated Subtotal</span>
            <span>{formatINR(order.estimatedSubtotal)}</span>
          </div>
          {order.offerApplied && (
            <div className="flex justify-between text-[#287D4F]">
              <span>Offer ({order.offerApplied.title})</span>
              <span>-{formatINR(order.offerApplied.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#33201E]/75">
            <span>Delivery Charge</span>
            <span>{order.deliveryCharge > 0 ? formatINR(order.deliveryCharge) : '₹0 (Pickup)'}</span>
          </div>
          <div className="flex justify-between border-t border-[#E8D8DF] pt-2 text-base font-bold text-[#8C1556]">
            <span>
              Estimated Total{order.hasQuotationPending ? ' (Indicative)' : ''}
            </span>
            <span>{formatINR(order.estimatedTotal)}</span>
          </div>
        </div>

        {/* Owner extra footer / Business contact */}
        <div className="mt-5 border-t border-[#E8D8DF] pt-3 text-xs text-[#33201E]/65">
          {viewMode === 'owner' ? (
            <p>
              <strong>Internal Prep Note:</strong> Review {order.cake.branch === 'custom' ? 'custom specifications & reference image' : 'ready-made stock'} before confirming slot via WhatsApp ({order.customer.phone}).
            </p>
          ) : (
            <p>
              {settings.businessName} · {settings.storeAddress} · {settings.phone}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
