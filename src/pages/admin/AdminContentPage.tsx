import { useState, type ChangeEvent } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { compressImageFile, saveMediaBlob } from '../../services/mediaDb';
import { generateId } from '../../utils/format';
import type { HomeSectionKey } from '../../types/domain';
import { MediaImage } from '../../components/common/MediaImage';

type ContentTab =
  | 'home'
  | 'experience'
  | 'catalog'
  | 'bakeWall'
  | 'visit'
  | 'reviews'
  | 'global';

const SECTION_LABELS: Record<HomeSectionKey, string> = {
  intro: 'Bakery Introduction',
  featured: 'Featured Cake Collection',
  bestsellers: 'Bestselling Cakes',
  occasions: 'Occasion Discovery',
  customIntro: 'Bake Your Cake Showcase',
  liveShowcase: 'Live Bakery Counter',
  storytelling: 'Celebration Storytelling Quote',
  promotions: 'Seasonal Promotions',
  testimonials: 'Sample Testimonials',
  addaholicIntro: 'Addaholic Café Introduction',
};

export function AdminContentPage() {
  const content = useBakeryStore((s) => s.content);
  const testimonials = useBakeryStore((s) => s.testimonials);
  const updateContent = useBakeryStore((s) => s.updateContent);
  const addTestimonial = useBakeryStore((s) => s.addTestimonial);
  const updateTestimonial = useBakeryStore((s) => s.updateTestimonial);
  const deleteTestimonial = useBakeryStore((s) => s.deleteTestimonial);
  const addMediaAsset = useBakeryStore((s) => s.addMediaAsset);
  const showToast = useBakeryStore((s) => s.showToast);

  const [tab, setTab] = useState<ContentTab>('home');
  const [homeDraft, setHomeDraft] = useState(content.home);
  const [expDraft, setExpDraft] = useState(content.experience);
  const [catDraft, setCatDraft] = useState(content.catalog);
  const [bwDraft, setBwDraft] = useState(content.bakeWall);
  const [visitDraft, setVisitDraft] = useState(content.visit);
  const [revDraft, setRevDraft] = useState(content.reviews);
  const [globalDraft, setGlobalDraft] = useState(content.global);

  const [newTestAuthor, setNewTestAuthor] = useState('');
  const [newTestOccasion, setNewTestOccasion] = useState('Birthday');
  const [newTestQuote, setNewTestQuote] = useState('');

  const uploadImageFor = async (
    e: ChangeEvent<HTMLInputElement>,
    cb: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const id = generateId('cmsimg');
      const url = await saveMediaBlob(id, compressed.blob);
      addMediaAsset({
        id,
        name: file.name,
        mimeType: compressed.mimeType,
        sizeBytes: compressed.sizeBytes,
        createdAt: new Date().toISOString(),
        source: 'uploaded',
        url,
      });
      cb(url);
      showToast('Uploaded image.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const moveHomeSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= homeDraft.sectionOrder.length) return;
    const next = [...homeDraft.sectionOrder];
    [next[idx], next[target]] = [next[target], next[idx]];
    setHomeDraft({ ...homeDraft, sectionOrder: next });
  };

  const saveTab = () => {
    if (tab === 'home') updateContent('home', homeDraft);
    if (tab === 'experience') updateContent('experience', expDraft);
    if (tab === 'catalog') updateContent('catalog', catDraft);
    if (tab === 'bakeWall') updateContent('bakeWall', bwDraft);
    if (tab === 'visit') updateContent('visit', visitDraft);
    if (tab === 'reviews') updateContent('reviews', revDraft);
    if (tab === 'global') updateContent('global', globalDraft);
    showToast(`Published ${tab} content changes to the live website!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D8DF] bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['home', 'Home'],
              ['experience', 'Experience'],
              ['catalog', 'Catalog'],
              ['bakeWall', 'Bake Wall'],
              ['visit', 'Visit'],
              ['reviews', 'Reviews & Testimonials'],
              ['global', 'Global & Footer'],
            ] as [ContentTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                tab === id
                  ? 'bg-[#CC117B] text-white'
                  : 'border border-[#E8D8DF] bg-[#FFF7F9] text-[#33201E]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={saveTab}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#CC117B] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#8C1556]"
        >
          <Save className="h-4 w-4" />
          Save &amp; Publish
        </button>
      </div>

      {/* HOME TAB */}
      {tab === 'home' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#E8D8DF] bg-white p-5 lg:col-span-7">
            <h2 className="text-base font-extrabold text-[#33201E]">Hero &amp; Editorial Copy</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#8C1556]">Hero Headline</label>
                <input
                  type="text"
                  value={homeDraft.heroHeadline}
                  onChange={(e) => setHomeDraft({ ...homeDraft, heroHeadline: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#8C1556]">Hero Subheadline</label>
                <textarea
                  rows={2}
                  value={homeDraft.heroSubheadline}
                  onChange={(e) => setHomeDraft({ ...homeDraft, heroSubheadline: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#8C1556]">Primary CTA Label</label>
                <input
                  type="text"
                  value={homeDraft.heroPrimaryCta}
                  onChange={(e) => setHomeDraft({ ...homeDraft, heroPrimaryCta: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#8C1556]">Secondary CTA Label</label>
                <input
                  type="text"
                  value={homeDraft.heroSecondaryCta}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, heroSecondaryCta: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <MediaImage
                src={homeDraft.heroImage}
                alt="Hero preview"
                className="h-16 w-16 rounded-xl object-cover"
              />
              <label className="cursor-pointer rounded-lg border border-[#E8D8DF] px-3 py-2 text-xs font-semibold">
                Replace Hero Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    uploadImageFor(e, (url) => setHomeDraft({ ...homeDraft, heroImage: url }))
                  }
                  className="sr-only"
                />
              </label>
            </div>

            <div className="border-t border-[#E8D8DF] pt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#8C1556]">Intro Heading</label>
                <input
                  type="text"
                  value={homeDraft.introHeading}
                  onChange={(e) => setHomeDraft({ ...homeDraft, introHeading: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#8C1556]">Intro Body</label>
                <textarea
                  rows={2}
                  value={homeDraft.introBody}
                  onChange={(e) => setHomeDraft({ ...homeDraft, introBody: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#8C1556]">
                  Storytelling Quote
                </label>
                <input
                  type="text"
                  value={homeDraft.storytellingQuote}
                  onChange={(e) =>
                    setHomeDraft({ ...homeDraft, storytellingQuote: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Section Visibility & Order */}
          <div className="rounded-2xl border border-[#E8D8DF] bg-white p-5 lg:col-span-5">
            <h2 className="text-base font-extrabold text-[#33201E]">
              Homepage Section Visibility &amp; Order
            </h2>
            <div className="mt-4 space-y-2">
              {homeDraft.sectionOrder.map((key, idx) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-[#E8D8DF] bg-[#FFF7F9]/60 px-3 py-2"
                >
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={homeDraft.sectionVisibility[key]}
                      onChange={(e) =>
                        setHomeDraft({
                          ...homeDraft,
                          sectionVisibility: {
                            ...homeDraft.sectionVisibility,
                            [key]: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#CC117B]"
                    />
                    {SECTION_LABELS[key]}
                  </label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveHomeSection(idx, -1)}
                      disabled={idx === 0}
                      className="rounded border border-[#E8D8DF] bg-white p-1 disabled:opacity-35"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveHomeSection(idx, 1)}
                      disabled={idx === homeDraft.sectionOrder.length - 1}
                      className="rounded border border-[#E8D8DF] bg-white p-1 disabled:opacity-35"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EXPERIENCE TAB */}
      {tab === 'experience' && (
        <div className="space-y-4 rounded-2xl border border-[#E8D8DF] bg-white p-5">
          <h2 className="text-base font-extrabold">Experience Page Editorial Content</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#8C1556]">Page Title</label>
              <input
                type="text"
                value={expDraft.heroTitle}
                onChange={(e) => setExpDraft({ ...expDraft, heroTitle: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#8C1556]">Founder Name</label>
              <input
                type="text"
                value={expDraft.founderName}
                onChange={(e) => setExpDraft({ ...expDraft, founderName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#8C1556]">Brand Story</label>
              <textarea
                rows={3}
                value={expDraft.brandJourneyBody}
                onChange={(e) => setExpDraft({ ...expDraft, brandJourneyBody: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#8C1556]">
                Addaholic Café Narrative
              </label>
              <textarea
                rows={3}
                value={expDraft.addaholicBody}
                onChange={(e) => setExpDraft({ ...expDraft, addaholicBody: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* CATALOG TAB */}
      {tab === 'catalog' && (
        <div className="space-y-4 rounded-2xl border border-[#E8D8DF] bg-white p-5">
          <h2 className="text-base font-extrabold">Catalog Page Copy</h2>
          <input
            type="text"
            value={catDraft.pageTitle}
            onChange={(e) => setCatDraft({ ...catDraft, pageTitle: e.target.value })}
            className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={catDraft.pageSubtitle}
            onChange={(e) => setCatDraft({ ...catDraft, pageSubtitle: e.target.value })}
            className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={catDraft.branchATitle}
              onChange={(e) => setCatDraft({ ...catDraft, branchATitle: e.target.value })}
              className="rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={catDraft.branchBTitle}
              onChange={(e) => setCatDraft({ ...catDraft, branchBTitle: e.target.value })}
              className="rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      {/* BAKE WALL TAB */}
      {tab === 'bakeWall' && (
        <div className="space-y-4 rounded-2xl border border-[#E8D8DF] bg-white p-5">
          <h2 className="text-base font-extrabold">Bake Wall Settings</h2>
          <input
            type="text"
            value={bwDraft.pageTitle}
            onChange={(e) => setBwDraft({ ...bwDraft, pageTitle: e.target.value })}
            className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={bwDraft.pageSubtitle}
            onChange={(e) => setBwDraft({ ...bwDraft, pageSubtitle: e.target.value })}
            className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
          <label className="inline-flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={bwDraft.allowSubmissions}
              onChange={(e) =>
                setBwDraft({ ...bwDraft, allowSubmissions: e.target.checked })
              }
              className="accent-[#CC117B]"
            />
            Allow Public Customer Photo Submissions
          </label>
        </div>
      )}

      {/* VISIT TAB */}
      {tab === 'visit' && (
        <div className="space-y-4 rounded-2xl border border-[#E8D8DF] bg-white p-5">
          <h2 className="text-base font-extrabold">Visit Page Copy &amp; Pickup/Delivery Notes</h2>
          <input
            type="text"
            value={visitDraft.pageTitle}
            onChange={(e) => setVisitDraft({ ...visitDraft, pageTitle: e.target.value })}
            className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={visitDraft.pickupDetails}
            onChange={(e) => setVisitDraft({ ...visitDraft, pickupDetails: e.target.value })}
            className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            value={visitDraft.deliveryDetails}
            onChange={(e) => setVisitDraft({ ...visitDraft, deliveryDetails: e.target.value })}
            className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
        </div>
      )}

      {/* REVIEWS & TESTIMONIALS TAB */}
      {tab === 'reviews' && (
        <div className="space-y-6 rounded-2xl border border-[#E8D8DF] bg-white p-5">
          <div className="space-y-3">
            <h2 className="text-base font-extrabold">
              Reviews Panel &amp; Website Testimonials (Demo)
            </h2>
            <p className="text-xs text-[#33201E]/70">
              Note: Genuine Google reviews and ratings cannot be edited here. You may manage
              website display preferences and clearly labelled demonstration testimonials.
            </p>
            <input
              type="text"
              value={revDraft.sectionTitle}
              onChange={(e) => setRevDraft({ ...revDraft, sectionTitle: e.target.value })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <label className="inline-flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={revDraft.showHomeTestimonials}
                onChange={(e) =>
                  setRevDraft({ ...revDraft, showHomeTestimonials: e.target.checked })
                }
                className="accent-[#CC117B]"
              />
              Show Sample Testimonials on Homepage
            </label>
          </div>

          <div className="border-t border-[#E8D8DF] pt-4">
            <h3 className="text-sm font-bold text-[#8C1556]">Website Sample Testimonials</h3>
            <div className="mt-3 space-y-2">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E8D8DF] bg-[#FFF7F9]/50 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold">
                      {t.author} · {t.occasion}
                    </p>
                    <p className="text-[#33201E]/75">“{t.quote}”</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateTestimonial(t.id, { visible: !t.visible })}
                      className="rounded-full border px-2.5 py-1 font-bold"
                    >
                      {t.visible ? 'Visible' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTestimonial(t.id)}
                      className="text-[#C53030]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-4">
              <input
                type="text"
                placeholder="Author (Demo)"
                value={newTestAuthor}
                onChange={(e) => setNewTestAuthor(e.target.value)}
                className="rounded-lg border border-[#E8D8DF] px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Occasion"
                value={newTestOccasion}
                onChange={(e) => setNewTestOccasion(e.target.value)}
                className="rounded-lg border border-[#E8D8DF] px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Testimonial quote..."
                value={newTestQuote}
                onChange={(e) => setNewTestQuote(e.target.value)}
                className="rounded-lg border border-[#E8D8DF] px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newTestAuthor.trim() || !newTestQuote.trim()) return;
                  addTestimonial({
                    author: newTestAuthor.trim(),
                    occasion: newTestOccasion.trim(),
                    quote: newTestQuote.trim(),
                    rating: 5,
                    sourceLabel: 'Demo Sample Testimonial',
                    visible: true,
                  });
                  setNewTestAuthor('');
                  setNewTestQuote('');
                  showToast('Added website sample testimonial.');
                }}
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#CC117B] px-3 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GLOBAL TAB */}
      {tab === 'global' && (
        <div className="space-y-4 rounded-2xl border border-[#E8D8DF] bg-white p-5">
          <h2 className="text-base font-extrabold">Global Banner &amp; Footer Copy</h2>
          <label className="inline-flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              checked={globalDraft.showAnnouncement}
              onChange={(e) =>
                setGlobalDraft({ ...globalDraft, showAnnouncement: e.target.checked })
              }
              className="accent-[#CC117B]"
            />
            Display Top Announcement Strip
          </label>
          <input
            type="text"
            value={globalDraft.announcementBanner}
            onChange={(e) =>
              setGlobalDraft({ ...globalDraft, announcementBanner: e.target.value })
            }
            className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={globalDraft.footerTagline}
            onChange={(e) =>
              setGlobalDraft({ ...globalDraft, footerTagline: e.target.value })
            }
            className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
          />
        </div>
      )}
    </div>
  );
}
