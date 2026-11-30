import {
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Truck,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { buildWhatsAppUrl, formatINR } from '../../utils/format';
import { MediaImage } from '../../components/common/MediaImage';

export function VisitPage() {
  const visit = useBakeryStore((s) => s.content.visit);
  const settings = useBakeryStore((s) => s.settings);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.businessName}! I would like directions / visit information.`
  );

  return (
    <div className="editorial-paper pb-16">
      <section className="border-b border-[#E8D8DF] bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#CC117B]">
            Studio &amp; Café Location
          </p>
          <h1
            className="mt-2 font-editorial font-bold text-[#33201E]"
            style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)' }}
          >
            {visit.pageTitle}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#33201E]/75">{visit.pageSubtitle}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {settings.showDemoPlaceholdersNotice && (
          <div className="mb-8 rounded-2xl border border-[#B7791F]/35 bg-[#FFF8EB] px-4 py-3 text-xs text-[#7B4F10]">
            <strong>Demonstration Notice:</strong> Address, phone number, and opening hours below
            are clearly marked placeholders until verified store details are entered in{' '}
            <strong>Admin → Settings</strong>.
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact & Hours Card */}
          <div className="space-y-6 rounded-3xl border border-[#E8D8DF] bg-white p-6 sm:p-8 lg:col-span-6">
            <h2 className="font-editorial text-2xl font-bold text-[#33201E]">
              {settings.businessName} × Addaholic Café
            </h2>

            <dl className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#CC117B]" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                    Store Address
                  </dt>
                  <dd className="mt-0.5 text-[#33201E]/85">{settings.storeAddress}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#CC117B]" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                    Opening Hours
                  </dt>
                  <dd className="mt-0.5 text-[#33201E]/85">{settings.openingHours}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#CC117B]" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                    Phone &amp; Email
                  </dt>
                  <dd className="mt-0.5 text-[#33201E]/85">
                    {settings.phone} · {settings.email}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={settings.googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#CC117B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8C1556]"
              >
                <Navigation className="h-4 w-4" />
                Get Directions
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#287D4F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#20653F]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Us
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D8DF] px-4 py-2.5 text-sm font-semibold text-[#8C1556] hover:border-[#CC117B]"
              >
                <Instagram className="h-4 w-4" />
                Social
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Pickup & Delivery Info */}
            <div className="grid gap-4 border-t border-[#E8D8DF] pt-5 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#FFF7F9] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Pickup Information
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#33201E]/80">
                  {visit.pickupDetails}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF7F9] p-4">
                <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  <Truck className="h-3.5 w-3.5" />
                  Delivery Info (Base {formatINR(settings.baseDeliveryCharge)})
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#33201E]/80">
                  {visit.deliveryDetails}
                </p>
              </div>
            </div>
          </div>

          {/* Photography Pair */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
            <figure className="overflow-hidden rounded-3xl border border-[#E8D8DF] bg-white p-2.5">
              <MediaImage
                src={visit.bakeryImage}
                alt="Bakeaholic bakery counter"
                className="aspect-[16/9] w-full rounded-2xl object-cover"
              />
              <figcaption className="px-2 pt-2 text-xs font-semibold text-[#8C1556]">
                Bakeaholic Bakery — Celebration Cake Studio
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-3xl border-2 border-[#641522] bg-[#641522] p-2.5 text-[#FFCA00]">
              <MediaImage
                src={visit.cafeImage}
                alt="Addaholic café"
                className="aspect-[16/9] w-full rounded-2xl object-cover"
              />
              <figcaption className="flex items-center justify-between px-2 pt-2 text-xs font-bold">
                <span>Addaholic Café — Right Next Door</span>
                <a
                  href={settings.addaholicMenuUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  Digital Menu ↗
                </a>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </div>
  );
}
