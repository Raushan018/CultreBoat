import { useEffect, useRef, useState } from "react";
import "@fontsource/barlow-condensed/latin-400.css";
import { socialBrands, socialCategories, dummySocialProject as project, type SocialBrand, type SocialCategory } from "./socialData";
import s from "./social.module.css";

export default function Social() {
  const [category, setCategory] = useState<SocialCategory>("All");
  const [selected, setSelected] = useState<SocialBrand | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const listViewport = useRef<HTMLDivElement>(null);
  const pauseUntil = useRef(0);
  const focused = useRef(false);
  const stopped = useRef(false);
  useEffect(() => { stopped.current = !!selected; }, [selected]);
  const visible = socialBrands.filter(brand => category === "All" || brand.category === category);
  const copies = Math.ceil(5 / visible.length) + 2;
  useEffect(() => {
    const el = listViewport.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, previous = 0, position = 0, cycle = 0;
    const resize = new ResizeObserver(() => {
      const rowHeight = el.clientHeight / 5;
      el.style.setProperty("--row-height", `${rowHeight}px`);
      cycle = rowHeight * visible.length;
      position = cycle;
      el.scrollTop = position;
    });
    resize.observe(el);
    const wheel = () => { pauseUntil.current = performance.now() + 2000; };
    el.addEventListener("wheel", wheel, { passive: true });
    const animate = (time: number) => {
      const elapsed = previous ? Math.min(time - previous, 50) : 0;
      previous = time;
      if (cycle && !reduced.matches && !stopped.current && !focused.current && !document.hidden && time > pauseUntil.current) {
        position += elapsed * .035;
        position = cycle + ((position - cycle) % cycle + cycle) % cycle;
        el.scrollTop = position;
      } else position = el.scrollTop;
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); el.removeEventListener("wheel", wheel); };
  }, [category, visible.length]);
  useEffect(() => {
    if (!selected) return;
    const el = dialog.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    el?.showModal();
    return () => { el?.close(); document.body.style.overflow = previous; };
  }, [selected]);
  return <div className={s.page}>
    <h1 className={s.screenReaderTitle}>Social projects</h1>
    <section className={s.collection} aria-label="Social project collection">
      <div className={s.filterBar}>
        <div className={s.filters}>
          <label className={s.screenReaderTitle} htmlFor="social-category">Filter projects by category</label>
          <div className={s.selectWrap}>
            <select id="social-category" value={category} onChange={event => setCategory(event.target.value as SocialCategory)}>
              {socialCategories.map(item => <option key={item} value={item}>{item === "All" ? "All categories" : item}</option>)}
            </select>
            <svg className={s.selectChevron} viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
          </div>
        </div>
        <div className={s.listToolbar}><p className={s.count} role="status">{visible.length} {visible.length === 1 ? "project" : "projects"} </p></div>
      </div>
      <div ref={listViewport} className={s.listViewport} aria-label="Scrolling brand collection" onFocusCapture={() => { focused.current = true; }} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) focused.current = false; }} onPointerDown={() => { pauseUntil.current = performance.now() + 4000; }} onPointerMove={event => { if (event.pointerType === "touch") pauseUntil.current = performance.now() + 2000; }}>
      <ul className={s.brandList}>
        {Array.from({ length: copies }, (_, copy) => visible.map(brand => <li key={`${copy}-${brand.name}`} aria-hidden={copy !== 1 ? true : undefined}>
          <button className={s.brand} tabIndex={copy === 1 ? 0 : -1} onClick={() => setSelected(brand)} aria-label={`View ${brand.name} dummy project`}>
            <span className={s.brandCategory}>{brand.category}</span>
            <span className={s.brandName}>{brand.name}</span>
            <span className={s.viewLabel}>View story</span>
            <span className={s.hoverImages} aria-hidden="true">{[brand.image, ...["/images/studio.webp", "/images/design.webp", "/images/food.webp"].filter(src => src !== brand.image)].slice(0, 3).map((src, index) => <img key={index} src={src} alt="" loading="lazy" width="260" height="320" />)}</span>
          </button>
        </li>))}
      </ul>
      </div>
      {"note" in project && typeof project.note === "string" && <p className={s.disclaimer}>{project.note}</p>}
    </section>
    <dialog ref={dialog} className={s.dialog} aria-labelledby="social-project-title" onClose={() => setSelected(null)} onClick={event => { if (event.target === event.currentTarget) setSelected(null); }}>
      {selected && <article className={s.project}>
        <button autoFocus className={s.close} aria-label="Close project" onClick={() => setSelected(null)}>Close <span aria-hidden="true">×</span></button>
        <div className={s.projectHeading}><p className={s.eyebrow}>Dummy project · {selected.category}</p><h2 id="social-project-title">{selected.name}</h2><p>Social strategy / Content creation / Community</p></div>
        <div className={s.projectContent}>
          <figure><img src="/images/fashion.webp" alt="Illustrative fashion campaign in red and orange" width="1122" height="1402" /><figcaption>Illustrative campaign imagery · Dummy project</figcaption></figure>
          <div className={s.projectCopy}><p className={s.eyebrow}>Sample project information</p><h3>{project.heading}</h3><p>{project.overview}</p><h4>The brief</h4><p>{project.brief}</p><h4>Our approach</h4><p>{project.approach}</p><h4>What we deliver</h4><ul>{project.deliverables.map(item => <li key={item}>{item}</li>)}</ul></div>
        </div>
        {"note" in project && typeof project.note === "string" && <p className={s.projectNote}>{project.note}</p>}
      </article>}
    </dialog>
  </div>;
}
