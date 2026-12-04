import { useEffect, useRef } from "react";
import { WaterSurface } from "./WaterSurface";
import s from "./site.module.css";

type GalleryPhoto = {
  src: string;
  alt: string;
};

type GalleryColumn = {
  direction: "up" | "down";
  photos: GalleryPhoto[];
};

const galleryColumns: GalleryColumn[] = [
  {
    direction: "up",
    photos: [
      {
        src: "/images/home-gallery/01-wedding-couple.webp",
        alt: "Couple in embroidered wedding attire",
      },
      {
        src: "/images/home-gallery/03-gold-candle.webp",
        alt: "Model in a gold outfit beside a candle",
      },
      {
        src: "/images/home-gallery/02-red-editorial.webp",
        alt: "Model in an embroidered red ensemble",
      },
      {
        src: "/images/home-gallery/04-couture-duo.webp",
        alt: "Two models in colorful couture",
      },
      {
        src: "/images/home-gallery/05-lilac-editorial.webp",
        alt: "Model in a lilac embroidered outfit",
      },
      {
        src: "/images/home-gallery/06-colorful-sari.webp",
        alt: "Model wearing a colorful sari",
      },
      {
        src: "/images/home-gallery/07-yellow-runway.webp",
        alt: "Model in a dramatic yellow runway gown",
      },
      {
        src: "/images/home-gallery/08-red-bridal.webp",
        alt: "Bride in an ornate red outfit",
      },
      {
        src: "/images/home-gallery/09-patterned-editorial.webp",
        alt: "Model in a colorful patterned outfit",
      },
      {
        src: "/images/home-gallery/10-yellow-atelier.webp",
        alt: "Model in a yellow traditional outfit",
      },
    ],
  },
  {
    direction: "down",
    photos: [
      {
        src: "/images/home-gallery/alireza-heidarpour-sZ0uLvyCk30.webp",
        alt: "Two models backstage at a fashion show",
      },
      {
        src: "/images/home-gallery/anil-sharma-CWtDdYAIKTI.webp",
        alt: "Model in a red sari",
      },
      {
        src: "/images/home-gallery/ardy-arjun-Zpe6JoNMrYA.webp",
        alt: "Model in a gold outfit seated beside pottery",
      },
      {
        src: "/images/home-gallery/ayuba-enesi-2Fc-fibexCQ.webp",
        alt: "Model in a dark green sculptural outfit and headwrap",
      },
      {
        src: "/images/home-gallery/ben-iwara-X3wxNbZoGJY.webp",
        alt: "Model walking a fashion runway",
      },
      {
        src: "/images/home-gallery/bulbul-ahmed-60xSSwxiyao.webp",
        alt: "Bride seated in a richly embroidered red outfit",
      },
      {
        src: "/images/home-gallery/bulbul-ahmed-arn2mcDxcEk.webp",
        alt: "Model in red and gold bridal wear",
      },
      {
        src: "/images/home-gallery/bulbul-ahmed-DL6MydBhlTQ.webp",
        alt: "Model wearing a gold runway outfit",
      },
      {
        src: "/images/home-gallery/bulbul-ahmed-veDdaaFNPZk.webp",
        alt: "Model in red embroidered attire",
      },
      {
        src: "/images/home-gallery/bulbul-ahmed-y8mfPjLMHxE.webp",
        alt: "Model wearing a bright pink sari",
      },
    ],
  },
  {
    direction: "up",
    photos: [
      {
        src: "/images/home-gallery/chalo-garcia-ToyiUZyCFaY.webp",
        alt: "Models walking together on a fashion runway",
      },
      {
        src: "/images/home-gallery/corina-rainer-M6MjpfcKsxQ.webp",
        alt: "Close-up of shimmering purple fabric",
      },
      {
        src: "/images/home-gallery/danish-aziz-tMZBh9VBSzA.webp",
        alt: "Model in a vivid patterned streetwear look",
      },
      {
        src: "/images/home-gallery/duane-mendes-k49kD3YXOsc.webp",
        alt: "Model in an ivory gown on a runway",
      },
      {
        src: "/images/home-gallery/great-yuva-b9HTyRVWRXE.webp",
        alt: "Model walking beneath purple runway lights",
      },
      {
        src: "/images/home-gallery/haberdoedas-balqOW3lHXc.webp",
        alt: "Close-up of richly patterned blue fabric",
      },
      {
        src: "/images/home-gallery/harsh-gupta-2DZmm6QKFQE.webp",
        alt: "Bride in red embroidered attire outdoors",
      },
      {
        src: "/images/home-gallery/ikshana-productions-x-rCtoLRC8c.webp",
        alt: "Three models in flowing neutral gowns",
      },
      {
        src: "/images/home-gallery/naganath-chiluveru-Uzl-KYPAH44.webp",
        alt: "Model in a red bridal runway ensemble",
      },
      {
        src: "/images/home-gallery/nhi-ly-yk6vaqah338.webp",
        alt: "Colorful fashion displayed on store mannequins",
      },
    ],
  },
];

function previewSrc(src: string, width: number) {
  return src.replace("/home-gallery/", `/home-gallery/${width}/`);
}

function columnMotion(target: EventTarget | null) {
  if (!(target instanceof Element)) return;
  const column = target.closest<HTMLElement>("[data-gallery-column]");
  const track = column?.querySelector<HTMLElement>("[data-gallery-track]");
  const animation = track?.getAnimations()[0];
  const duration = animation?.effect?.getComputedTiming().duration;
  if (!column || !track || !animation || typeof duration !== "number" || duration <= 1) return;
  const distance = track.getBoundingClientRect().height / 2;
  if (!distance) return;
  const direction = track.dataset.galleryTrack === "down" ? -1 : 1;
  return {
    column,
    animation,
    scrollBy(pixels: number) {
      const time = Number(animation.currentTime) + pixels * direction * duration / distance;
      animation.currentTime = ((time % duration) + duration) % duration;
    },
  };
}

