import { useState } from "react";
import { Link } from "react-router-dom";
import s from "./design.module.css";

const categories = ["All design", "Brand identity", "Packaging", "Editorial", "Campaigns", "Digital", "Social"] as const;
type Category = (typeof categories)[number];
const work: { title: string; category: Category; text: string; image: string; alt: string; style?: string; headline?: string }[] = [
  { title: "A little less ordinary", category: "Brand identity", text: "Distinctive identities, from the first mark to the smallest detail.", image: "identity.svg", alt: "Lilac and orange FORM identity with business cards and a bold graphic mark" },
  { title: "Made to be picked up", category: "Packaging", text: "Packaging that makes the product feel as good as it looks.", image: "packaging.svg", alt: "Peach and burgundy botanical packaging concept for BLOOM" },
  { title: "A different point of view", category: "Editorial", text: "Expressive typography, tactile print and stories worth turning a page for.", image: "/images/design.webp", alt: "Open design publication with oversized green and black typography" },
  { title: "Wear your own story", category: "Campaigns", text: "Art direction and campaign worlds with a recognisable point of view.", image: "/images/fashion.webp", alt: "Fashion campaign in saturated orange and red", style: "fashion", headline: "AFTER\nHOURS." },
  { title: "Good things, on repeat", category: "Social", text: "Scroll-stopping layouts that keep a brand recognisable across every post.", image: "social.svg", alt: "Three colourful social media designs combining citrus, typography and graphic patterns" },
  { title: "A new kind of presence", category: "Digital", text: "Thoughtful websites and digital experiences, made for the way people explore.", image: "digital.svg", alt: "Desktop and mobile website concept for sculptural object brand Soft Form" },
  { title: "Set the mood", category: "Campaigns", text: "Product stories and visual direction for a memorable brand launch.", image: "/images/food.webp", alt: "Aperitif and citrus still life with warm shadows", style: "citrus", headline: "A TASTE\nOF SUMMER." },
  { title: "Space for a story", category: "Editorial", text: "Lookbooks, brand publications and print with room to make an impression.", image: "/images/studio.webp", alt: "Designer arranging print proofs and colour references" },
];
const imagePath = (image: string) => image.startsWith("/") ? image : `/images/design-work/${image}`;
const logos = [
  { id: 6, name: "The World Collection" }, { id: 7, name: "House of Kalindi" },
  { id: 8, name: "Tarini Vij" }, { id: 9, name: "Mani Bhatia" },
  { id: 10, name: "Mazee" }, { id: 11, name: "Nealix" },
  { id: 12, name: "Masala Synergy" }, { id: 13, name: "Gur by Pernia Qureshi" },
  { id: 14, name: "Sophia Shaw" }, { id: 1, name: "Handcrafted luxury brand identity" },
  { id: 2, name: "Poppin’s" }, { id: 3, name: "Blister Hand" },
  { id: 4, name: "House of Vian" }, { id: 5, name: "Zevar by Geeta" },
];

export default function Design() {
  const [category, setCategory] = useState<Category>("All design");
  const visible = work.filter(item => category === "All design" || item.category === category);
  return <div className={s.page}>
    <section className={s.hero} aria-labelledby="design-title">
      <div className={s.heroCopy}>
        <h1 id="design-title">Good design</h1>
      </div>
      <div className={s.collage} aria-label="Collage of brand identity, editorial and campaign design concepts">
        <figure className={s.collageEditorial}><img src="/images/design.webp" alt="Green typographic editorial spread" width="1536" height="1024" fetchPriority="high" /><figcaption>Ideas, in print.</figcaption></figure>
        <figure className={s.collageFashion}><img src="/images/fashion.webp" alt="Orange fashion campaign concept" width="1122" height="1402" /><figcaption>MAKE<br />SOME<br /><i>noise.</i></figcaption></figure>
        <figure className={s.collageIdentity}><img src="/images/design-work/identity.svg" alt="Lilac and orange brand identity study" width="800" height="680" /></figure>
        <div className={s.stamp} aria-hidden="true">A fresh<br /><em>perspective</em><span>✳</span></div>
        <span className={s.collageNote}>A few ideas. Endless possibilities.</span>
      </div>
    </section>

    <div className={s.disciplines}><p>Brand identity <span>✳</span> Packaging <span>✳</span> Editorial <span>✳</span> Campaigns <span>✳</span> Digital <span>✳</span> Social</p></div>

    <section className={s.collection} id="design-collection" aria-labelledby="collection-title">
      <div className={s.collectionHeading}><div><p className={s.eyebrow}>The design edit</p><h2 id="collection-title">Different formats.<br /><em>one clear voice.</em></h2></div><p>From the shelf to the screen, every touchpoint is a chance to tell your story.<br /><span>A selection of illustrative design concepts.</span></p></div>
      <div className={s.filters} aria-label="Filter design concepts">{categories.map(item => <button key={item} type="button" aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>)}</div>
      <p className={s.resultCount} role="status">{visible.length} {visible.length === 1 ? "concept" : "concepts"} / {category}</p>
      <div className={s.workGrid}>{visible.map(item => <article key={item.title} className={s.workCard}>
        <div className={`${s.artwork} ${item.style ? s[item.style] : ""}`}><img src={imagePath(item.image)} alt={item.alt} loading="lazy" decoding="async" width="800" height="680" />{item.headline && <span className={s.artHeadline} aria-hidden="true">{item.headline}</span>}<span className={s.conceptTag}>Concept study</span></div>
        <div className={s.cardMeta}><p>{item.category}</p><span>Design exploration</span></div><h3>{item.title}</h3><p className={s.cardText}>{item.text}</p>
      </article>)}</div>
    </section>

    <section className={s.logoSection} aria-label="Brand identity gallery">
      <div className={s.logoViewport} tabIndex={0} aria-label="Scrolling brand logos. Hover or focus to pause.">
        <div className={s.logoTrack}>
          {[0, 1].map(copy => <ul key={copy} className={s.logoGroup} aria-hidden={copy === 1 ? true : undefined}>
            {logos.map(logo => <li key={logo.id} className={s.logoCard}><img src={`/images/design-logos/${logo.id}.webp`} alt={copy === 0 ? logo.name : ""} width="420" height="420" loading="lazy" decoding="async" /></li>)}
          </ul>)}
        </div>
      </div>
    </section>

    <footer className={s.footer}><div className={s.footerLine}><Link to="/">CultreBoat</Link><span>Design with a point of view.</span><a href="#design-title">Back to top</a></div></footer>
  </div>;
}
