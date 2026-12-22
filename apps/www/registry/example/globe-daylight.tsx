"use client"

import { useEffect, useRef, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Globe } from "@/registry/magicui/globe"

type Place = [number, number]
type Triple = [number, number, number]

// These places do not use daylight saving time, so the offsets hold all year.
const TEAM = [
  { name: "Theo", city: "Phoenix", offset: -7, place: [33.4, -112] },
  { name: "Lia", city: "São Paulo", offset: -3, place: [-23.5, -46.6] },
  { name: "Ade", city: "Lagos", offset: 1, place: [6.5, 3.4] },
  { name: "Priya", city: "Bengaluru", offset: 5.5, place: [13, 77.6] },
  { name: "Ren", city: "Tokyo", offset: 9, place: [35.7, 139.7] },
]

const CITIES: Place[] = [
  [40.7, -74],
  [42.4, -71],
  [39, -77],
  [41.9, -87.6],
  [33.7, -84.4],
  [25.8, -80.2],
  [29.8, -95.4],
  [32.8, -96.8],
  [39.7, -105],
  [34, -118.2],
  [37.8, -122.4],
  [47.6, -122.3],
  [19.4, -99.1],
  [4.7, -74.1],
  [-12, -77],
  [-33.4, -70.7],
  [-34.6, -58.4],
  [-15.8, -47.9],
  [51.5, -0.1],
  [48.9, 2.3],
  [40.4, -3.7],
  [50.1, 8.7],
  [45.5, 9.2],
  [52.5, 13.4],
  [59.3, 18.1],
  [41, 29],
  [55.8, 37.6],
  [30, 31.2],
  [25.2, 55.3],
  [24.7, 46.7],
  [5.6, -0.2],
  [-1.3, 36.8],
  [-26.2, 28],
  [-33.9, 18.4],
  [24.9, 67],
  [28.6, 77.2],
  [19.1, 72.9],
  [22.6, 88.4],
  [13.8, 100.5],
  [1.35, 103.8],
  [-6.2, 106.8],
  [14.6, 121],
  [22.3, 114.2],
  [31.2, 121.5],
  [39.9, 116.4],
  [30.6, 104],
  [37.6, 127],
  [34.7, 135.5],
  [-33.9, 151.2],
  [-37.8, 145],
]

// The globe is drawn as data: red is land and green is city light. Blue is the
// team, plus one mark in the Arctic at 0° east that tells the shader which way
// the globe faces, so night falls on the right countries.
const DATA = {
  width: 0,
  height: 0,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.42,
  dark: 1,
  diffuse: 0,
  mapSamples: 100000,
  mapBrightness: 1,
  baseColor: [1, 0, 0] as Triple,
  markerColor: [0, 1, 0] as Triple,
  glowColor: [0, 0, 0] as Triple,
  markers: [
    ...CITIES.map((location) => ({ location, size: 0.05 })),
    ...TEAM.map(({ place }) => ({
      location: place as Place,
      size: 0.07,
      color: [0, 0, 1] as Triple,
    })),
    { location: [75, 0] as Place, size: 0.16, color: [0, 0, 1] as Triple },
  ],
  context: { preserveDrawingBuffer: true },
}

const vertex = `#version 300 es
precision highp float;
uniform sampler2D globe;
uniform float hour[1];
flat out vec3 sun;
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
  sun = onScreen(0., phi + radians((12. - hour[0]) * 15.));
}`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D globe;
uniform float ratio[1], size[2], dark[1];
flat in vec3 sun;
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 uv = gl_FragCoord.xy / ratio[0] / size[0];
  vec2 p = (uv - .5) / .4;
  float r = length(p), high = r - 1., edge = 1.5 / (size[0] * .4 * ratio[0]);
  vec3 n = vec3(p, sqrt(max(1. - r * r, 0.)));

  // Outside: a thin sky that only the sunlit side has.
  float facing = dot(normalize(vec3(p, .25)), sun);
  float halo = exp(-max(high, 0.) * 26.) * smoothstep(-.45, .7, facing);
  vec4 air = vec4(mix(vec3(.45, .68, 1.), vec3(.42, .66, 1.), dark[0]), 1.) * halo * mix(.42, .55, dark[0]);

  float cover = textureLod(globe, uv, 2.6).r + textureLod(globe, uv, 2.6).g * .7;
  float land = smoothstep(.3, .56, cover);
  float shelf = smoothstep(.1, .5, textureLod(globe, uv, 4.6).r);
  float light = dot(n, sun);
  float day = smoothstep(-.1, .34, light), dusk = exp(-pow((light - .02) / .08, 2.));
  float lat = asin(clamp(n.y * cos(.42) + n.z * sin(.42), -1., 1.));

  vec3 sea = mix(vec3(.035, .16, .31), vec3(.08, .34, .46), shelf);
  vec3 soil = mix(vec3(.36, .44, .33), vec3(.75, .69, .55), exp(-pow((abs(lat) - .40) / .17, 2.)));
  soil = mix(soil, vec3(.93, .95, .97), smoothstep(1.08, 1.25, abs(lat)));
  vec3 lit = mix(sea, soil * (.88 + .2 * textureLod(globe, uv, .5).r), land);
  vec3 shine = normalize(sun + vec3(0, 0, 1));
  lit += vec3(1., .93, .8) * pow(max(dot(n, shine), 0.), 150.) * .24 * (1. - land);
  lit *= .42 + 1.12 * max(light, 0.);
  lit += vec3(.32, .56, .95) * pow(1. - n.z, 2.6) * .85;

  vec3 night = mix(vec3(.018, .03, .065), vec3(.042, .054, .095), land);
  float lamps = textureLod(globe, uv, 1.).g * 1.7 + textureLod(globe, uv, 3.6).g * 1.1 + textureLod(globe, uv, 5.2).g * .8;
  float specks = land * textureLod(globe, uv, 0.).r * step(.82, hash(floor(uv * 130.))) * .1;
  night += vec3(1., .66, .27) * (lamps + specks) + vec3(1., .9, .7) * pow(textureLod(globe, uv, 1.).g, 3.);
  night += vec3(.1, .18, .4) * pow(1. - n.z, 4.) * .5;

  vec3 c = mix(night, lit, day) + vec3(1., .42, .16) * dusk * (.045 + .16 * land);
  float mate = textureLod(globe, uv, 0.).b * step(lat, 1.2);
  c = mix(c, vec3(1.), smoothstep(.3, .6, mate));
  c += (hash(gl_FragCoord.xy) - .5) / 160.;

  float inside = smoothstep(edge, -edge, high);
  color = mix(air, vec4(c, 1.), inside);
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
    if (canvas.width !== width || canvas.height !== width) {
      canvas.width = width
      canvas.height = width
      gl.viewport(0, 0, width, width)
    }
    // With reduced motion the first loaded frame stays, so the globe holds still.
    if (!still || age < 0.4) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, globe)
      gl.generateMipmap(gl.TEXTURE_2D)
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

