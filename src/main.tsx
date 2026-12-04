import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-300.css";
import "@fontsource/dm-sans/latin-300-italic.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import { SiteHeader, SiteFooter, PageTransition } from "./components";
import { projects, site } from "./data";
import Home from "./Home";
import s from "./site.module.css";
import "./global.css";
import { Welcome } from "./Welcome";
const Work = lazy(() => import("./Pages").then((m) => ({ default: m.Work }))),
  About = lazy(() => import("./Pages").then((m) => ({ default: m.About }))),
  Services = lazy(() =>
    import("./Pages").then((m) => ({ default: m.Services })),
  ),
  Case = lazy(() => import("./Pages").then((m) => ({ default: m.CaseStudy }))),
  Missing = lazy(() =>
    import("./Pages").then((m) => ({ default: m.NotFound })),
  ),
  Contact = lazy(() => import("./Contact")),
  PR = lazy(() => import("./PR")),
  Social = lazy(() => import("./Social")),
  Design = lazy(() => import("./Design"));
function App() {
  const { pathname, hash } = useLocation();
  const isPR = pathname.toLowerCase() === "/pr";
  const isSocial = pathname.toLowerCase() === "/social";
  const isDesign = pathname.toLowerCase() === "/design";
  const previous = useRef(pathname);
  useEffect(() => {
    const p = projects.find((x) => pathname === "/work/" + x.slug);
    const info: Record<string, [string, string]> = {
      "/": [
        "Independent creative studio",
        "Brand strategy, creative direction, PR and social for brands with a point of view.",
      ],
      "/work": [
        "Work",
        "Explore four independent concept projects in fashion, objects, hospitality and lifestyle.",
      ],
      "/pr": ["PR Portfolio", "Fashion, press coverage, influencer collaborations and stylist portfolios from CultreBoat."],
      "/PR": ["PR Portfolio", "Fashion, press coverage, influencer collaborations and stylist portfolios from CultreBoat."],
      "/social": ["Social", "Explore twenty sample social media projects across fashion, beauty, lifestyle and more."],
      "/design": ["Design", "Explore brand identity, packaging, editorial, campaign, digital and social design concepts from CultreBoat."],
      "/about": [
        "About",
        "Meet our creative studio, go behind the scenes and discover how we build brand stories.",
      ],
      "/services": [
        "Services",
        "Explore strategy, design, communications and social content services.",
      ],
      "/contact": [
        "Start a project",
        "Prepare a project enquiry for CultreBoat.",
      ],
    };
    const [title, desc] = p
      ? [p.name, p.brief]
      : info[pathname] || [
          "Page not found",
          "Find your way back to the studio portfolio.",
        ];
    document.title = title + " | " + site.name;
    for (const [selector, content] of [
      ['meta[name="description"]', desc],
      ['meta[property="og:description"]', desc],
      ['meta[property="og:title"]', document.title],
      ['meta[property="og:url"]', new URL(pathname, site.origin).href],
    ])
      document.querySelector(selector)?.setAttribute("content", content);
    if (!hash) {
      window.scrollTo(0, 0);
      if (previous.current !== pathname)
        document
          .querySelector<HTMLElement>("main")
          ?.focus({ preventScroll: true });
    } else {
      const scroll = () => {
        const el = document.getElementById(hash.slice(1));
        if (el) {
          el.scrollIntoView();
          return true;
        }
        return false;
      };
      if (!scroll()) {
        const observer = new MutationObserver(() => {
          if (scroll()) observer.disconnect();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        return () => observer.disconnect();
      }
    }
    previous.current = pathname;
  }, [pathname, hash]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader home={pathname === "/"} />
      <main
        id="main"
        tabIndex={-1}
        className={pathname === "/" ? s.homeMain : isSocial ? s.socialMain : undefined}
      >
        <PageTransition key={pathname}>
          <Suspense fallback={<p className="loading">Loading page…</p>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/work" element={<Work />} />
              <Route path="/pr" element={<PR />} />
              <Route path="/social" element={<Social />} />
              <Route path="/design" element={<Design />} />
              <Route path="/work/:slug" element={<Case />} />
              <Route path="/services" element={<Services />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<Missing />} />
            </Routes>
          </Suspense>
        </PageTransition>
      </main>
      {pathname !== "/" && pathname !== "/about" && !isPR && !isSocial && !isDesign && <SiteFooter />}
    </>
  );
}
function SiteEntry() {
  const [welcoming, setWelcoming] = useState(true);
  return (
    <>
      <div inert={welcoming}><App /></div>
      {welcoming && <Welcome onFinish={() => setWelcoming(false)} />}
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <SiteEntry />
  </BrowserRouter>,
);
