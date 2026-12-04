import { useEffect, useRef, type RefObject } from "react";
import styles from "./water.module.css";

export function WaterSurface({ gallery }: { gallery: RefObject<HTMLElement | null> }) {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current;
    const root = gallery.current;
    if (!canvas || !root) return;
    const skipWater = matchMedia("(prefers-reduced-motion: reduce), (max-width: 760px), (pointer: coarse)");
    let revision = 0;
    let stop: (() => void) | undefined;
    function reset() {
      revision++;
      stop?.();
      stop = undefined;
    }
    function refresh() {
      reset();
      if (skipWater.matches) return;
      const current = revision;
      void import("./water").then(({ startWater }) => {
        if (current === revision) stop = startWater(canvas!, root!);
      }).catch(() => { /* CSS supplies the fallback. */ });
    }
    function lost(event: Event) {
      event.preventDefault();
      reset();
    }
    refresh();
    skipWater.addEventListener("change", refresh);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", refresh);
    return () => {
      reset();
      skipWater.removeEventListener("change", refresh);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", refresh);
    };
  }, [gallery]);
  return <canvas className={styles.surface} ref={surface} aria-hidden="true" />;
}
