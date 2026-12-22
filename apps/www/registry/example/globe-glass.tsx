"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Globe } from "@/registry/magicui/globe"

// The globe is drawn as data: red is land. It fills its square, and the shader lights it.
const DATA = {
  width: 0,
  height: 0,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.2,
  dark: 1,
  diffuse: 0,
  mapSamples: 110000,
  mapBrightness: 1,
  baseColor: [1, 0, 0] as [number, number, number],
  markerColor: [0, 0, 0] as [number, number, number],
  glowColor: [0, 0, 0] as [number, number, number],
  markers: [],
  scale: 1.25,
  context: { preserveDrawingBuffer: true },
}

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D globe;
uniform float on[1], dark[1], ratio[1], size[2], ball[3];
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 spectrum(float t) { return clamp(1.6 * cos(6.2832 * (t * .82 + vec3(.02, -.32, -.62))) * .5 + .62, 0., 1.); }
float box(vec2 p, vec2 half2, float soft) { vec2 d = abs(p) - half2; return smoothstep(soft, -soft, max(d.x, d.y)); }

// The studio behind the glass: a sweep of paper and one lamp.
vec3 room(vec2 p) {
  float night = dark[0], up = on[0];
  vec3 wall = mix(mix(vec3(.90, .915, .94), vec3(.99), smoothstep(-1.5, 1.4, p.y)), mix(vec3(.030, .032, .040), vec3(.010, .011, .015), smoothstep(-1.5, 1.4, p.y)), night);
  float lamp = exp(-dot(p - vec2(.5, .35), p - vec2(.5, .35)) * .55);
  vec3 tint = mix(vec3(.42, .55, .95), mix(vec3(1., .47, .22), vec3(.98, .42, .66), smoothstep(-.9, 1.5, p.x - p.y * .5)), up);
  return mix(mix(wall, tint, lamp * mix(.16, .50, up)), wall + tint * lamp * mix(.14, .50, up), night);
}
// What the surface mirrors: two softboxes.
float studio(vec3 d) {
  vec2 q = d.xy / (abs(d.z) + .55);
  return box(q - vec2(-.72, .80), vec2(.34, .30), .05) + .55 * box(q - vec2(.98, -.05), vec2(.07, .62), .05);
}
float land(vec2 p, float blur) {
  float sum = 0.;
  for (int i = 0; i < 8; i++) sum += textureLod(globe, p * .5 + .5 + blur * vec2(cos(float(i) * .785), sin(float(i) * .785)), 2.4).r;
  return smoothstep(.16, .62, sum / 8.);
}

