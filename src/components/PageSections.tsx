import type { PortableTextBlock } from "@portabletext/react";
import RichText, { youtubeId } from "@/components/RichText";
import EventCard from "@/components/EventCard";
import PhotoSlideshow from "@/components/PhotoSlideshow";
import ProgramDirector from "@/components/ProgramDirector";
import { sampleShowcasePhotos } from "@/data/sample-content";
import { imageUrl, type Section } from "@/lib/content";
import { getUpcomingEvents } from "@/lib/events";
import type { Button } from "@/sanity.types";

type Background = "white" | "light" | "brand" | "dark";
type Style = { background?: Background; spacing?: "compact" | "normal" | "spacious" };
type Img = { alt?: string } | undefined;

const BG: Record<Background, string> = {
  white: "bg-white",
  light: "bg-sigma-light",
  brand: "bg-sigma text-white on-dark",
  dark: "bg-sigma-dark text-white on-dark",
};
const PAD = { compact: "py-8", normal: "py-16", spacious: "py-24" };
// Full class names so Tailwind picks them up.
const COLS = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

const isDark = (bg?: Background) => bg === "brand" || bg === "dark";

function Wrap({ s, children, className = "", width = "max-w-6xl" }: { s: Style; children: React.ReactNode; className?: string; width?: string }) {
  return (
    <section className={`${BG[s.background ?? "white"]} ${PAD[s.spacing ?? "normal"]}`}>
      <div className={`mx-auto px-4 ${width} ${className}`}>{children}</div>
    </section>
  );
}

function Heading({ text, center }: { text?: string; center?: boolean }) {
  return text ? <h2 className={`mb-6 font-display text-3xl text-sigma-dark md:text-4xl ${center ? "text-center" : ""}`}>{text}</h2> : null;
}

