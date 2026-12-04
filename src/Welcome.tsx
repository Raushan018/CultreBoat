import { useEffect, useRef } from "react";
import styles from "./welcome.module.css";

export function Welcome({ onFinish }: { onFinish: () => void }) {
  const logo = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = screen.current!;
    const movie = video.current!;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    let fade: Animation | undefined;
    let timer: number;
    let deadline: number;
    let started = false;
    let exiting = false;

    function finish() {
      if (!cancelled) onFinish();
    }
    function skip(event: KeyboardEvent) {
      if (event.key === "Escape") finish();
    }
    function exit() {
      if (cancelled || exiting) return;
      exiting = true;
      fade = layer.animate([{ opacity: 1 }, { opacity: 0 }], {
        delay: 450, duration: 320, fill: "both", easing: "ease-out",
      });
      fade.onfinish = finish;
    }
    function showPoster() {
      if (cancelled || !started || exiting) return;
      movie.pause();
      movie.style.visibility = "hidden";
      poster.current!.style.visibility = "visible";
      window.clearTimeout(timer);
      timer = window.setTimeout(exit, 1200);
    }
    function playLogo() {
      started = true;
      logo.current!.style.visibility = "visible";
      movie.currentTime = 0;
      movie.muted = true;
      poster.current!.style.visibility = "hidden";
      movie.style.visibility = "visible";
      if (movie.error) showPoster();
      else void movie.play().catch(showPoster);
      // A stalled download must never trap visitors on the welcome screen.
      deadline = window.setTimeout(exit, 12000);
    }
    movie.addEventListener("ended", exit);
    movie.addEventListener("error", showPoster);
    if (preference.matches) {
      logo.current!.style.visibility = "visible";
      timer = window.setTimeout(finish, 850);
    } else {
      playLogo();
    }
    preference.addEventListener("change", finish);
    window.addEventListener("keydown", skip);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(deadline);
      fade?.cancel();
      movie.pause();
      movie.removeEventListener("ended", exit);
      movie.removeEventListener("error", showPoster);
      window.removeEventListener("keydown", skip);
      preference.removeEventListener("change", finish);
    };
  }, [onFinish]);

  return (
    <div ref={screen} className={styles.screen} onClick={onFinish} role="img" aria-label="Welcome to CultreBoat">
      <div ref={logo} className={styles.logo} aria-hidden="true">
        <img ref={poster} src="/video/LogoTyping-poster.png" alt="" width="980" height="340" />
        <video ref={video} src="/video/LogoTyping-transparent.webm" muted playsInline preload="auto" width="980" height="340" />
      </div>
    </div>
  );
}
