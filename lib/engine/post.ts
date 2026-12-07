import type { ArtworkConfig } from "@/lib/config/schema"

type PostState = {
  gl: WebGL2RenderingContext
  program: WebGLProgram
  buffer: WebGLBuffer
  texture: WebGLTexture
  grain: WebGLUniformLocation | null
  glow: WebGLUniformLocation | null
  warp: WebGLUniformLocation | null
  gravity: WebGLUniformLocation | null
  gravityOn: WebGLUniformLocation | null
  resolution: WebGLUniformLocation | null
}

const states = new WeakMap<HTMLCanvasElement, PostState>()

let support: boolean | undefined

export function supportsPost(): boolean {
  if (support !== undefined) return support
  if (typeof document === "undefined") return false
  const probe = document.createElement("canvas")
  probe.width = 2
  probe.height = 2
  const gl = probe.getContext("webgl2")
  support = Boolean(gl)
  gl?.getExtension("WEBGL_lose_context")?.loseContext()
  return support
}

const vertex = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const fragment = `#version 300 es
precision mediump float;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uGrain;
uniform float uGlow;
uniform float uWarp;
uniform vec2 uGravity;
uniform float uGravityOn;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  if (uGravityOn > 0.5) {
    uv -= (uGravity - uv) * 0.12;
  }
  if (uWarp > 0.001) {
    float n = hash(floor(uv * 48.0));
    uv += (vec2(n, hash(floor(uv * 48.0) + 5.0)) - 0.5) * uWarp * 0.035;
  }
  uv = clamp(uv, vec2(0.001), vec2(0.999));
  vec4 color = texture(uTexture, uv);
  if (uGlow > 0.001) {
    vec2 px = 2.5 / max(uResolution, vec2(1.0));
    vec3 blur = texture(uTexture, uv + vec2(px.x, 0.0)).rgb
      + texture(uTexture, uv - vec2(px.x, 0.0)).rgb
      + texture(uTexture, uv + vec2(0.0, px.y)).rgb
      + texture(uTexture, uv - vec2(0.0, px.y)).rgb;
    color.rgb = mix(color.rgb, blur * 0.25, uGlow);
  }
  if (uGrain > 0.001) {
    float grain = hash(gl_FragCoord.xy + uResolution) - 0.5;
    color.rgb += grain * uGrain * 0.45;
  }
  outColor = color;
}`

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error("shader")
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

function setup(canvas: HTMLCanvasElement): PostState | null {
  const existing = states.get(canvas)
  if (existing) return existing
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: false, alpha: true })
  if (!gl) return null
  const program = gl.createProgram()
  const verts = compile(gl, gl.VERTEX_SHADER, vertex)
  const frags = compile(gl, gl.FRAGMENT_SHADER, fragment)
  if (!program) return null
  gl.attachShader(program, verts)
  gl.attachShader(program, frags)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  const buffer = gl.createBuffer()
  const texture = gl.createTexture()
  if (!buffer || !texture) return null
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
  const state: PostState = {
    gl,
    program,
    buffer,
    texture,
    grain: gl.getUniformLocation(program, "uGrain"),
    glow: gl.getUniformLocation(program, "uGlow"),
    warp: gl.getUniformLocation(program, "uWarp"),
    gravity: gl.getUniformLocation(program, "uGravity"),
    gravityOn: gl.getUniformLocation(program, "uGravityOn"),
    resolution: gl.getUniformLocation(program, "uResolution"),
  }
  states.set(canvas, state)
  return state
}

export function paintPost(
  canvas: HTMLCanvasElement,
  source: HTMLCanvasElement,
  config: ArtworkConfig,
  gravity: { x: number; y: number } | null,
): boolean {
  if (canvas.width !== source.width || canvas.height !== source.height) {
    states.delete(canvas)
    canvas.width = source.width
    canvas.height = source.height
  }
  const state = setup(canvas)
  if (!state) return false
  const { gl } = state
  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.useProgram(state.program)
  gl.bindBuffer(gl.ARRAY_BUFFER, state.buffer)
  const location = gl.getAttribLocation(state.program, "aPos")
  gl.enableVertexAttribArray(location)
  gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, state.texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  gl.uniform1f(state.grain, config.appearance.grain)
  gl.uniform1f(state.glow, config.appearance.glow)
  gl.uniform1f(state.warp, config.appearance.warp)
  gl.uniform2f(state.resolution, canvas.width, canvas.height)
  gl.uniform2f(state.gravity, gravity?.x ?? 0.5, gravity?.y ?? 0.5)
  gl.uniform1f(state.gravityOn, gravity ? 1 : 0)
  gl.drawArrays(gl.TRIANGLES, 0, 6)
  return true
}
