import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import anime from 'animejs';
import {
  ArrowRight,
  CalendarHeart,
  Coffee,
  ExternalLink,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { isOfferCurrentlyActive } from '../../utils/format';
import { MediaImage } from '../../components/common/MediaImage';
import { ProductCard } from '../../components/product/ProductCard';
import type { HomeSectionKey } from '../../types/domain';

const OCCASION_LINKS = [
  { label: 'Birthday', note: 'Joyful centrepieces & bento boxes' },
  { label: 'Anniversary', note: 'Botanical tiers & rose-pistachio' },
  { label: 'Wedding', note: 'Multi-tier editorial patisserie' },
  { label: 'Gifting', note: 'Ribboned cupcakes & cookie tins' },
];

export function HomePage() {
  const reducedMotion = usePrefersReducedMotion();
  const heroRef = useRef<HTMLDivElement>(null);

  const home = useBakeryStore((s) => s.content.home);
  const reviewsContent = useBakeryStore((s) => s.content.reviews);
  const settings = useBakeryStore((s) => s.settings);
  const products = useBakeryStore((s) => s.products);
  const categories = useBakeryStore((s) => s.categories);
  const offers = useBakeryStore((s) => s.offers);
  const testimonials = useBakeryStore((s) => s.testimonials);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const publishedProducts = useMemo(
    () => products.filter((p) => p.published),
    [products]
  );
  const featuredProducts = useMemo(
    () => publishedProducts.filter((p) => p.featured).slice(0, 3),
    [publishedProducts]
  );
  const bestsellingProducts = useMemo(
    () => publishedProducts.filter((p) => p.bestselling).slice(0, 3),
    [publishedProducts]
  );
  const activeOffers = useMemo(
    () => offers.filter((o) => isOfferCurrentlyActive(o.startDate, o.endDate, o.active)),
    [offers]
  );
  const visibleTestimonials = useMemo(
    () => testimonials.filter((t) => t.visible),
    [testimonials]
  );

  useEffect(() => {
    if (reducedMotion || !heroRef.current) return;
    const targets = heroRef.current.querySelectorAll('.hero-stagger');
    anime({
      targets,
      translateY: [18, 0],
      opacity: [0, 1],
      delay: anime.stagger(90),
      duration: 620,
      easing: 'easeOutCubic',
    });
  }, [reducedMotion]);

  const renderSection = (key: HomeSectionKey) => {
    if (!home.sectionVisibility[key]) return null;

    switch (key) {
      case 'intro':
        return (
          <section key="intro" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-3xl border border-[#E8D8DF] bg-white p-2.5 shadow-sm">
                  <MediaImage
                    src={home.introImage}
                    alt="Bakeaholic bakery craft"
                    className="aspect-[4/5] w-full rounded-2xl object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-7 lg:pl-8">
                <span className="inline-block font-hand text-2xl font-bold text-[#CC117B]">
                  Our Studio Philosophy
                </span>
                <h2 className="mt-2 font-editorial text-3xl font-bold leading-tight text-[#33201E] sm:text-5xl">
                  {home.introHeading}
                </h2>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#33201E]/80 sm:text-lg">
                  {home.introBody}
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    to="/catalog"
                    className="inline-flex items-center gap-2 rounded-full border border-[#CC117B] px-6 py-3 text-sm font-semibold text-[#8C1556] transition hover:bg-[#CC117B] hover:text-white"
                  >
                    Browse Ready-Made Cakes
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/catalog/customise"
                    className="inline-flex items-center gap-2 rounded-full bg-[#F8DCE9] px-6 py-3 text-sm font-semibold text-[#8C1556] transition hover:bg-[#CC117B] hover:text-white"
                  >
                    Start Bake Your Cake
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );

      case 'featured':
        if (featuredProducts.length === 0) return null;
        return (
          <section key="featured" className="border-y border-[#E8D8DF] bg-white py-16 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#CC117B]">
                    Curated Editorial Selection
                  </p>
                  <h2 className="mt-2 font-editorial text-3xl font-bold text-[#33201E] sm:text-4xl">
                    Featured Celebration Cakes
                  </h2>
                </div>
                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8C1556] underline decoration-[#CC117B]/40 underline-offset-4 hover:text-[#CC117B]"
                >
                  View Full Catalogue
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    categoryName={categoryMap.get(p.categoryId)}
                  />
                ))}
              </div>
            </div>
          </section>
        );

      case 'bestsellers':
        if (bestsellingProducts.length === 0) return null;
        return (
          <section key="bestsellers" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-hand text-2xl font-bold text-[#CC117B]">
                  Most Requested at the Counter
                </p>
                <h2 className="mt-1 font-editorial text-3xl font-bold text-[#33201E] sm:text-4xl">
                  Signature Bestsellers
                </h2>
              </div>
              <Link
                to="/catalog"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D8DF] bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#8C1556] hover:border-[#CC117B]"
              >
                Explore All
              </Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {bestsellingProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  categoryName={categoryMap.get(p.categoryId)}
                />
              ))}
            </div>
          </section>
        );

      case 'occasions':
        return (
          <section key="occasions" className="border-y border-[#E8D8DF] bg-[#F8DCE9]/35 py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8C1556]">
                  Discover by Milestone
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-bold text-[#33201E] sm:text-4xl">
                  Every Gathering Deserves Its Own Flavour
                </h2>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {OCCASION_LINKS.map((occ) => (
                  <Link
                    key={occ.label}
                    to={`/catalog?occasion=${encodeURIComponent(occ.label)}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#E8D8DF] bg-white p-6 transition hover:border-[#CC117B] hover:shadow-md"
                  >
                    <div>
                      <CalendarHeart className="h-6 w-6 text-[#CC117B]" aria-hidden="true" />
                      <h3 className="mt-4 font-editorial text-2xl font-bold text-[#33201E] group-hover:text-[#CC117B]">
                        {occ.label}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#33201E]/70">{occ.note}</p>
                    </div>
                    <span className="mt-6 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                      Filter Cakes
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'customIntro':
        return (
          <section key="customIntro" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid items-center gap-10 overflow-hidden rounded-3xl border border-[#E8D8DF] bg-white p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8DCE9] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#8C1556]">
                  <Sparkles className="h-3.5 w-3.5 text-[#CC117B]" />
                  Branch B · Bake Your Cake
                </span>
                <h2 className="mt-4 font-editorial text-3xl font-bold leading-tight text-[#33201E] sm:text-4xl">
                  {home.customSectionTitle}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#33201E]/80">
                  {home.customSectionBody}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/catalog/customise"
                    className="inline-flex items-center gap-2 rounded-full bg-[#CC117B] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#8C1556]"
                  >
                    Design Your Custom Cake
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6">
                <MediaImage
                  src={home.customSectionImage}
                  alt="Custom celebration cake studio"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
              </div>
            </div>
          </section>
        );

      case 'liveShowcase':
        return (
          <section key="liveShowcase" className="bg-[#33201E] py-16 text-[#FFF7F9] lg:py-24">
            <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
              <div className="lg:col-span-6">
                <MediaImage
                  src={home.liveShowcaseImage}
                  alt="Live bakery finishing station"
                  className="aspect-[4/3] w-full rounded-3xl border border-white/15 object-cover"
                />
              </div>
              <div className="lg:col-span-6 lg:pl-6">
                <p className="font-hand text-2xl font-bold text-[#F8DCE9]">
                  Fresh from the Finishing Table
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-bold sm:text-4xl">
                  {home.liveShowcaseTitle}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#FFF7F9]/80">
                  {home.liveShowcaseBody}
                </p>
                <Link
                  to="/experience"
                  className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#F8DCE9]/50 px-6 py-3 text-sm font-semibold text-[#FFF7F9] transition hover:bg-[#CC117B] hover:border-[#CC117B]"
                >
                  Step Inside Our Bakery
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        );

      case 'storytelling':
        return (
          <section key="storytelling" className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:py-24">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#CC117B]">
              {home.storytellingTitle}
            </p>
            <blockquote className="mt-4 font-editorial text-3xl font-semibold italic leading-snug text-[#33201E] sm:text-5xl">
              “{home.storytellingQuote}”
            </blockquote>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#33201E]/75">
              {home.storytellingBody}
            </p>
            <Link
              to="/bake-wall"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#8C1556] underline decoration-[#CC117B]/50 underline-offset-4 hover:text-[#CC117B]"
            >
              Visit the Bake Wall Scrapbook
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        );

      case 'promotions':
        if (activeOffers.length === 0) return null;
        return (
          <section key="promotions" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
            <div className="grid gap-6 md:grid-cols-2">
              {activeOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="flex flex-col justify-between gap-6 rounded-3xl border border-[#CC117B]/30 bg-gradient-to-br from-[#F8DCE9]/70 to-white p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CC117B] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                      <Tag className="h-3 w-3" />
                      Seasonal Promotion
                    </span>
                    <h3 className="mt-3 font-editorial text-2xl font-bold text-[#33201E]">
                      {offer.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#33201E]/75">{offer.subtitle}</p>
                    <Link
                      to="/catalog"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#8C1556] hover:text-[#CC117B]"
                    >
                      Explore Eligible Cakes
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <MediaImage
                    src={offer.image}
                    alt={offer.title}
                    className="h-32 w-full shrink-0 rounded-2xl object-cover sm:w-36"
                  />
                </div>
              ))}
            </div>
          </section>
        );

      case 'testimonials':
        if (!reviewsContent.showHomeTestimonials || visibleTestimonials.length === 0) return null;
        return (
          <section key="testimonials" className="border-t border-[#E8D8DF] bg-white py-16 lg:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#CC117B]">
                    Sample Guest Reflections (Demo Placeholders)
                  </p>
                  <h2 className="mt-2 font-editorial text-3xl font-bold text-[#33201E]">
                    Shared Around the Cake Table
                  </h2>
                </div>
                <Link
                  to="/reviews"
                  className="text-sm font-bold text-[#8C1556] underline underline-offset-4 hover:text-[#CC117B]"
                >
                  Open Reviews Panel
                </Link>
              </div>
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {visibleTestimonials.map((t) => (
                  <article
                    key={t.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E8D8DF] bg-[#FFF7F9] p-6"
                  >
                    <div>
                      <div className="flex items-center gap-1 text-[#CC117B]">
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-[#33201E]/85">
                        “{t.quote}”
                      </p>
                    </div>
                    <div className="mt-5 border-t border-[#E8D8DF] pt-3 text-xs">
                      <p className="font-bold text-[#33201E]">{t.author}</p>
                      <p className="text-[#8C1556]">
                        {t.occasion} · {t.sourceLabel}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      case 'addaholicIntro':
        return (
          <section key="addaholicIntro" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-3xl border-2 border-[#641522] bg-[#641522] text-white">
              <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#FFCA00] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#641522]">
                    <Coffee className="h-3.5 w-3.5" />
                    Sister Café · 15% of Our House
                  </span>
                  <h2 className="mt-4 font-editorial text-3xl font-bold text-white sm:text-4xl">
                    {home.addaholicSectionTitle}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                    {home.addaholicSectionBody}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href="https://www.google.com/maps/place/Addaholic+Cafe/@22.633123,88.3780441,17z/data=!4m15!1m8!3m7!1s0x39f89d550f19b397:0xbe595e40d62ca093!2sAddaholic+Cafe!8m2!3d22.633123!4d88.3780441!10e1!16s%2Fg%2F11sv6sqn2c!3m5!1s0x39f89d550f19b397:0xbe595e40d62ca093!8m2!3d22.633123!4d88.3780441!16s%2Fg%2F11sv6sqn2c?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#FFCA00] px-6 py-2.5 text-sm font-extrabold text-[#641522] transition hover:bg-white"
                    >
                      Discover Addaholic Café
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <MediaImage
                    src={home.addaholicSectionImage}
                    alt="Addaholic café spread"
                    className="aspect-[4/3] w-full rounded-2xl border-2 border-[#FFCA00]/50 object-cover"
                  />
                </div>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="editorial-paper">
      {/* Exaggerated Editorial Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E8D8DF] bg-[#FFF7F9]">
        <div
          ref={heroRef}
          className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8 lg:py-20"
        >
          <div className="lg:col-span-7">
            <p className="hero-stagger text-xs font-bold uppercase tracking-[0.22em] text-[#CC117B]">
              {home.heroEyebrow}
            </p>
            <h1
              className="hero-stagger mt-4 font-editorial font-bold leading-[0.98] text-[#33201E]"
              style={{ fontSize: 'clamp(2.75rem, 6.2vw, 5.25rem)' }}
            >
              {home.heroHeadline}
            </h1>
            <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-[#33201E]/80 sm:text-lg">
              {home.heroSubheadline}
            </p>

            {/* Mandatory Primary CTA Buttons */}
            <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 rounded-full bg-[#CC117B] px-7 py-4 text-sm font-bold tracking-wide text-white shadow-md transition hover:scale-[1.02] hover:bg-[#8C1556]"
              >
                {home.heroPrimaryCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/experience"
                className="inline-flex items-center gap-2 rounded-full border border-[#8C1556]/40 bg-white px-7 py-4 text-sm font-bold tracking-wide text-[#8C1556] transition hover:border-[#CC117B] hover:bg-[#F8DCE9]/60"
              >
                {home.heroSecondaryCta}
              </Link>
            </div>
          </div>

          {/* Framed Editorial Hero Photography */}
          <div className="hero-stagger relative lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#E8D8DF] bg-white p-3 shadow-xl">
              <MediaImage
                src={home.heroImage}
                alt="Bakeaholic signature celebration cake"
                loading="eager"
                className="aspect-[4/5] w-full rounded-[1.45rem] object-cover"
              />
            </div>
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#E8D8DF] bg-white/95 px-4 py-3 shadow-sm sm:absolute sm:-bottom-5 sm:-left-6 sm:mt-0 sm:w-64">
              <MediaImage
                src={settings.logoUrl}
                alt={settings.businessName}
                className="h-10 w-10 rounded-full object-cover"
              />
              <div className="pl-3">
                <p className="font-hand text-lg font-bold leading-none text-[#CC117B]">
                  Handcrafted Fresh
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#33201E]/70">
                  Ready-made &amp; bespoke cakes
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ordered & Toggleable Editorial Sections */}
      {home.sectionOrder.map((sectionKey) => renderSection(sectionKey))}
    </div>
  );
}
