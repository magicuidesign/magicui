"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { Globe } from "@/registry/magicui/globe"

const REGIONS = [
  { name: "Dallas", place: [32.8, -96.8] },
  { name: "São Paulo", place: [-23.5, -46.6] },
  { name: "Frankfurt", place: [50.1, 8.7] },
  { name: "Mumbai", place: [19.1, 72.9] },
  { name: "Tokyo", place: [35.7, 139.7] },
  { name: "Sydney", place: [-33.9, 151.2] },
].map(({ name, place }) => ({
  name,
  place: place as [number, number],
  radians: place.map((degrees) => (degrees * Math.PI) / 180),
}))

// The globe is drawn as data: red is land and green is regions. Blue is one mark
// in the Arctic at 0° east. It tells the shader which way the globe faces, so
// the latency field stays on the right place.
const DATA = {
  width: 0,
  height: 0,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.42,
  dark: 1,
  diffuse: 0,
  mapSamples: 26000,
  mapBrightness: 1,
  baseColor: [1, 0, 0] as [number, number, number],
  markerColor: [0, 1, 0] as [number, number, number],
  glowColor: [0, 0, 0] as [number, number, number],
  markers: [
    ...REGIONS.map(({ place }) => ({ location: place, size: 0.07 })),
    {
      location: [75, 0] as [number, number],
      size: 0.16,
      color: [0, 0, 1] as [number, number, number],
    },
  ],
  context: { preserveDrawingBuffer: true },
}

const RAMP = [
  [0.1, 0.88, 0.72],
  [0.16, 0.5, 1],
  [0.55, 0.27, 0.98],
  [0.98, 0.25, 0.5],
  [1, 0.56, 0.2],
]

const vertex = `#version 300 es
precision highp float;
uniform sampler2D globe;
uniform float before[2], after[2];
flat out vec3 oldHome, home;
const vec2 tilt = vec2(cos(.42), sin(.42));

vec3 onScreen(float lat, float turn) {
  float y = sin(lat), z = -cos(lat) * sin(turn);
  return vec3(cos(lat) * cos(turn), tilt.x * y - tilt.y * z, tilt.x * z + tilt.y * y);
}

void main() {
  gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1);
  vec2 heading = vec2(0);
  for (int i = 0; i < 120; i++) {
    float turn = float(i) * 6.283185 / 120.;
    vec2 uv = .5 + .4 * onScreen(1.309, turn).xy;
    heading += textureLod(globe, uv, 0.).b * vec2(cos(turn), sin(turn));
  }
  float phi = atan(heading.y, heading.x);
  oldHome = onScreen(before[0], phi + before[1]);
  home = onScreen(after[0], phi + after[1]);
}`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D globe;
uniform float ratio[1], size[2], ball[3], front[1], time[1], dark[1], ramp[15];
flat in vec3 oldHome, home;
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 stop(int i) { return vec3(ramp[i * 3], ramp[i * 3 + 1], ramp[i * 3 + 2]); }
vec3 heat(float far) {
  float t = clamp(far / 2.9, 0., .999) * 4.;
  int i = int(t);
  return mix(stop(i), stop(i + 1), smoothstep(0., 1., fract(t)));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x / ratio[0], size[1] - gl_FragCoord.y / ratio[0]);
  float R = ball[2] * .4;
  vec2 p = (px - vec2(ball[0], ball[1])) / R;
  p.y = -p.y;
  float r = length(p), high = (r - 1.) * R;
  vec3 n = vec3(p, sqrt(max(1. - r * r, 0.)));
  if (r > 1.) n = normalize(vec3(p, .0));

  // Latency grows with the distance on the ground from the selected region.
  float now = acos(clamp(dot(n, home), -1., 1.));
  float old = acos(clamp(dot(n, oldHome), -1., 1.));
  float arrived = smoothstep(.03, -.03, now - front[0]);
  float far = mix(old, now, arrived);
  vec3 hue = heat(far);

  // Contours every 25 ms, with slow pulses that travel outwards.
  float bands = far / .2762;
  float width = fwidth(bands);
  float line = smoothstep(width * 1.4, width * .4, abs(fract(bands + .5) - .5)) * step(.5, bands);
  float pulse = pow(max(0., sin(far * 5. - time[0] * 1.6)), 6.) * exp(-far * 1.5);
  float wave = exp(-pow((now - front[0]) / .07, 2.)) * smoothstep(3.1, 2.2, front[0]);

  vec3 data = texture(globe, vec2(.5 + p.x * .4, .5 + p.y * .4)).rgb;
  float dot_ = smoothstep(.34, .62, data.r), node = smoothstep(.35, .6, data.g);
  float body = .5 + .5 * dot(n, normalize(vec3(-.35, .6, .72)));
  float rim = pow(1. - n.z, 3.);
  float grain = (hash(gl_FragCoord.xy) - .5);

  vec3 night = hue * (.12 + .5 * exp(-far * .85)) * (.35 + .9 * body) + hue * rim * .7;
  night += hue * (line * .34 + pulse * .22);
  night = mix(night, mix(hue, vec3(1), .62) * (.55 + .5 * body), dot_ * .9);
  night += mix(hue, vec3(1), .4) * wave * .75;

  vec3 day = mix(vec3(1), hue, .30 + .5 * exp(-far * 1.1)) * (.86 + .16 * body);
  day = mix(day, hue, rim * .4 + pulse * .25);
  day = mix(day, vec3(1), line * .7);
  day = mix(day, hue * vec3(.42, .36, .5), dot_ * .86);
  day = mix(day, vec3(1), wave * .8);

  vec3 c = mix(day, night, dark[0]);
  c = mix(c, vec3(1), node);
  float ring = smoothstep(.02, .3, data.g) * (1. - node);
  c = mix(c, mix(hue * .35, vec3(.02), dark[0]), ring * .8);

  vec3 page = mix(vec3(.965, .965, .975), vec3(.028, .028, .036), dark[0]);
  float air = exp(-max(high, 0.) / 34.) * .5 + exp(-max(high, 0.) / 120.) * .22;
  vec3 sky = mix(mix(page, hue, air * .7), page + hue * air * .8, dark[0]);
  color = vec4(mix(c, sky, smoothstep(-.6, .6, high)) + grain / 90., 1);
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
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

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
    }
    if (age > 0.4) canvas.style.opacity = "1"
    const uniforms = {
      ...frame(delta),
      ratio: [ratio],
      size: [canvas.clientWidth, canvas.clientHeight],
    }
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

