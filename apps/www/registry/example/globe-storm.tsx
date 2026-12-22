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
  theta: 0.3,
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
uniform float time[1], spin[1], on[1], dark[1], ratio[1], size[2], ball[3];
out vec4 color;

float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  vec2 o = vec2(0, 1);
  return mix(
    mix(mix(hash(i), hash(i + o.yxx), f.x), mix(hash(i + o.xyx), hash(i + o.yyx), f.x), f.y),
    mix(mix(hash(i + o.xxy), hash(i + o.yxy), f.x), mix(hash(i + o.xyy), hash(i + 1.), f.x), f.y), f.z);
}
float fbm(vec3 p) {
  float sum = 0., gain = .5;
  for (int i = 0; i < 5; i++) { sum += gain * noise(p); p = p.yzx * 2.03 + 1.7; gain *= .5; }
  return sum;
}
vec3 eye;

float clouds(vec3 n) {
  float s = spin[0], up = on[0];
  vec3 east = normalize(cross(vec3(0, 1, 0), eye));
  vec2 v = vec2(dot(n, east), dot(n, cross(eye, east)));
  float d = length(v) / mix(.45, 1., up) + .0001;
  float reach = smoothstep(.70, .30, d) * smoothstep(0., .5, up);
  vec3 q = vec3(cos(s) * n.x - sin(s) * n.z, n.y, sin(s) * n.x + cos(s) * n.z);
  float warp = fbm(q * 2.6 + 3.);
  float calm = smoothstep(.45, .80, fbm(q * vec3(3.2, 5.2, 3.2) + warp * 2.1 + 11.));

  if (reach <= 0.) return calm * mix(1., .72, up);

  // The cyclone: the same noise, wound along a log spiral around the eye.
  float bend = atan(v.y, v.x) + 2.7 * log(d) + time[0] * .32;
  vec3 wound = vec3(cos(bend), sin(bend), log(d) * .9);
  float bands = fbm(wound * vec3(1.7, 1.7, 2.2) + 8.) + .30 * fbm(vec3(v * 17., time[0] * .05)) + .10 * cos(bend * 2.);
  float body = smoothstep(.36, .82, bands + .24 * exp(-d * d / .020) - 1.05 * max(d - .30, 0.));
  body *= smoothstep(.020, .046, d) * (.80 + .20 * smoothstep(.35, .6, bands));
  return mix(calm * mix(1., .72, up), body, reach);
}

void main() {
  eye = normalize(vec3(-.26, size[0] < 576. ? .42 : .16, 1.));
  vec2 px = gl_FragCoord.xy / ratio[0];
  float night = dark[0], up = on[0], R = ball[2];
  vec2 p = (px - vec2(ball[0], ball[1])) / R;
  float r = length(p), high = (r - 1.) * R;
  vec3 sun = normalize(vec3(-.62, .56, .58));

  float facing = dot(p / max(r, .001), normalize(sun.xy));
  float halo = exp(-max(high, 0.) / 15.) * smoothstep(-.75, .8, facing), wide = exp(-max(high, 0.) / 70.) * smoothstep(-.9, 1., facing);
  vec3 page = mix(vec3(.955, .97, .99), vec3(.010, .013, .020), night);
  page = mix(page, mix(vec3(.48, .70, 1.), vec3(.16, .44, 1.), night), halo * .70 + wide * mix(.22, .14, night));

  vec3 c = page;
  if (r < 1.01) {
    vec3 n = vec3(p, sqrt(max(1. - r * r, 0.)));
    vec2 uv = p * .5 + .5;
    float land = 0.;
    for (int i = 0; i < 6; i++) land += textureLod(globe, uv + .0035 * vec2(cos(float(i) * 1.047), sin(float(i) * 1.047)), 2.).r / 6.;
    land = smoothstep(.22, .5, land);
    float ndl = dot(n, sun), lit = smoothstep(-.12, .8, ndl);
    float grain = fbm(n * 9.);
    float cover = clouds(n), toward = clouds(normalize(n + sun * .022));
    float shade = clouds(normalize(n + sun * .045));

    vec3 sea = mix(vec3(.010, .085, .25), vec3(.03, .25, .50), smoothstep(.25, .75, grain) * .55 + .12);
    vec3 soil = mix(vec3(.13, .22, .13), vec3(.44, .39, .27), smoothstep(.30, .78, grain + .25 * (.5 - abs(n.y - .25))));
    vec3 ground = mix(sea, soil, land);
    ground += vec3(1., .94, .82) * pow(max(dot(n, normalize(sun + vec3(0, 0, 1))), 0.), 26.) * .30 * (1. - land);
    ground *= 1. - .55 * shade;
    float relief = clamp(.70 + (cover - toward) * 1.25, .0, 1.05);
    vec3 white = mix(vec3(.36, .47, .68), vec3(1.), relief);
    c = mix(ground, white, cover * .96) * (lit * 1.12 + .02);
    c += vec3(1., .42, .16) * exp(-pow((ndl - .03) / .10, 2.)) * (.03 + .20 * cover) * mix(.5, 1., night);
    c += vec3(.28, .58, 1.) * pow(1. - n.z, 2.8) * smoothstep(-.2, .7, ndl) * .85;
    c = mix(c, mix(vec3(.05, .09, .19), vec3(.006, .010, .020), night), smoothstep(.10, -.22, ndl) * .85);
    c = mix(c, page, smoothstep(-.7, .7, high));
  }
  color = vec4(c + (hash(vec3(gl_FragCoord.xy, 1.)) - .5) / 128., 1);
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

  const ratio = Math.min(Math.max(devicePixelRatio, 1), 1.5)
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

export default function GlobeStorm() {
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
    let [on, speed, time] = [0, 0, 20]
    return paint(surface, globe, still, (delta) => {
      const target = Number(live.current)
      speed += (3 * (target - on) - 3.4 * speed) * delta
      on = still ? target : on + speed * delta
      if (!still) time += delta
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      const { clientWidth: width, clientHeight: height } = surface
      const { offsetLeft: x, offsetTop: y, offsetWidth: box } = frame
      return {
        time: [time],
        spin: [time * 0.24],
        on: [on],
        dark: [Number(dark)],
        size: [width, height],
        ball: [x + box / 2, height - y - box / 2, box / 2],
      }
    })
  }, [still])

  return (
    <section className="@container relative isolate h-[436px] w-full max-w-4xl overflow-hidden rounded-2xl bg-[#f3f7fc] shadow-[inset_0_0_0_1px_#0000000f] dark:bg-[#030406]">
      <div
        ref={stage}
        className="absolute top-[242px] left-[calc(50%-150px)] size-[420px] @xl:top-[-26px] @xl:right-[-196px] @xl:left-auto @xl:size-[520px]"
      >
        <Globe config={DATA} className="max-w-none opacity-0" />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
      />

      <div className="pointer-events-none relative px-6 pt-9 text-neutral-950 @xl:px-10 dark:text-white">
        <h2 className="max-w-[9ch] text-[34px] leading-[1.02] font-semibold tracking-[-0.045em] @xl:text-[46px]">
          Know before it lands
        </h2>
        <p className="mt-3 max-w-[25ch] text-[15px] leading-snug text-neutral-600 dark:text-white/65">
          Storm tracks for every coast, updated each minute.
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
            Track the storm
          </span>
          <span
            aria-hidden={!active}
            className={cn(
              !active && "opacity-0 blur-[3px] motion-safe:translate-y-2"
            )}
          >
            Landfall in 36 hours
          </span>
        </button>
      </div>
    </section>
  )
}