export default function Home() {
  const gallery = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = gallery.current;
    if (!root) return;
    type Motion = NonNullable<ReturnType<typeof columnMotion>>;
    let drag: {
      motion: Motion;
      pointerId: number;
      y: number;
      lastMove: number;
      velocity: number;
      mobileTouch: boolean;
    } | undefined;
    let glideFrame = 0;

    function glide(motion: Motion, velocity: number) {
      let previous = performance.now();
      function advance(now: number) {
        const elapsed = Math.max(0, now - previous);
        const decay = Math.exp(-elapsed / 160);
        motion.scrollBy(velocity * 160 * (1 - decay));
        velocity *= decay;
        previous = now;
        if (Math.abs(velocity) > 0.05) glideFrame = requestAnimationFrame(advance);
      }
      glideFrame = requestAnimationFrame(advance);
    }

    function scrollImages(event: WheelEvent) {
      if (event.ctrlKey || !event.deltaY) return;
      const motion = columnMotion(event.target);
      if (!motion) return;

      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? root!.clientHeight : 1;
      motion.scrollBy(event.deltaY * unit);
    }

    function startDrag(event: PointerEvent) {
      if (event.pointerType === "mouse" || !event.isPrimary || drag) return;
      const motion = columnMotion(event.target);
      if (!motion) return;
      cancelAnimationFrame(glideFrame);
      motion.column.setPointerCapture(event.pointerId);
      motion.animation.pause();
      drag = {
        motion, pointerId: event.pointerId, y: event.clientY,
        lastMove: event.timeStamp, velocity: 0,
        mobileTouch: event.pointerType === "touch" && window.matchMedia("(max-width: 760px)").matches,
      };
    }
    function moveDrag(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const distance = (drag.y - event.clientY) * (drag.mobileTouch ? 1.6 : 1);
      drag.motion.scrollBy(distance);
      if (drag.mobileTouch) {
        const elapsed = Math.max(1, event.timeStamp - drag.lastMove);
        const speed = Math.max(-3, Math.min(3, distance / elapsed));
        drag.velocity += (speed - drag.velocity) * (1 - Math.exp(-elapsed / 24));
        drag.lastMove = event.timeStamp;
      }
      drag.y = event.clientY;
    }
    function endDrag(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      if (drag.motion.animation.playState !== "idle") drag.motion.animation.play();
      if (drag.mobileTouch && event.type === "pointerup" && event.timeStamp - drag.lastMove < 80 && Math.abs(drag.velocity) > 0.1) {
        glide(drag.motion, drag.velocity);
      }
      drag = undefined;
    }

    root.addEventListener("wheel", scrollImages, { passive: false });
    root.addEventListener("pointerdown", startDrag);
    root.addEventListener("pointermove", moveDrag);
    root.addEventListener("pointerup", endDrag);
    root.addEventListener("pointercancel", endDrag);
    root.addEventListener("lostpointercapture", endDrag);
    return () => {
      cancelAnimationFrame(glideFrame);
      root.removeEventListener("wheel", scrollImages);
      root.removeEventListener("pointerdown", startDrag);
      root.removeEventListener("pointermove", moveDrag);
      root.removeEventListener("pointerup", endDrag);
      root.removeEventListener("pointercancel", endDrag);
      root.removeEventListener("lostpointercapture", endDrag);
    };
  }, []);
  return (
    <section
      className={s.galleryHome}
      aria-labelledby="galleryTitle"
    >
      <h1 id="galleryTitle" className={s.visuallyHidden}>
        CultreBoat fashion stories
      </h1>
      <div className={s.galleryStage}>
        <div className={s.galleryColumns} ref={gallery}>
          <WaterSurface gallery={gallery} />
          {galleryColumns.map((column, columnIndex) => (
            <div
              key={column.direction + columnIndex}
              className={s.galleryColumn}
              data-gallery-column={column.direction}
              role="group"
              aria-label={`Fashion photo collection ${columnIndex + 1}`}
            >
              <div
                className={s.galleryTrack}
                data-gallery-track={column.direction}
              >
                {[0, 1].map((runIndex) => (
                  <div
                    className={s.galleryRun}
                    key={runIndex}
                    aria-hidden={runIndex === 1}
                  >
                    {column.photos.map((photo, photoIndex) => (
                      <figure className={s.galleryImage} key={photo.src}>
                        <picture>
                          <source
                            media="(max-width: 760px), (pointer: coarse)"
                            srcSet={`${previewSrc(photo.src, 320)} 320w, ${previewSrc(photo.src, 640)} 640w`}
                            sizes="32vw"
                          />
                          <img
                            src={photo.src}
                            alt={runIndex === 0 ? photo.alt : ""}
                            data-gallery-image={photo.src}
                            loading={runIndex === 0 && photoIndex === 0 ? "eager" : "lazy"}
                            fetchPriority={runIndex === 0 && photoIndex === 0 ? "high" : "auto"}
                            decoding="async"
                          />
                        </picture>
                      </figure>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {["design", "pr"].map((label) => (
            <div
              key={label}
              className={s.galleryGapLabel}
              data-gallery-gap-label={label}
              aria-hidden="true"
            >
              <div className={s.galleryLabelTrack}>
                {[0, 1].map((run) => (
                  <span className={s.galleryLabelRun} key={run}>
                    {Array.from("DESIGN · PR · SOCIAL · ").map((character, index) => (
                      <span key={index}>{character === " " ? "\u00a0" : character}</span>
                    ))}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