/** The angle on the ground between two regions, in radians. */
function distance(from: number, to: number) {
  const [a, b] = [REGIONS[from].radians, REGIONS[to].radians]
  return Math.acos(
    Math.min(
      1,
      Math.sin(a[0]) * Math.sin(b[0]) +
        Math.cos(a[0]) * Math.cos(b[0]) * Math.cos(a[1] - b[1])
    )
  )
}

// An estimate: about 90 ms there and back for each radian of the Earth.
const latency = (from: number, to: number) =>
  Math.round(4 + distance(from, to) * 90.5)

export default function GlobeNetwork() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const field = useRef({ before: 4, after: 4, front: 4 })
  const [origin, setOrigin] = useState(4)
  const [changed, setChanged] = useState(false)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    const surface = canvas.current
    const holder = stage.current
    const globe = holder?.querySelector("canvas")
    if (!surface || !holder || !globe) return
    let time = 0
    return paint(surface, globe, still, (delta) => {
      const now = field.current
      if (still) now.front = 4
      else {
        time += delta
        now.front = Math.min(4, now.front + delta * 3)
      }
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      return {
        before: REGIONS[now.before].radians,
        after: REGIONS[now.after].radians,
        front: [now.front],
        time: [time],
        dark: [Number(dark)],
        ramp: RAMP.flat(),
        ball: [
          holder.offsetLeft + holder.clientWidth / 2,
          holder.offsetTop + holder.clientHeight / 2,
          holder.clientWidth,
        ],
      }
    })
  }, [still])

  return (
    <section className="relative isolate flex h-[436px] w-full max-w-4xl items-end overflow-hidden rounded-[24px] bg-[#f6f6f8] p-3 text-neutral-950 shadow-[inset_0_0_0_1px_#0000000d] sm:items-stretch sm:p-4 dark:bg-[#070709] dark:text-white">
      <div
        ref={stage}
        className="absolute -top-[110px] left-[calc(50%-310px)] -z-10 size-[620px] sm:-top-[136px] sm:-right-[150px] sm:left-auto sm:size-[980px]"
      >
        {/* Rendered at two thirds and scaled up: the shader needs no more. */}
        <Globe
          config={DATA}
          className="inset-auto top-1/2 left-1/2 size-2/3 max-w-none -translate-1/2 scale-150 opacity-0"
        />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
      />

      <div className="flex w-full flex-col justify-between rounded-[14px] bg-white/72 p-2 shadow-[0_0_0_1px_#0000000f,0_12px_32px_-12px_#00000040] backdrop-blur-xl sm:w-[232px] dark:bg-black/45 dark:shadow-[0_0_0_1px_#ffffff1a]">
        <div className="px-2.5 pt-2 pb-3">
          <h2 className="text-[13px] text-neutral-600 dark:text-neutral-300">
            Latency from
          </h2>
          <p
            className="text-[26px] leading-tight font-semibold tracking-[-0.035em]"
            aria-live="polite"
          >
            {REGIONS[origin].name}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-0.5 sm:grid-cols-1">
          {REGIONS.map(({ name }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={index === origin}
              onClick={() => {
                if (index === origin) return
                field.current = { before: origin, after: index, front: 0 }
                setOrigin(index)
                setChanged(true)
              }}
              className="flex h-10 items-center justify-between rounded-[8px] px-2 text-[13px] whitespace-nowrap transition-colors duration-150 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-blue-500 aria-pressed:bg-black/7 aria-pressed:font-medium sm:px-2.5 sm:text-sm dark:hover:bg-white/8 dark:aria-pressed:bg-white/14"
            >
              {name}
              <motion.span
                key={`${origin}-${index}`}
                initial={changed && !still && { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: distance(origin, index) / 3,
                }}
                className="tabular-nums"
              >
                {latency(origin, index)}
                <span className="ml-0.5 text-xs text-neutral-500 max-sm:hidden dark:text-neutral-400">
                  ms
                </span>
              </motion.span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