function Buttons({ buttons, dark, center }: { buttons?: Button[]; dark: boolean; center?: boolean }) {
  if (!buttons?.length) return null;
  return (
    <div className={`mt-8 flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
      {buttons.map((b, i) => {
        const solid = (b.style ?? "solid") === "solid";
        const cls = solid
          ? dark ? "bg-white text-sigma-dark hover:bg-sigma-light" : "bg-sigma text-white hover:bg-sigma-dark"
          : dark ? "border border-white/70 hover:bg-white/10" : "border border-sigma text-sigma hover:bg-sigma-light";
        return (
          <a key={i} href={b.link ?? "/"} className={`rounded-full px-5 py-2.5 font-semibold transition ${cls}`}>
            {b.label}
          </a>
        );
      })}
    </div>
  );
}

function Picture({ image, width, className }: { image: unknown; width: number; className?: string }) {
  const src = imageUrl(image, width);
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={(image as Img)?.alt ?? ""} loading="lazy" className={className} /> : null;
}

async function SectionView({ s, homepage }: { s: Section; homepage: boolean }) {
  const dark = isDark(s.background);

  switch (s._type) {
    case "hero": {
      const bg = imageUrl(s.image, 2000);
      const center = s.align === "center";
      if (homepage) {
        return (
          <section className={`chapter-hero ${BG[s.background ?? "brand"]}`}>
            <div className={`chapter-hero-copy ${center ? "text-center" : ""} ${s.size === "compact" ? "compact" : ""}`}>
              <p className="chapter-locality">Woodstock, Georgia</p>
              <h1>{s.heading}</h1>
              {s.subheading && <p className="chapter-intro">{s.subheading}</p>}
              <Buttons buttons={s.buttons} dark={isDark(s.background ?? "brand")} center={center} />
            </div>
            <figure className="chapter-hero-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={bg || "/images/scholarship-presentation.webp"}
                srcSet={bg ? undefined : "/images/scholarship-presentation-small.webp 720w, /images/scholarship-presentation.webp 1400w"}
                sizes="(max-width: 780px) 100vw, 54vw" width={1400} height={933} fetchPriority="high"
                alt={bg ? s.image?.alt ?? "" : "Donovan J. Sutton holds his $500 scholarship check with two brothers of Sigma Delta Sigma."} />
              {!bg && <figcaption><span>Education</span> 2025 Bishop Stephen Hall Sr. Scholarship presentation</figcaption>}
            </figure>
          </section>
        );
      }
      const size = s.size === "compact" ? "py-14 md:py-20" : "py-24 md:py-36";
      return (
        <section
          className={`relative ${bg ? "bg-cover bg-center text-white on-dark" : BG[s.background ?? "brand"]}`}
          style={bg ? { backgroundImage: `url(${bg})` } : undefined}
        >
          {bg && <div className="absolute inset-0 bg-black/55" aria-hidden />}
          <div className={`relative mx-auto max-w-6xl px-4 ${size} ${center ? "text-center" : ""}`}>
            <h1 className={`font-display text-4xl leading-tight text-sigma-dark md:text-6xl ${center ? "mx-auto" : ""} max-w-3xl`}>{s.heading}</h1>
            {s.subheading && <p className="mt-4 text-lg opacity-90">{s.subheading}</p>}
            <Buttons buttons={s.buttons} dark={Boolean(bg) || dark} center={center} />
          </div>
        </section>
      );
    }

    case "textSection": {
      const center = s.align === "center";
      return (
        <Wrap s={s} width={s.width === "wide" ? "max-w-6xl" : "max-w-3xl"} className={center ? "text-center" : ""}>
          <Heading text={s.heading} center={center} />
          <RichText value={(s.body ?? []) as PortableTextBlock[]} />
        </Wrap>
      );
    }

    case "imageText": {
      const archivePhoto = homepage && s._key === "k7" && !s.image?.asset;
      if (homepage && (archivePhoto || s.image?.asset)) {
        return (
          <section className={`${BG[s.background ?? "white"]} ${PAD[s.spacing ?? "normal"]}`}>
            <div className="chapter-container story-layout">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(s.image, 1000) || "/images/packing-meals.webp"} width={820} height={615} loading="lazy"
                className={s.imageSide === "right" ? "md:order-2" : ""}
                alt={archivePhoto ? "A volunteer prepares a table full of bagged meals." : s.image?.alt ?? ""} />
              <div>
                {archivePhoto && <p className="story-label">Feeding OUR Homeless</p>}
                <h2>{s.heading}</h2>
                <RichText value={(s.body ?? []) as PortableTextBlock[]} />
                <Buttons buttons={s.buttons} dark={dark} />
              </div>
            </div>
          </section>
        );
      }
      return (
        <Wrap s={s} className="grid items-center gap-10 md:grid-cols-2">
          <div className={s.imageSide === "right" ? "md:order-2" : ""}>
            <Picture image={s.image} width={1000} className="w-full rounded-xl object-cover" />
          </div>
          <div>
            <Heading text={s.heading} />
            <RichText value={(s.body ?? []) as PortableTextBlock[]} />
            <Buttons buttons={s.buttons} dark={dark} />
          </div>
        </Wrap>
      );
    }

    case "cardGrid":
      return (
        <Wrap s={s}>
          <Heading text={s.heading} />
          {s.intro && <p className="-mt-2 mb-8 max-w-2xl opacity-80">{s.intro}</p>}
          <div className={`grid gap-6 ${COLS[s.columns ?? 3]} ${homepage ? "home-card-grid" : ""}`}>
            {s.cards?.map((c, i) => {
              const inner = (
                <>
                  <Picture image={c.image} width={800} className="aspect-video w-full object-cover" />
                  <div className="p-6">
                    <h3 className="font-display text-xl text-sigma-dark">{c.title}</h3>
                    {c.text && <p className="mt-2 text-sm text-muted">{c.text}</p>}
                    {homepage && <ProgramDirector programPath={c.link} compact />}
                    {c.link && <span className="mt-4 inline-block text-sm font-semibold text-sigma">Learn more →</span>}
                  </div>
                </>
              );
              const cls = "overflow-hidden rounded-xl bg-white text-ink shadow-sm transition hover:shadow-md";
              return c.link ? (
                <a key={i} href={c.link} className={cls}>{inner}</a>
              ) : (
                <div key={i} className={cls}>{inner}</div>
              );
            })}
          </div>
        </Wrap>
      );

    case "gallery":
      if (s.layout === "slideshow") {
        const slides = (s.images ?? []).flatMap((image) => {
          const src = image.asset && imageUrl(image, 1440);
          if (!src) return [];
          return [{
            id: image._key,
            src,
            smallSrc: imageUrl(image, 720) ?? src,
            alt: image.alt ?? "",
            caption: image.caption,
          }];
        });
        const isHomeShowcase = homepage && s._key === "chapter-showcase";
        const photos = isHomeShowcase && !process.env.NEXT_PUBLIC_SANITY_PROJECT_ID && !slides.length
          ? sampleShowcasePhotos
          : slides;
        if (!photos.length) return null;
        if (isHomeShowcase) {
          return (
            <Wrap s={s} className="grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
              <div>
                {s.heading && <h2 className="font-display text-4xl leading-tight tracking-tight text-sigma-dark lg:text-5xl">{s.heading}</h2>}
                {s.intro && <p className="mt-4 max-w-md text-base leading-relaxed opacity-90">{s.intro}</p>}
              </div>
              <PhotoSlideshow slides={photos} label={s.heading || "Photo gallery"} sizes="(min-width: 1152px) 644px, (min-width: 768px) 57vw, calc(100vw - 2rem)" />
            </Wrap>
          );
        }
        return (
          <Wrap s={s} width="max-w-5xl">
            <Heading text={s.heading} />
            {s.intro && <p className="-mt-2 mb-6 max-w-2xl opacity-90">{s.intro}</p>}
            <PhotoSlideshow slides={photos} label={s.heading || "Photo gallery"} />
          </Wrap>
        );
      }
      return (
        <Wrap s={s}>
          <Heading text={s.heading} />
          {s.intro && <p className="-mt-2 mb-6 max-w-2xl opacity-90">{s.intro}</p>}
          <div className={`grid grid-cols-2 gap-4 ${COLS[s.columns ?? 3]}`}>
            {s.images?.map((img, i) => (
              <figure key={i}>
                <Picture image={img} width={900} className="aspect-[4/3] w-full rounded-lg object-cover" />
                {img.caption && <figcaption className="mt-2 text-sm opacity-80">{img.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </Wrap>
      );

    case "video": {
      const id = youtubeId(s.url ?? "");
      return (
        <Wrap s={s} width="max-w-4xl">
          <Heading text={s.heading} />
          {id && (
            <div className="aspect-video">
              <iframe
                className="h-full w-full rounded-xl"
                src={`https://www.youtube-nocookie.com/embed/${id}`}
                title={s.heading ?? "YouTube video"}
                allowFullScreen
              />
            </div>
          )}
          {s.caption && <p className="mt-3 text-sm opacity-80">{s.caption}</p>}
        </Wrap>
      );
    }

    case "callToAction":
      return (
        <Wrap s={s} width="max-w-3xl" className="text-center">
          <h2 className="font-display text-3xl text-sigma-dark md:text-4xl">{s.heading}</h2>
          {s.text && <p className="mt-4 text-lg opacity-90">{s.text}</p>}
          <Buttons buttons={s.buttons} dark={dark} center />
        </Wrap>
      );

    case "quote":
      return (
        <Wrap s={s} width="max-w-3xl" className="text-center">
          <blockquote className="font-display text-2xl leading-snug text-sigma-dark md:text-3xl">“{s.quote}”</blockquote>
          {(s.name || s.photo) && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <Picture image={s.photo} width={120} className="h-12 w-12 rounded-full object-cover" />
              <div className="text-left">
                {s.name && <p className="font-semibold">{s.name}</p>}
                {s.role && <p className="text-sm opacity-75">{s.role}</p>}
              </div>
            </div>
          )}
        </Wrap>
      );

    case "eventList": {
      const events = (await getUpcomingEvents()).slice(0, s.limit ?? 3);
      return (
        <Wrap s={s}>
          <div className="flex items-end justify-between">
            <Heading text={s.heading} />
            <a href="/events/" className="mb-6 text-sm font-semibold">All events →</a>
          </div>
          {events.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {events.map((e) => <EventCard key={e.id} event={e} />)}
            </div>
          ) : (
            <p>No public dates are listed yet. <a href="/contact/" className="font-semibold underline underline-offset-4">Ask about the next event</a>.</p>
          )}
        </Wrap>
      );
    }
  }
}

export default function PageSections({ sections, homepage = false }: { sections?: Section[]; homepage?: boolean }) {
  return <>{sections?.map((s) => <SectionView key={s._key} s={s} homepage={homepage} />)}</>;
}
