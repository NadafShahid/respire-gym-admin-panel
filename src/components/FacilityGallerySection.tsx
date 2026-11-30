import { useEffect, useState } from 'react';
import { Check, Maximize2, X } from 'lucide-react';
import {
  FACILITY_AMENITIES,
  FACILITY_FEATURE_IMAGE_URL,
  GALLERY_CATEGORIES,
  GALLERY_PHOTOS,
  type GalleryCategory,
  type GalleryPhoto,
} from '../data/studioData';
import SafeImage from './SafeImage';

export default function FacilityGallerySection() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);

  const visiblePhotos =
    activeCategory === 'All'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((photo) => photo.category === activeCategory);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPhoto]);

  return (
    <section
      id="facility"
      aria-labelledby="facility-heading"
      className="scroll-mt-20 border-t border-[#E2ECE5] bg-white py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        {/* Part 1: The Facility Split Showcase */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] overflow-hidden rounded-2xl border border-[#DCE8DF] bg-[#F5FAF6]">
              <SafeImage
                src={FACILITY_FEATURE_IMAGE_URL}
                alt="Respire Fitness panoramic sunlit cardio zone overlooking Sangli"
                fallbackTitle="Respire Fitness Cardio Zone"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#DCE8DF] bg-[#F7FBF8] p-7 sm:p-10 lg:col-span-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#16A34A]" aria-hidden="true" />
                <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#15803D]">
                  The Facility · Open 5:30 AM – 10:00 PM
                </p>
              </div>
              <h2
                id="facility-heading"
                className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] text-[#071A10] text-balance sm:text-5xl"
              >
                Space to{' '}
                <span className="font-serif font-medium italic text-[#16A34A]">push limits.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#466151]">
                A spacious, glass-fronted floor with dedicated bays for strength, panoramic cardio,
                and functional conditioning — plus steam rooms, showers, lockers, and an open-air
                terrace to recover.
              </p>

              <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-3.5 border-t border-[#DCE9E0] pt-6 sm:grid-cols-2">
                {FACILITY_AMENITIES.map((amenity) => (
                  <li
                    key={amenity}
                    className="flex items-center gap-2.5 text-sm font-medium text-[#183325]"
                  >
                    <Check className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                    <span>{amenity}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#DCE9E0] pt-5 font-mono text-xs text-[#355040]">
              <span>Trusted Since 2012</span>
              <span aria-hidden="true" className="text-[#16A34A]">
                ·
              </span>
              <span>Vishrambag &amp; Vijaynagar, Sangli</span>
            </div>
          </div>
        </div>

        {/* Part 2: Step Inside — Interactive Filterable Photo Gallery */}
        <div id="gallery" className="scroll-mt-24 mt-24 border-t border-[#E2ECE5] pt-20">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#16A34A]" aria-hidden="true" />
                <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#15803D]">
                  Inside Respire
                </p>
              </div>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] text-[#071A10] sm:text-5xl">
                Step{' '}
                <span className="font-serif font-medium italic text-[#16A34A]">inside.</span>
              </h2>
            </div>

            {/* Interactive Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter gallery photos"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#D4E4D9] bg-[#F5FAF6] p-1"
            >
              {GALLERY_CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-[#16A34A] text-white'
                        : 'text-[#355040] hover:text-[#071A10]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            data-testid="gallery-grid"
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visiblePhotos.map((photo) => (
              <article
                key={photo.id}
                className="group overflow-hidden rounded-2xl border border-[#DCE8DF] bg-white transition-all hover:border-[#16A34A]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  aria-label={`Open photo: ${photo.title}`}
                  className="block w-full text-left focus-visible:outline-none"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5FAF6]">
                    <SafeImage
                      src={photo.imageUrl}
                      alt={photo.imageAlt}
                      fallbackTitle={photo.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#071A10] opacity-0 shadow-sm transition-opacity group-hover:opacity-100"
                    >
                      <Maximize2 className="h-4 w-4 text-[#16A34A]" />
                    </span>
                  </div>
                  <div className="border-t border-[#E6EFE9] px-5 py-4">
                    <p className="font-mono text-[11px] font-medium text-[#15803D]">
                      {photo.category}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#071A10]">
                      {photo.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#4A6555]">{photo.caption}</p>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Clean Accessible Lightbox Modal */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.title}
          data-testid="gallery-lightbox"
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071A10]/80 p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-[#DCE8DF] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E6EFE9] px-6 py-4">
              <div>
                <p className="font-mono text-[11px] font-semibold text-[#15803D]">
                  {lightboxPhoto.category}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#071A10]">
                  {lightboxPhoto.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo viewer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D4E4D9] text-[#071A10] transition-colors hover:border-[#16A34A] hover:text-[#16A34A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="aspect-[16/10] w-full bg-[#F5FAF6]">
              <SafeImage
                src={lightboxPhoto.imageUrl}
                alt={lightboxPhoto.imageAlt}
                fallbackTitle={lightboxPhoto.title}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="border-t border-[#E6EFE9] px-6 py-4 text-sm text-[#466151]">
              {lightboxPhoto.caption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
