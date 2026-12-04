precision highp float;
uniform sampler2D photo;
uniform vec2 crop;
uniform vec4 box;
uniform float time;
uniform vec4 rings[8];
varying vec2 uv;
varying vec2 position;

// Domain-warped swells and finer cross currents share one surface across all photos.
vec2 slope(vec2 p) {
  vec2 drift = vec2(sin(p.y * .006 + time * .14), cos(p.x * .004 - time * .11));
  vec2 q = p + 29.0 * drift;
  vec2 n = vec2(.61, .28) * cos(dot(q, vec2(.017,.008)) + time * .41)
         + vec2(-.26, .49) * sin(dot(q, vec2(-.012,.021)) - time * .32)
         + vec2(.15, -.10) * cos(dot(q, vec2(.038,-.026)) - time * .50);
  for (int i = 0; i < 8; ++i) {
    float age = time - rings[i].z;
    if (age < 0.0 || age > 3.5 || rings[i].w == 0.0) continue;
    vec2 radial = p - rings[i].xy;
    float r = length(radial);
    float front = r - age * 108.0;
    float band = front / (15.0 + age * 6.0);
    float envelope = exp(-band * band - age * 1.05) * smoothstep(0.0, .12, age);
    n += radial / max(r, 1.0) * sin(front * .16) * rings[i].w * envelope;
  }
  return n;
}
void main() {
  vec2 wave = slope(position);
  vec3 normal = normalize(vec3(wave * .22, 1.0));
  vec2 bent = uv + wave * 3.6 / box.zw;
  vec3 transmitted = texture2D(photo, clamp((bent - .5) * crop + .5, .0, 1.0)).rgb;
  vec3 eye = normalize(vec3(-.40, -.43, .81));
  float fresnel = .0204 + .9796 * pow(1.0 - max(dot(normal, eye), 0.0), 5.0);
  vec3 reflected = reflect(-eye, normal);
  float windowLight = smoothstep(.32,.84,dot(reflected,normalize(vec3(.55,.50,.67))));
  float glint = pow(max(dot(reflected,normalize(vec3(.21,.66,.72))),0.0), 66.0);
  vec3 color = mix(transmitted, vec3(.96,.95,.92) * windowLight, fresnel);
  gl_FragColor = vec4(color + glint * .10, 1.0);
}
