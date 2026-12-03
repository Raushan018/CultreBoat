import { useEffect, useRef } from "react";
import styles from "./welcome.module.css";

export function Welcome({ onFinish }: { onFinish: () => void }) {
  const greeting = useRef<HTMLSpanElement>(null);
  const signature = useRef<HTMLSpanElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const text = greeting.current!;
    const layer = screen.current!;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    let typing: Animation | undefined;
    let writing: Animation | undefined;
    let fade: Animation | undefined;
    let timer: number;

    function finish() {
      if (!cancelled) onFinish();
    }
    function skip(event: KeyboardEvent) {
      if (event.key === "Escape") finish();
    }
    async function play() {
      // Keep the introduction bounded even on a slow font connection.
      await Promise.race([
        document.fonts.load('700 1em "Barlow Condensed"').catch(() => {}),
        new Promise<void>((resolve) => { timer = window.setTimeout(resolve, 500); }),
      ]);
      if (cancelled) return;
      window.clearTimeout(timer);
      text.style.visibility = "visible";
      const name = signature.current!;
      if (preference.matches) {
        name.style.visibility = "visible";
        timer = window.setTimeout(finish, 850);
        return;
      }
      // Reveal whole letters at their rendered positions.
      const letters = text.firstChild!;
      const range = document.createRange();
      const bounds = text.getBoundingClientRect();
      const frames: Keyframe[] = [{ clipPath: "inset(0 100% 0 0)", easing: "steps(1, end)" }];
      for (let end = 1; end <= letters.textContent!.length; end++) {
        range.setStart(letters, 0);
        range.setEnd(letters, end);
        const hidden = end === letters.textContent!.length ? 0 : Math.max(0, bounds.right - range.getBoundingClientRect().right);
        frames.push({ clipPath: `inset(0 ${hidden}px 0 0)`, easing: "steps(1, end)" });
      }
      typing = text.animate(frames, { duration: 850, fill: "both" });
      typing.onfinish = () => {
        name.style.visibility = "visible";
        writing = name.animate(
          [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
          { duration: 1250, easing: "ease-in-out", fill: "both" },
        );
        writing.onfinish = () => {
          fade = layer.animate([{ opacity: 1 }, { opacity: 0 }], {
            delay: 700, duration: 320, fill: "both", easing: "ease-out",
          });
          fade.onfinish = finish;
        };
      };
    }
    void play();
    preference.addEventListener("change", finish);
    window.addEventListener("keydown", skip);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      typing?.cancel();
      writing?.cancel();
      fade?.cancel();
      window.removeEventListener("keydown", skip);
      preference.removeEventListener("change", finish);
    };
  }, [onFinish]);

  return (
    <div ref={screen} className={styles.screen} onClick={onFinish} role="img" aria-label="Welcome to CultreBoat">
      <p className={styles.greeting} aria-hidden="true">
        <span ref={greeting}>Welcome</span>
        <span ref={signature} className={styles.signature}>CultreBoat</span>
      </p>
    </div>
  );
}
