import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Plus, Minus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { projects, services, site, processSteps, type Project } from "./data";
import { assets } from "./images";
import s from "./site.module.css";
export function Photo({
  id,
  priority = false,
  decorative = false,
}: {
  id: string;
  priority?: boolean;
  decorative?: boolean;
}) {
  const asset = assets[id];
  const [failed, setFailed] = useState("");
  if (!asset || failed === id)
    return (
      <span
        className={s.fallback}
        role="img"
        aria-label={asset?.alt || "Editorial image"}
      >
        CultreBoat
      </span>
    );
  const fullWidth = id === "fashion" ? 1122 : 1536;
  return (
    <img
      src={asset.src}
      srcSet={
        asset.src.replace(".webp", "-640.webp") +
        " 640w, " +
        asset.src +
        " " +
        fullWidth +
        "w"
      }
      sizes="(max-width:760px) 90vw, 55vw"
      width={fullWidth}
      height={id === "fashion" ? 1402 : 1024}
      alt={decorative ? "" : asset.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onError={() => setFailed(id)}
    />
  );
}
export function Wordmark() {
  return (
    <Link to="/" aria-label={site.name + " home"} className={s.logo}>
      <svg viewBox="0 0 56 44" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="7">
          <path d="M3 22 16 9l12 6L42 3l11 4M3 37l13-13 12 6 14-12 11 4" />
        </g>
      </svg>
      <span>
        {site.name.split(" ").map((word, i) => (
          <b key={i}>{word}</b>
        ))}
      </span>
    </Link>
  );
}
const routes = ["Work", "Services", "About", "Contact"];
const headerLinks = [
  ["Home", "/"],
  ["Design", "/design"], ["PR", "/pr"], ["Social", "/social"],
  ["About", "/about"], ["Contact", "/contact"],
];
export function SiteHeader({ home = false }: { home?: boolean }) {
  const { pathname, hash } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const mobile = window.matchMedia("(max-width: 760px)");
    function close() { setMenuOpen(false); }
    function dismissOutside(event: Event) {
      if (event.target instanceof Node && !panel.current?.contains(event.target)) close();
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    }
    mobile.addEventListener("change", close);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      mobile.removeEventListener("change", close);
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [menuOpen]);

  return (
    <header className={home ? `${s.navBackdrop} ${s.homeNavBackdrop}` : s.navBackdrop}>
      <nav ref={panel} className={s.navigationPanel} aria-label="Primary">
        <Link to="/" className={s.navigationBrand} aria-label="CultreBoat home" onClick={() => setMenuOpen(false)}>
          <img src="/video/LogoTyping-poster.png" alt="" width="980" height="340" />
        </Link>
        <button ref={toggle} className={s.navigationToggle} type="button"
          aria-label="Navigation menu" aria-expanded={menuOpen} aria-controls="primary-links"
          onClick={() => setMenuOpen(open => !open)}>
          <Menu aria-hidden="true" />
        </button>
        <div id="primary-links" className={s.navigationLinks}>
        {headerLinks.map(([label, url]) => (
          <Link key={url} to={url} aria-current={pathname + hash === url ? "location" : undefined}
            onClick={() => setMenuOpen(false)}
            onPointerMove={event => {
              const link = event.currentTarget;
              const bounds = link.getBoundingClientRect();
              link.style.setProperty("--mx", (event.clientX - bounds.left) + "px");
              link.style.setProperty("--my", (event.clientY - bounds.top) + "px");
            }}>
            <span>{label}</span>
          </Link>
        ))}
        </div>
      </nav>
    </header>
  );
}
export function PageTransition({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0.85, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
    >
      {children}
    </motion.div>
  );
}
export function ProjectCard({ project: p }: { project: Project }) {
  return (
    <Link to={"/work/" + p.slug} className={s.card}>
      <div className={s.cardImage}>
        <Photo id={p.image} />
      </div>
      <div className={s.cardMeta}>
        <span>{p.industry}</span>
        <span>Concept project</span>
      </div>
      <h3>{p.name}</h3>
      <p>{p.services.join(" / ")}</p>
    </Link>
  );
}
export function ProjectGrid({ items = projects }: { items?: Project[] }) {
  return items.length ? (
    <div className={s.grid}>
      {items.map((p) => (
        <ProjectCard key={p.slug} project={p} />
      ))}
    </div>
  ) : (
    <p>No projects match this filter. Choose All to see the collection.</p>
  );
}
export function ServiceAccordion() {
  const [current, set] = useState("strategy");
  return (
    <div>
      {services.map((v) => (
        <div className={s.row} key={v.id}>
          <h3>
            <button
              aria-expanded={current === v.id}
              aria-controls={"panel-" + v.id}
              onClick={() => set(current === v.id ? "" : v.id)}
            >
              {v.short}
              {current === v.id ? <Minus /> : <Plus />}
            </button>
          </h3>
          <div id={"panel-" + v.id} hidden={current !== v.id}>
            <p>{v.value}</p>
            <p>{v.items.join(" · ")}</p>
            <Link className={s.textLink} to={"/services#" + v.id}>
              Explore {v.short}
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
export function ProcessSection() {
  return (
    <section className={s.section}>
      <h2>
        How we work
      </h2>
      <ol className={s.process}>
        {processSteps.map(([title, body], index) => (
          <li key={title}>
            <span className={s.processNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
export function Closing() {
  return (
    <section className={s.closing}>
      <h2>Have something in mind?</h2>
      <Link className={s.darkBtn} to="/contact">
        Start a project
      </Link>
    </section>
  );
}
export function SiteFooter() {
  return (
    <footer className={s.footer}>
      <Wordmark />
      <nav aria-label="Footer">
        {routes.map((r) => (
          <Link key={r} to={"/" + r.toLowerCase()}>
            {r}
          </Link>
        ))}
      </nav>
      {site.email && <a href={"mailto:" + site.email}>{site.email}</a>}
      {site.socials.map((item) => (
        <a key={item.url} href={item.url}>
          {item.label}
        </a>
      ))}
      <small>
        © {new Date().getFullYear()} {site.name}
      </small>
    </footer>
  );
}
