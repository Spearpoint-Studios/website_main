import { coverCrop } from './scene-math'

// Draws a still image as if it had depth. A grey-scale depth map (white is
// near) decides how far each pixel shifts when the viewpoint moves, so near
// things slide further than far ones.

export type SceneEffect = 'motes' | 'water' | 'glow'

export type SceneFrame = {
  // Viewpoint offset, -1..1 on each axis.
  view: [number, number]
  // How far the camera has pushed into the scene, 0..1.
  dolly: number
  // Seconds, for the ambient effects.
  time: number
}

export type DepthRenderer = {
  resize: (width: number, height: number) => void
  draw: (frame: SceneFrame) => void
  dispose: () => void
}

const VERTEX = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
  gl_Position = vec4(position, 0.0, 1.0);
}`

const FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform sampler2D image;
uniform sampler2D depthMap;
uniform vec2 cropScale;
uniform vec2 cropOffset;
uniform vec2 view;
uniform float dolly;
uniform float time;
uniform float aspect;
uniform vec3 effect; // motes, water, glow

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y);
}

// Drifting specks at one distance. Anything nearer hides them.
float motes(vec2 uv, float distance, float size, float depth) {
  vec2 p = vec2(uv.x * aspect, uv.y) * size;
  p += vec2(time * 0.10, -time * 0.16) + view * distance * 1.5;
  vec2 cell = floor(p);
  vec2 centre = vec2(hash(cell), hash(cell + 7.7)) * 0.6 + 0.2;
  float lit = step(0.72, hash(cell + 3.1));
  float twinkle = 0.55 + 0.45 * sin(time * 0.9 + hash(cell) * 40.0);
  float speck = smoothstep(0.075, 0.0, length(fract(p) - centre));
  return speck * lit * twinkle * step(depth, distance);
}

void main() {
  // A little spare image on every side for the parallax to move into.
  vec2 base = (vUv - 0.5) * 0.95 + 0.5;

  // Find the point in the picture that lands on this pixel once shifted.
  vec2 uv = base;
  float depth = 0.0;
  for (int i = 0; i < 7; i++) {
    depth = texture2D(depthMap, cropOffset + clamp(uv, 0.0, 1.0) * cropScale).r;
    float zoom = 1.0 - dolly * (0.05 + depth * 0.20);
    vec2 target = (base - 0.5) * zoom + 0.5 - view * (depth - 0.35) * vec2(0.022, 0.016);
    uv = mix(uv, target, 0.8);
  }

  if (effect.y > 0.0) {
    // Only the open water moves: low in the frame, and level with it.
    float water = smoothstep(0.76, 0.90, uv.y);
    uv.x += water * sin(uv.y * 90.0 + time * 1.3) * 0.0016;
    uv.y += water * sin(uv.x * 26.0 + uv.y * 60.0 - time * 1.1) * 0.0022;
  }

  uv = clamp(uv, 0.001, 0.999);
  vec3 colour = texture2D(image, cropOffset + uv * cropScale).rgb;

  if (effect.x > 0.0) {
    float haze = noise(vec2(uv.x * 3.0 - time * 0.05, uv.y * 4.0 + time * 0.02));
    colour += vec3(0.60, 0.62, 0.52) * haze * (1.0 - depth) * 0.09;
    float specks = motes(vUv, 0.75, 9.0, depth) + 0.7 * motes(vUv, 0.4, 17.0, depth);
    colour += vec3(0.95, 0.95, 0.80) * specks * 0.55;
  }

  if (effect.z > 0.0) {
    float bright = smoothstep(0.45, 0.95, max(colour.r, max(colour.g, colour.b)));
    float flicker = noise(vec2(floor(uv.x * 9.0) * 5.1, time * 0.7));
    colour *= 1.35 + bright * (flicker - 0.5) * 0.45;
    // Scale back rather than clip, so a yellow lamp stays yellow.
    colour /= max(1.0, max(colour.r, max(colour.g, colour.b)));
  }

  gl_FragColor = vec4(colour, 1.0);
}`

const EFFECTS: Record<SceneEffect, [number, number, number]> = {
  motes: [1, 0, 0],
  water: [0, 1, 0],
  glow: [0, 0, 1],
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
}

function upload(gl: WebGLRenderingContext, unit: number, source: TexImageSource): void {
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
}

// Returns null when the browser cannot do it. The caller keeps showing the
// plain image, so nothing is lost but the movement.
export function createDepthRenderer(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  depth: HTMLImageElement,
  focus: [number, number],
  effect: SceneEffect,
): DepthRenderer | null {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
  if (!gl) return null

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) return null
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  upload(gl, 0, image)
  upload(gl, 1, depth)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const uniforms = {
    cropScale: at('cropScale'),
    cropOffset: at('cropOffset'),
    view: at('view'),
    dolly: at('dolly'),
    time: at('time'),
    aspect: at('aspect'),
  }
  gl.uniform1i(at('image'), 0)
  gl.uniform1i(at('depthMap'), 1)
  gl.uniform3fv(at('effect'), EFFECTS[effect])

  const imageAspect = image.naturalWidth / image.naturalHeight

  return {
    resize(width, height) {
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
      const crop = coverCrop(width / height, imageAspect, focus)
      gl.uniform2fv(uniforms.cropScale, crop.scale)
      gl.uniform2fv(uniforms.cropOffset, crop.offset)
      gl.uniform1f(uniforms.aspect, width / height)
    },
    draw({ view, dolly, time }) {
      gl.uniform2fv(uniforms.view, view)
      gl.uniform1f(uniforms.dolly, dolly)
      gl.uniform1f(uniforms.time, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      // Not loseContext(): React may mount this canvas again, and a lost
      // context cannot be drawn to.
      gl.deleteProgram(program)
    },
  }
}
