import { Link } from 'react-router-dom';
import { ArrowRight, Coffee, Sparkles } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { MediaImage } from '../../components/common/MediaImage';

export function ExperiencePage() {
  const exp = useBakeryStore((s) => s.content.experience);

  return (
    <div className="editorial-paper">
      {/* Magazine Hero */}
      <section className="border-b border-[#E8D8DF] bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#CC117B]">
            Editorial Brand Story
          </p>
          <h1
            className="mt-3 font-editorial font-bold leading-tight text-[#33201E]"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 4rem)' }}
          >
            {exp.heroTitle}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#33201E]/75 sm:text-lg">
            {exp.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Brand Journey & Founder Placeholder Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="font-hand text-2xl font-bold text-[#CC117B]">
              Chapter One
            </span>
            <h2 className="mt-1 font-editorial text-3xl font-bold text-[#33201E]">
              {exp.brandJourneyTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#33201E]/80">
              {exp.brandJourneyBody}
            </p>

            <div className="mt-8 rounded-2xl border border-[#E8D8DF] bg-white p-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8C1556]">
                {exp.founderLabel}
              </p>
              <h3 className="mt-1 font-editorial text-2xl font-bold text-[#33201E]">
                {exp.founderName}
              </h3>
              <p className="text-xs font-semibold text-[#CC117B]">{exp.founderRole}</p>
              <blockquote className="mt-3 font-editorial text-base italic text-[#33201E]/85">
                {exp.founderNote}
              </blockquote>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#E8D8DF] bg-white p-3 shadow-sm">
              <MediaImage
                src={exp.founderImage}
                alt="Bakeaholic founder & artisan studio"
                className="aspect-[4/5] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Cake Preparation & Craftsmanship Showcase */}
      <section className="border-y border-[#E8D8DF] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#CC117B]">
              Behind the Counter
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-bold text-[#33201E] sm:text-4xl">
              {exp.craftsmanshipTitle}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {exp.craftsmanshipSteps.map((step) => (
              <article
                key={step.title}
                className="overflow-hidden rounded-2xl border border-[#E8D8DF] bg-[#FFF7F9]"
              >
                <MediaImage
                  src={step.image}
                  alt={step.title}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-5">
                  <h3 className="font-editorial text-xl font-bold text-[#33201E]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#33201E]/75">
                    {step.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Live Bakery & Celebration Services */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8DCE9] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#8C1556]">
              <Sparkles className="h-3.5 w-3.5 text-[#CC117B]" />
              Live Bakery Experience
            </span>
            <h2 className="mt-3 font-editorial text-3xl font-bold text-[#33201E]">
              {exp.liveBakeryTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#33201E]/80">
              {exp.liveBakeryBody}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/catalog/customise"
                className="inline-flex items-center gap-2 rounded-full bg-[#CC117B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8C1556]"
              >
                Bake Your Cake
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/visit"
                className="inline-flex items-center gap-2 rounded-full border border-[#E8D8DF] bg-white px-6 py-3 text-sm font-semibold text-[#8C1556] hover:border-[#CC117B]"
              >
                Visit the Studio
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {exp.celebrationServices.map((srv) => (
              <div
                key={srv.title}
                className="rounded-2xl border border-[#E8D8DF] bg-white p-5"
              >
                <h3 className="font-editorial text-lg font-bold text-[#8C1556]">
                  {srv.title}
                </h3>
                <p className="mt-2 text-sm text-[#33201E]/75">{srv.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bakery Gallery */}
      <section className="border-t border-[#E8D8DF] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-editorial text-3xl font-bold text-[#33201E]">
            Studio Gallery
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {exp.galleryImages.map((img, i) => (
              <figure
                key={i}
                className="overflow-hidden rounded-2xl border border-[#E8D8DF] bg-[#FFF7F9]"
              >
                <MediaImage
                  src={img.url}
                  alt={img.caption}
                  className="aspect-square w-full object-cover"
                />
                <figcaption className="px-3.5 py-2.5 text-xs font-semibold text-[#8C1556]">
                  {img.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Addaholic Café Experience (15% Brand Space, Burgundy & Yellow Identity) */}
      <section id="addaholic" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border-2 border-[#641522] bg-[#641522] text-white shadow-xl">
          <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <MediaImage
                src={exp.addaholicImage}
                alt="Addaholic café food and beverages"
                className="aspect-[4/3] w-full rounded-2xl border-2 border-[#FFCA00] object-cover"
              />
            </div>
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/addaholic-logo.png"
                  alt="Addaholic Café Logo"
                  className="h-11 w-11 rounded-full border border-[#FFCA00] bg-white object-contain p-0.5"
                />
                <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#FFCA00] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#641522]">
                  <Coffee className="h-3.5 w-3.5" />
                  Addaholic Café Experience
                </span>
              </div>

              <h2 className="mt-4 font-editorial text-3xl font-bold text-[#FFCA00] sm:text-4xl">
                {exp.addaholicTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
                {exp.addaholicBody}
              </p>

              <ul className="mt-5 grid gap-2 text-sm text-[#FFCA00]/95 sm:grid-cols-2">
                {exp.addaholicHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFCA00]" />
                    <span className="text-white/90">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/catalog"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FFCA00] px-6 py-3 text-sm font-extrabold text-[#641522] transition hover:bg-white"
                >
                  Pair Café Bites with a Cake
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
