import vertex from "./water.vert?raw";
import fragment from "./water.frag?raw";

// Each quad follows the original DOM image, including its cover crop and hover scale.
export function startWater(canvas: HTMLCanvasElement, gallery: HTMLElement) {
  const context = canvas.getContext("webgl", { alpha: true, depth: false, stencil: false, antialias: false });
  if (!context || !window.IntersectionObserver) return;
  const gl = context;
  const program = gl.createProgram();
  if (!program) return;
  const shaders: WebGLShader[] = [];
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) break;
    shaders.push(shader);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  shaders.forEach(shader => gl.deleteShader(shader));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  const quad = gl.createBuffer();
  if (!quad) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0, 1,0, 0,1, 1,1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const box = uniform("box"), crop = uniform("crop"), size = uniform("screenSize");
  const clock = uniform("time"), waves = uniform("rings[0]");
  const rings = new Float32Array(32);
  const visible = new Set<HTMLImageElement>();
  const textures = new Map<string, WebGLTexture>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const image = entry.target as HTMLImageElement;
      if (entry.isIntersecting) visible.add(image);
      else visible.delete(image);
    }
  }, { root: gallery, rootMargin: "64px" });
  gallery.querySelectorAll<HTMLImageElement>("img[data-gallery-image]").forEach(image => observer.observe(image));

  let frame = 0, time = 0, previous = 0, samples = 0, elapsed = 0;
  let quality = Math.min(devicePixelRatio, 1.5);
  let ring = 0, lastMove = -1, lastX = -100, lastY = -100;
  function disturb(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left, y = event.clientY - bounds.top;
    const move = event.type === "pointermove";
    if (move && (time - lastMove < .17 || Math.hypot(x - lastX, y - lastY) < 14)) return;
    rings.set([x, y, time, move ? .58 : 1.65], ring * 4);
    ring = (ring + 1) % 8;
    lastMove = time;
    lastX = x;
    lastY = y;
  }

  function draw(now: number) {
    const delta = previous ? (now - previous) / 1000 : 0;
    previous = now;
    time += Math.min(delta, .08);
    elapsed += delta;
    if (++samples >= 100) {
      const mean = elapsed / samples;
      if (mean > .022) quality = Math.max(.72, quality * .84);
      else if (mean < .0175) quality = Math.min(devicePixelRatio, 1.5, quality + .06);
      samples = elapsed = 0;
    }
    const area = canvas.getBoundingClientRect();
    const scale = Math.min(quality, Math.sqrt(2500000 / Math.max(1, area.width * area.height)));
    const width = Math.max(1, Math.round(area.width * scale));
    const height = Math.max(1, Math.round(area.height * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.disable(gl.SCISSOR_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST);
    gl.uniform2f(size, area.width, area.height);
    gl.uniform1f(clock, time);
    gl.uniform4fv(waves, rings);
    const used = new Set<string>();
    let uploaded = false;
    for (const image of visible) {
      if (!image.complete || !image.naturalWidth) continue;
      const rect = image.getBoundingClientRect();
      if (!rect.width || rect.bottom <= area.top || rect.top >= area.bottom) continue;
      const key = image.currentSrc;
      used.add(key);
      let texture = textures.get(key);
      if (!texture) {
        if (uploaded) continue;
        texture = gl.createTexture() ?? undefined;
        if (!texture) continue;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        textures.set(key, texture);
        uploaded = true;
      } else gl.bindTexture(gl.TEXTURE_2D, texture);
      const clip = image.closest("figure")!.getBoundingClientRect();
      const x = Math.round((clip.left + 1 - area.left) * scale);
      const y = Math.round((area.bottom - clip.bottom + 1) * scale);
      gl.scissor(x, y, Math.max(0, Math.round((clip.width - 2) * scale)), Math.max(0, Math.round((clip.height - 2) * scale)));
      gl.uniform4f(box, rect.left - area.left, rect.top - area.top, rect.width, rect.height);
      const ratio = rect.width / rect.height * image.naturalHeight / image.naturalWidth;
      gl.uniform2f(crop, Math.min(1, ratio), Math.min(1, 1 / ratio));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    for (const [key, texture] of textures) {
      if (!used.has(key)) {
        gl.deleteTexture(texture);
        textures.delete(key);
      }
    }
    frame = requestAnimationFrame(draw);
  }
  function resume() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (!document.hidden) frame = requestAnimationFrame(draw);
  }
  canvas.dataset.active = "true";
  gallery.addEventListener("pointermove", disturb, { passive: true });
  gallery.addEventListener("pointerdown", disturb, { passive: true });
  document.addEventListener("visibilitychange", resume);
  resume();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    gallery.removeEventListener("pointermove", disturb);
    gallery.removeEventListener("pointerdown", disturb);
    document.removeEventListener("visibilitychange", resume);
    textures.forEach(texture => gl.deleteTexture(texture));
    gl.deleteBuffer(quad);
    gl.deleteProgram(program);
    delete canvas.dataset.active;
    gl.disable(gl.SCISSOR_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
}