void main() {
  vec2 px = gl_FragCoord.xy / ratio[0];
  float night = dark[0], up = on[0], R = ball[2];
  vec2 p = (px - vec2(ball[0], ball[1])) / R;
  float r = length(p), high = (r - 1.) * R;

  // Light that the ball focuses on the floor, split into its colors.
  vec3 c = room(p);
  vec2 f = (p - vec2(0, -1.10)) / vec2(1., .16);
  float pool = exp(-dot(f, f) * 1.5), core = exp(-dot(f / vec2(.42, .7), f / vec2(.42, .7)) * 1.6);
  vec2 g = (p - vec2(-.40 * up, -1.11)) / vec2(.95, .11);
  vec3 fan = mix(vec3(1., .80, .56), spectrum(clamp(.5 - g.x * .6, 0., 1.)), smoothstep(.0, 1., abs(g.x)) * .75) * exp(-dot(g, g) * 1.7) * up;
  c = mix(c * (1. - pool * .42) + core * .22, c + core * vec3(.20, .24, .34) * .6, night);
  c = mix(mix(c, fan / max(max(fan.r, max(fan.g, fan.b)), .001), max(fan.r, max(fan.g, fan.b)) * .6), c + fan * .75, night);

  vec3 n = vec3(p, sqrt(max(1. - r * r, 0.)));
  float e = 2.5 / R, front = land(p, .007);
  vec2 bevel = vec2(land(p - vec2(e, 0), .007) - land(p + vec2(e, 0), .007), land(p - vec2(0, e), .007) - land(p + vec2(0, e), .007));
  vec3 m = normalize(n + vec3(bevel * .34, 0));

  vec3 inside;
  for (int i = 0; i < 3; i++) {
    float ior = 1.40 + float(i - 1) * mix(.018, .055, up);
    vec3 d = refract(vec3(0, 0, -1), m, 1. / ior);
    vec3 exit3 = m + d * -2. * dot(m, d);
    vec3 e3 = refract(d, -normalize(exit3), ior);
    if (e3 == vec3(0)) e3 = reflect(d, -normalize(exit3));
    float seen = room(exit3.xy + e3.xy * 1.6 / max(abs(e3.z), .35))[i];
    // The far coast is engraved too. It shows upside down through the ball.
    float far = land(vec2(-exit3.x, exit3.y) * .985, .012);
    inside[i] = seen * mix(mix(.975, .86, far), 1. + .55 * far, night) + night * far * .06;
  }
  float fresnel = .035 + .965 * pow(1. - n.z, 4.2);
  vec3 frost = mix(vec3(1.), vec3(.60, .66, .78), night) * mix(vec3(.95), vec3(1.12, 1.02, .96), up);
  float key = max(dot(m, normalize(vec3(-.5, .7, .6))), 0.);
  inside = mix(inside, mix(inside, frost * (.56 + .5 * key), .72), front * mix(.72, .62, night));
  inside += bevel.y * .34 - bevel.x * .20;
  vec3 mirror = reflect(vec3(0, 0, -1), m);
  float shine = studio(mirror);
  inside = mix(inside, mix(vec3(.60, .68, .80), vec3(.10, .12, .16), night) + mix(vec3(1., .45, .25), vec3(.75, .5, 1.), .5 + .5 * p.y) * up * mix(.22, .42, night), fresnel * .72);
  inside += shine * (mix(.55, .42, night) + fresnel);
  inside *= 1. - mix(.30, .0, night) * smoothstep(.93, 1., r);
  c = mix(inside, c, smoothstep(-.7, .7, high));
  color = vec4(c + (hash(gl_FragCoord.xy) - .5) / 128., 1);
}`

/** Runs `fragment` on `canvas`, with the live globe as its texture. */
function paint(
  canvas: HTMLCanvasElement,
  globe: HTMLCanvasElement,
  still: boolean,
  frame: (delta: number) => Record<string, number[]>
) {
  const gl = canvas.getContext("webgl2")
  const program = gl?.createProgram()
  if (!gl || !program) return
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR
  )
  for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE)
  }

  const ratio = Math.min(Math.max(devicePixelRatio, 1), 2)
  let [request, last, age] = [0, 0, 0]
  const draw = (now: number) => {
    request = requestAnimationFrame(draw)
    const delta = Math.min(0.032, (now - last) / 1000)
    last = now
    age += delta
    const width = Math.round(canvas.clientWidth * ratio)
    const height = Math.round(canvas.clientHeight * ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
    }
    // With reduced motion the first loaded frame stays, so the globe holds still.
    if (!still || age < 0.4) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, globe)
      gl.generateMipmap(gl.TEXTURE_2D)
    }
    if (age > 0.4) canvas.style.opacity = "1"
    const uniforms = { ...frame(delta), ratio: [ratio] }
    for (const [name, value] of Object.entries(uniforms)) {
      gl.uniform1fv(gl.getUniformLocation(program, name), value)
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(request)
    if (entry.isIntersecting) request = requestAnimationFrame(draw)
  })
  observer.observe(canvas)
  return () => {
    cancelAnimationFrame(request)
    observer.disconnect()
    gl.deleteTexture(texture)
    gl.deleteProgram(program)
  }
}

export default function GlobeGlass() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef(false)
  const [active, setActive] = useState(false)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    const surface = canvas.current
    const frame = stage.current
    const globe = frame?.querySelector("canvas")
    if (!surface || !frame || !globe) return
    let [on, speed] = [0, 0]
    return paint(surface, globe, still, (delta) => {
      const target = Number(live.current)
      speed += (7 * (target - on) - 5.2 * speed) * delta
      on = still ? target : on + speed * delta
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      const { clientWidth: width, clientHeight: height } = surface
      const { offsetLeft: x, offsetTop: y, offsetWidth: box } = frame
      return {
        on: [on],
        dark: [Number(dark)],
        size: [width, height],
        ball: [x + box / 2, height - y - box / 2, box / 2],
      }
    })
  }, [still])

  return (
    <section className="@container relative isolate h-[436px] w-full max-w-4xl overflow-hidden rounded-2xl bg-[#f6f7f9] shadow-[inset_0_0_0_1px_#0000000f] dark:bg-[#030406]">
      <div
        ref={stage}
        className="absolute top-[238px] left-[calc(50%-80px)] size-[160px] @xl:top-[72px] @xl:right-[32px] @xl:left-auto @xl:size-[268px]"
      >
        <Globe config={DATA} className="max-w-none opacity-0" />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
      />

      <div className="pointer-events-none relative px-6 pt-9 text-neutral-950 @xl:px-10 dark:text-white">
        <h2 className="max-w-[11ch] text-[34px] leading-[1.02] font-semibold tracking-[-0.045em] @xl:text-[46px]">
          Open to the whole world
        </h2>
        <p className="mt-3 max-w-[26ch] text-[15px] leading-snug text-neutral-600 dark:text-white/65">
          Take payments in 135 currencies from day one.
        </p>
        <button
          type="button"
          onClick={() => {
            live.current = !active
            setActive(!active)
          }}
          className="pointer-events-auto mt-5 grid h-10 place-items-center rounded-full bg-neutral-950 px-5 text-sm font-medium text-white transition-[scale,background-color] duration-200 *:col-start-1 *:row-start-1 *:transition-[opacity,filter,translate] *:duration-500 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue-500 motion-safe:active:scale-[.97] dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <span
            aria-hidden={active}
            className={cn(
              active && "opacity-0 blur-[3px] motion-safe:-translate-y-2"
            )}
          >
            Open your store
          </span>
          <span
            aria-hidden={!active}
            className={cn(
              !active && "opacity-0 blur-[3px] motion-safe:translate-y-2"
            )}
          >
            Open in 46 countries
          </span>
        </button>
      </div>
    </section>
  )
}
