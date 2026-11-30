import { ExternalLink, Info, Star } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';

export function ReviewsPage() {
  const reviewsContent = useBakeryStore((s) => s.content.reviews);
  const testimonials = useBakeryStore((s) => s.testimonials);
  const settings = useBakeryStore((s) => s.settings);

  const visibleTestimonials = testimonials.filter((t) => t.visible);

  return (
    <div className="editorial-paper pb-16">
      <section className="border-b border-[#E8D8DF] bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#CC117B]">
            Community Feedback
          </p>
          <h1
            className="mt-2 font-editorial font-bold text-[#33201E]"
            style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)' }}
          >
            {reviewsContent.sectionTitle}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#33201E]/75">
            {reviewsContent.sectionSubtitle}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Honest Demo Disclaimer */}
        <div className="flex items-start gap-3 rounded-2xl border border-[#B7791F]/35 bg-[#FFF8EB] p-4 text-xs text-[#7B4F10]">
          <Info className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">Demonstration Review Panel Notice</p>
            <p className="mt-0.5">{reviewsContent.demoDisclaimer}</p>
          </div>
        </div>

        {/* Summary & Voluntary Google Profile Links */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#E8D8DF] bg-white p-6 sm:p-8">
          <div>
            <span className="inline-block rounded-full bg-[#F8DCE9] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8C1556]">
              Google Business Profile Integration Ready
            </span>
            <h2 className="mt-3 font-editorial text-2xl font-bold text-[#33201E]">
              Live Google Rating Sync Pending
            </h2>
            <p className="mt-1 max-w-xl text-sm text-[#33201E]/75">
              This demo displays {visibleTestimonials.length} clearly labelled sample testimonial(s).
              Live Google rating &amp; review counts are intentionally not fabricated and will load
              directly once connected to your Google Business Profile.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={settings.googleReviewLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#E8D8DF] bg-[#FFF7F9] px-5 py-3 text-sm font-semibold text-[#8C1556] hover:border-[#CC117B]"
            >
              Read More Reviews
              <ExternalLink className="h-4 w-4" />
            </a>
            <a
              href={settings.googleReviewLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#CC117B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8C1556]"
            >
              Write a Review
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Sample Cards */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {visibleTestimonials.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E8D8DF] bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[#CC117B]">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <span className="rounded-full bg-[#FFF7F9] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8C1556]">
                    {item.sourceLabel}
                  </span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#33201E]/85">
                  “{item.quote}”
                </p>
              </div>
              <div className="mt-5 border-t border-[#E8D8DF] pt-3 text-xs">
                <p className="font-bold text-[#33201E]">{item.author}</p>
                <p className="text-[#33201E]/65">{item.occasion}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
