import { useEffect, useRef, useState } from "react";
import s from "./pr.module.css";

type GalleryImage = { src: string; alt: string };
const photo = (group: string, name: string, alt: string): GalleryImage => ({ src: `/images/pr/${group}/${name}.webp`, alt });
const portfolio = ["1", "2", "16-1", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "17", "18", "19", "20"].map((name, i) => photo("portfolio", name, ["Embroidered yellow ensemble against an amber backdrop", "Red ruffled couture gown", "Floral crop top with an ochre skirt", "Black ensemble with a draped metallic shawl"][i] || `Fashion and celebrity styling portfolio, look ${i + 1}`));
const press = ["PR4_1", "PR3_1", "PR2_1", "PR1_1", "PR5_1", "PR6_1", "PR7_1", "PR8_1", "PR9_1", "PR11_1", "PR12_1"].map((name, i) => photo("press", name, `Fashion, lifestyle and travel press coverage, clipping ${i + 1}`));
const influencers = ["img1", "img2", "img3", "imgn11", "img4", "img5", "img6", "img7", "img8", "img9", "imgn10"].map((name, i) => photo("influencers", name, `Influencer fashion collaboration, look ${i + 1}`));
const stylists = Array.from({ length: 6 }, (_, i) => photo("stylists", `img${i + 1}`, `Stylist editorial portrait ${i + 1}`));

function Carousel({ id, label, images, pressGallery = false, direction = "left" }: { id: string; label: string; images: GalleryImage[]; pressGallery?: boolean; direction?: "left" | "right" }) {
  const track = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const paused = useRef(false);
  const position = useRef(0);
  const [stopped, setStopped] = useState(false);
  const stoppedRef = useRef(false);
  const [active, setActive] = useState(0);
  const goTo = (index: number) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (el && card) {
      position.current = (images.length + index) * card.getBoundingClientRect().width;
      el.scrollLeft = position.current;
    }
  };
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const el = track.current;
    if (!el) return;
    let frame = 0;
    let previous = 0;
    let visible = false;
    let cycleWidth = 0;
    const resize = new ResizeObserver(() => {
      cycleWidth = el.scrollWidth / 3;
      position.current = cycleWidth + activeRef.current * cycleWidth / images.length;
      el.scrollLeft = position.current;
    });
    resize.observe(el);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(el);
    const animate = (now: number) => {
      const elapsed = previous ? Math.min(now - previous, 64) : 0;
      previous = now;
      if (cycleWidth && visible && !reduced.matches && !paused.current && !stoppedRef.current && !document.hidden) {
        position.current += (direction === "left" ? 1 : -1) * elapsed * 0.035;
        // Identical complete copies make each wrap visually seamless.
        position.current = cycleWidth + ((position.current - cycleWidth) % cycleWidth + cycleWidth) % cycleWidth;
        el.scrollLeft = position.current;
      } else position.current = el.scrollLeft;
      frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => { window.cancelAnimationFrame(frame); resize.disconnect(); observer.disconnect(); };
  }, [images.length, direction]);
  return <div className={s.carousel} onFocusCapture={() => { paused.current = true; }} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) paused.current = false; }} onPointerDown={() => { paused.current = true; }} onPointerUp={() => { position.current = track.current?.scrollLeft || 0; paused.current = false; }} onPointerCancel={() => { paused.current = false; }}>
    <div ref={track} id={id} className={`${s.track} ${pressGallery ? s.pressTrack : ""}`} role="region" aria-roledescription="carousel" aria-label={label} tabIndex={0}
      onKeyDown={event => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); goTo((activeRef.current + (event.key === "ArrowRight" ? 1 : images.length - 1)) % images.length); } }}
      onScroll={() => { const el = track.current; const card = el?.firstElementChild as HTMLElement | null; if (el && card) { const next = Math.round(el.scrollLeft / card.getBoundingClientRect().width) % images.length; activeRef.current = next; setActive(next); } }}>
      {[...images, ...images, ...images].map((image, i) => <figure key={`${image.src}-${i}`} className={s.slide} aria-hidden={i < images.length || i >= images.length * 2 ? true : undefined}><img {...image} alt={i < images.length || i >= images.length * 2 ? "" : image.alt} loading="lazy" decoding="async" width="555" height="694" /></figure>)}
    </div>
    <div className={s.pagination} aria-label={`${label} controls`}>
      {images.map((image, i) => <button key={image.src} className={i === active ? s.activeDot : undefined} aria-label={`Show ${label.toLowerCase()} ${i + 1}`} aria-current={i === active ? "true" : undefined} aria-controls={id} onClick={() => goTo(i)}><span /></button>)}
      <button className={s.pauseButton} aria-label={`${stopped ? "Resume" : "Pause"} ${label.toLowerCase()} animation`} aria-pressed={stopped} onClick={() => { stoppedRef.current = !stoppedRef.current; setStopped(stoppedRef.current); }}>{stopped ? "▶" : "Ⅱ"}</button>
    </div>
  </div>;
}

export default function PR() {
  return <div className={s.page}>
    <section className={s.intro} aria-labelledby="pr-intro">
      <div className={s.introComposition}>
        <div className={s.introCopy}>
          <h1 id="pr-intro">PR</h1>
          <p className={s.introTagline}>made to be seen</p>
        </div>
        <svg className={s.collageOrbit} viewBox="0 0 600 600" fill="none" aria-hidden="true">
          <ellipse cx="300" cy="300" rx="238" ry="156" transform="rotate(-38 300 300)" />
        </svg>
        <figure className={s.spotlightPhoto}>
          <img src="/images/pr/portfolio/3.webp" alt="Black couture ensemble with a metallic draped shawl" width="555" height="694" />
        </figure>
        <div className={s.fashionCollage}>
          <div className={s.photoOutline} aria-hidden="true" />
          <figure className={s.heroPhoto}>
            <img src="/images/pr/portfolio/2.webp" alt="Red sculptural ruffles and statement jewellery in a fashion editorial portrait" width="555" height="694" fetchPriority="high" />
          </figure>
          <figure className={s.detailPhoto}><img src="/images/pr/portfolio/1.webp" alt="Intricate embroidery and vibrant colour in a yellow couture ensemble" width="555" height="694" /></figure>
        </div>
      </div>
    </section>
    <section aria-labelledby="pr-portfolio">
      <div className={s.portfolioHeading}><h2 id="pr-portfolio">Portfolio</h2></div>
      <div className={s.portfolio}>{portfolio.map((image, i) => <figure key={image.src}><img {...image} loading={i < 4 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "auto"} decoding="async" width="555" height="694" /></figure>)}</div>
    </section>
    <section aria-labelledby="pr-consultancy">
      <div className={s.consultancyHeading}><h2 id="pr-consultancy">Creative Consultancy</h2><p>Impactful PR Approach</p></div>
      <Carousel id="press-gallery" label="Press coverage" images={press} pressGallery />
    </section>
    <section id="influencers" aria-labelledby="pr-influencers">
      <div className={s.sectionHeading}><h2 id="pr-influencers">Influencers</h2></div>
      <Carousel id="influencer-gallery" label="Influencers" images={influencers} direction="right" />
    </section>
    <section aria-labelledby="pr-stylists">
      <div className={s.sectionHeading}><h2 id="pr-stylists">Stylists</h2></div>
      <Carousel id="stylist-gallery" label="Stylists" images={stylists} />
    </section>
  </div>;
}
