attribute vec2 corner;
uniform vec4 box;
uniform vec2 screenSize;
varying vec2 uv;
varying vec2 position;
void main() {
  uv = corner;
  position = box.xy + corner * box.zw;
  vec2 clip = position / screenSize * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}