const localHour = (utc: number, offset: number) => (utc + offset + 24) % 24
const atWork = (hour: number) => hour >= 9 && hour < 18

function clock(hour: number) {
  const minutes = Math.round((hour % 1) * 60)
  return {
    time: `${Math.floor(hour) % 12 || 12}:${String(minutes).padStart(2, "0")}`,
    half: hour < 12 ? "AM" : "PM",
  }
}

export default function GlobeDaylight() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const target = useRef(8)
  const [utc, setUtc] = useState(8)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    const surface = canvas.current
    const globe = stage.current?.querySelector("canvas")
    if (!surface || !globe) return
    let hour = target.current
    return paint(surface, globe, still, (delta) => {
      hour = still
        ? target.current
        : hour + (target.current - hour) * (1 - Math.exp(-9 * delta))
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      return { hour: [hour], dark: [Number(dark)] }
    })
  }, [still])

  const working = TEAM.filter(({ offset }) => atWork(localHour(utc, offset)))
  const now = clock(utc)

  return (
    <section className="relative isolate flex h-[436px] w-full max-w-4xl flex-col justify-end overflow-hidden rounded-[28px] bg-[#f3f4f6] p-5 text-neutral-950 sm:justify-center sm:p-9 dark:bg-[#08090c] dark:text-white dark:shadow-[inset_0_0_0_1px_#ffffff14]">
      <div
        ref={stage}
        className="absolute -top-[270px] left-1/2 -z-10 size-[440px] -translate-x-1/2 sm:top-1/2 sm:right-[276px] sm:left-auto sm:size-[520px] sm:translate-x-0 sm:-translate-y-1/2"
      >
        <Globe config={DATA} className="max-w-none opacity-0" />
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
        />
      </div>

      <div className="w-full sm:ml-auto sm:w-[272px]">
        <h2 className="text-lg font-semibold tracking-[-0.02em]">
          {working.length} of {TEAM.length} at work
        </h2>
        <ul className="mt-2 sm:mt-4">
          {TEAM.map(({ name, city, offset }) => {
            const hour = localHour(utc, offset)
            const { time, half } = clock(hour)
            const Icon = hour >= 6 && hour < 18 ? Sun : Moon
            return (
              <li
                key={name}
                className={cn(
                  "flex items-center gap-2.5 py-[5px] transition-opacity duration-300 sm:py-2",
                  !atWork(hour) && "opacity-60"
                )}
              >
                <Icon
                  aria-hidden="true"
                  size={16}
                  className={cn(
                    "shrink-0",
                    Icon === Sun
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-indigo-600 dark:text-indigo-300"
                  )}
                />
                <span className="text-sm font-medium">{name}</span>
                <span className="text-sm text-neutral-600 dark:text-neutral-400">
                  {city}
                </span>
                <span className="ml-auto text-[17px] font-medium tracking-[-0.02em] tabular-nums">
                  {time}
                  <span className="ml-1 inline-block w-5 text-[11px] font-medium tracking-normal text-neutral-500 dark:text-neutral-400">
                    {half}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>

        <div className="relative mt-3 rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-blue-500 sm:mt-5">
          <div aria-hidden="true" className="flex h-9 items-end gap-[3px]">
            {Array.from({ length: 48 }, (_, slot) => {
              const count = TEAM.filter(({ offset }) =>
                atWork(localHour(slot / 2, offset))
              ).length
              return (
                <span
                  key={`slot-${slot}`}
                  className={cn(
                    "flex-1 rounded-full transition-colors duration-200",
                    slot / 2 <= utc
                      ? "bg-neutral-900 dark:bg-white"
                      : "bg-neutral-300 dark:bg-neutral-700"
                  )}
                  style={{ height: `${10 + count * 24}%` }}
                />
              )
            })}
          </div>
          <input
            type="range"
            min={0}
            max={23.5}
            step={0.5}
            value={utc}
            aria-label="Meeting time in UTC"
            aria-valuetext={`${now.time} ${now.half} UTC, ${working.length} of ${TEAM.length} at work`}
            onChange={(event) => {
              const next = Number(event.target.value)
              target.current = next
              setUtc(next)
            }}
            className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
          />
          <div className="mt-2 flex justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <span>Drag to find an hour</span>
            <span className="font-medium text-neutral-900 tabular-nums dark:text-white">
              {now.time} {now.half} UTC
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
