import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check } from "lucide-react";
import { Closing, Photo, ProcessSection, ProjectGrid } from "./components";
import { projects, filters, services, about, type Category } from "./data";
import s from "./site.module.css";
export function Work() {
  const [filter, set] = useState<Category>("All");
  return (
    <>
      <section className={s.section}>
        <h1>
          Work<span>.</span>
        </h1>
        <p className={s.lead}>
          Four self-initiated concept projects exploring identity, campaigns and
          content.
        </p>
        <div className={s.filters} aria-label="Filter work">
          {filters.map((f) => (
            <button aria-pressed={f === filter} onClick={() => set(f)} key={f}>
              {f === filter && <Check size={16} />} {f}
            </button>
          ))}
        </div>
        <ProjectGrid
          items={projects.filter(
            (p) => filter === "All" || p.categories.includes(filter),
          )}
        />
      </section>
      <Closing />
    </>
  );
}
export function CaseStudy() {
  const { slug } = useParams();
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx < 0) return <NotFound />;
  const p = projects[idx],
    next = projects[(idx + 1) % projects.length];
  return (
    <>
      <article className={s.section}>
        <Link className={s.textLink} to="/work">
          All work
        </Link>
        <p className={s.kicker}>Concept project / {p.industry}</p>
        <h1>
          {p.name}
          <span>.</span>
        </h1>
        <p>{p.services.join(" / ")}</p>
        <div className={s.widePhoto}>
          <Photo id={p.image} priority />
        </div>
        <div className={s.editorial}>
          <section>
            <h2>The brief</h2>
            <p>{p.brief}</p>
            <h3>The challenge</h3>
            <p>{p.challenge}</p>
          </section>
          <section>
            <h2>The approach</h2>
            <p>{p.approach}</p>
            <h3>Deliverables</h3>
            <ul>
              {p.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>
        </div>
        <div className={s.gallery}>
          <Photo id={p.second} />
          <Photo id={p.slug === "table-theory" ? "hotel" : p.image} />
        </div>
        <Link className={s.next} to={"/work/" + next.slug}>
          Next concept <strong>{next.name}</strong>
        </Link>
      </article>
      <Closing />
    </>
  );
}
export function Services() {
  return (
    <>
      <section className={s.section}>
        <h1>
          Services<span>.</span>
        </h1>
        <p className={s.lead}>
          From a brand’s first idea to its next public chapter.
        </p>
        {services.map((v) => (
          <article key={v.id} id={v.id} className={s.service}>
            <div>
              <p className={s.kicker}>{v.short}</p>
              <h2>{v.title}</h2>
              <p>{v.value}</p>
            </div>
            <div>
              <h3>What you receive</h3>
              <ul>
                {v.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <h3>Working together</h3>
              <p>{v.process}</p>
              <div className={s.serviceLinks}>
                <Link
                  className={s.textLink}
                  to={"/work/" + projects[v.related].slug}
                >
                  View {projects[v.related].name}
                </Link>
                <Link className={s.textLink} to={"/contact?service=" + v.id}>
                  Enquire about {v.short}
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
      <Closing />
    </>
  );
}
export function About() {
  return (
    <div className={s.aboutSurface}>
      <section className={`${s.section} ${s.aboutPage}`} aria-labelledby="about-title">
        <div className={s.aboutHero}>
          <p className={s.kicker}>Who are we</p>
          <Link to="/" className={s.aboutMark} aria-label="Home">
            <img src="/images/about/brand-mark.webp" alt="" width="64" height="73" />
          </Link>
          <h1 id="about-title" className={s.aboutHeadline}>
            Everybody loves<br />a good story.<br /><em>We build them.</em>
          </h1>
        </div>
        <section className={s.aboutBlock} aria-labelledby="about-studio">
          <h2 id="about-studio">Our studio</h2>
          <p>
            We're a creative studio that specializes in brand strategy and digital
            creation, who enjoy a close working relationship with each of our
            clients and engaging in meaningful digital experiences.
          </p>
        </section>
        <section className={s.aboutBehind} aria-labelledby="about-scenes">
          <h2 id="about-scenes">Behind the scenes</h2>
          <div className={s.aboutPhotos}>
            {about.photos.map((photo) => (
              <figure key={photo.src}>
                <img {...photo} loading="lazy" decoding="async" />
              </figure>
            ))}
          </div>
        </section>
        <section className={s.aboutBlock} aria-labelledby="about-people">
          <h2 id="about-people">Our people</h2>
          <div>
            <ul className={s.aboutRoles}>
              {about.people.map((person) => <li key={person}>{person}</li>)}
            </ul>
            <p>
              We're marketers, copywriters, thinkers, social media enthusiasts,
              visual designers and most importantly, communicators.
            </p>
          </div>
        </section>
        <dl className={s.aboutStats}>
          <div><dt>Years</dt><dd>10+</dd></div>
          <div><dt>Brands served</dt><dd>50+</dd></div>
        </dl>
      </section>
      <ProcessSection />
      <nav className={s.aboutSocials} aria-label="CultreBoat social media">
        {about.socials.map((social) => (
          <a key={social.url} href={social.url}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              {social.label === "Facebook" && <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />}
              {social.label === "Instagram" && <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none" /></>}
              {social.label === "LinkedIn" && <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></>}
            </svg>
            <span>{social.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
export function NotFound() {
  return (
    <section className={s.section}>
      <p className={s.kicker}>404</p>
      <h1>
        Page not found<span>.</span>
      </h1>
      <p>This address doesn’t lead to a studio page.</p>
      <Link className={s.darkBtn} to="/work">
        Explore our work
      </Link>
    </section>
  );
}
