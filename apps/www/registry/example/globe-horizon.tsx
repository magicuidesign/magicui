"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Globe } from "@/registry/magicui/globe"

const REGIONS: [number, number][] = [
  [40.4, -3.7],
  [48.9, 2.3],
  [52.4, 4.9],
  [50.1, 8.7],
  [45.5, 9.2],
  [59.3, 18.1],
  [52.2, 21],
  [32.1, 34.8],
  [25.2, 55.3],
  [19.1, 72.9],
  [28.6, 77.2],
  [1.35, 103.8],
  [22.3, 114.2],
  [25, 121.5],
  [35.7, 139.7],
  [37.6, 127],
  [34.7, 135.5],
  [30, 31.2],
  [6.5, 3.4],
  [-1.3, 36.8],
  [39, -77.5],
  [41.9, -87.6],
  [33.7, -84.4],
  [25.8, -80.2],
  [32.8, -96.8],
  [39.7, -105],
  [34, -118.2],
  [37.8, -122.4],
  [45.6, -122.6],
  [43.7, -79.4],
  [45.5, -73.6],
  [20.6, -103.3],
  [4.7, -74.1],
  [-12, -77],
]

// The globe is drawn as data: red is land, green is regions. The shader lights it.
// A 960 x 250 window on a sphere with a radius of 700 px.
const DATA = {
  width: 0,
  height: 0,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: -0.72,
  dark: 1,
  diffuse: 0,
  mapSamples: 52000,
  mapBrightness: 1,
  mapBaseBrightness: 0.055,
  baseColor: [1, 0, 0] as [number, number, number],
  markerColor: [0, 1, 0] as [number, number, number],
  glowColor: [0, 0, 0] as [number, number, number],
  markers: REGIONS.map((location) => ({ location, size: 0.034 })),
  scale: 1.823,
  offset: [197.5, 2128] as [number, number],
  context: { preserveDrawingBuffer: true },
}

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D globe;
uniform float ratio[1], dawn[1], dark[1];
out vec4 color;
const float R = 700.;
const vec2 sunrise = vec2(.225, .9744);

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 px = gl_FragCoord.xy / ratio[0];
  vec2 p = vec2(px.x - 570., px.y + 490.) / R;
  float r = length(p), high = (r - 1.) * R, night = dark[0];
  float along = acos(clamp(dot(p / r, sunrise), -1., 1.));
  float up = smoothstep(0., 1., dawn[0]);

  // The sun starts behind the planet, clears the limb, then turns to face us.
  float turn = mix(.16, 1.32, up * up);
  vec3 sun = vec3(sunrise * sin(turn), -cos(turn));

  float reach = mix(.2, 1.5, up);
  float lit = exp(-along * along / (reach * reach));
  float thin = exp(-max(high, 0.) / mix(5., 9., up));
  float haze = exp(-max(high, 0.) / mix(26., 62., up));
  vec3 ember = mix(vec3(1., .36, .1), vec3(1., .74, .48), smoothstep(.0, .7, up));
  vec3 blue = vec3(.16, .46, 1.);
  vec3 band = mix(mix(ember, vec3(1., .8, .62), lit * .6), blue, smoothstep(1., mix(26., 9., up), high));

  vec3 air = band * thin * (.10 + 1.25 * lit) + mix(band, blue, .55) * haze * (.045 + .42 * lit);
  vec2 from = (p - sunrise * (1. + mix(-9., 12., up) / R)) * R;
  float d = length(from);
  float flare = exp(-pow(max(high, 0.) / 16., 1.2)) * exp(-along * along * mix(160., 26., up));
  vec3 glow = mix(ember, vec3(1., .93, .84), .35) * (mix(.95, .8, up) / (1. + d * d / mix(420., 150., up)) + .22 * exp(-d / 90.)) + vec3(1., .82, .66) * flare * .75;
  glow *= mix(.62, 1., up);

  vec3 space = vec3(.012, .014, .022);
  vec2 cell = floor(px / 9.), spot = vec2(hash(cell + 3.), hash(cell + 5.)) * .6 + .2;
  float size = pow(hash(cell + 7.), 6.);
  float star = step(.9, hash(cell)) * (.25 + size) * smoothstep(.55 + .6 * size, 0., length(fract(px / 9.) - spot) * 9.);
  vec3 darkSky = space + star * .9 * (1. - up * .8) + air + glow;

  // On paper the air tints the white page instead of adding light to black.
  vec3 day = mix(vec3(.985, .99, 1.), vec3(1.), smoothstep(0., 260., high));
  float tint = clamp(haze * (.34 + .5 * lit) + .2 * exp(-high / 170.) * (.4 + up), 0., 1.);
  vec3 lightSky = mix(day, mix(vec3(.62, .76, 1.), vec3(.38, .64, 1.), up), tint);
  lightSky = mix(lightSky, mix(vec3(1., .62, .38), vec3(1., .86, .66), up), clamp(thin * lit * .9 + exp(-d / mix(70., 110., up)) * .62, 0., 1.));
  lightSky = mix(lightSky, vec3(1.), clamp(1.6 / (1. + d * d / 300.) + flare * .6, 0., 1.));
  vec3 sky = mix(lightSky, darkSky, night);
  sky += smoothstep(12., 6., d) * up;

  vec3 n = vec3(p, sqrt(max(1. - r * r, 0.)));
  vec4 data = texture(globe, vec2(px.x / 960., px.y / 250.));
  float land = clamp((data.r - .1) / .9, 0., 1.) * (1. - data.g), node = data.g;
  float ndl = dot(n, sun);
  float sunlit = smoothstep(-.06, .62, ndl), dusk = exp(-pow((ndl - .02) / .1, 2.));
  float rim = pow(1. - n.z, 3.);

  vec3 sea = mix(mix(vec3(.05, .08, .16), vec3(.014, .02, .038), night), mix(vec3(.07, .30, .76), vec3(.02, .12, .34), night), sunlit);
  vec3 soil = mix(mix(vec3(.24, .31, .46), vec3(.10, .125, .18), night), vec3(.86, .94, 1.), sunlit);
  vec3 ground = mix(sea, soil, land * mix(.8, .92, sunlit));
  ground += ember * dusk * (.16 + .5 * land) * lit;
  ground += mix(band, vec3(.45, .7, 1.), up * .8) * rim * (.05 + 1.1 * lit) * mix(.8, 1., night) + blue * rim * .12;
  ground += vec3(1., .85, .7) * exp(-d / 46.) * .55 * mix(1., .6, up);
  vec3 half3 = normalize(sun + vec3(0, 0, 1));
  ground += vec3(1., .9, .8) * pow(max(dot(n, half3), 0.), 40.) * .16 * up * (1. - land);
  ground = mix(ground, mix(vec3(1., .68, .34), vec3(1.), up), node * mix(.75, 1., up));

  vec3 c = mix(ground, sky, smoothstep(-.6, .6, high));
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
  const observer = new IntersectionObserver((entries) => {
    cancelAnimationFrame(request)
    if (entries.at(-1)?.isIntersecting) request = requestAnimationFrame(draw)
  })
  observer.observe(canvas)
  return () => {
    cancelAnimationFrame(request)
    observer.disconnect()
    gl.deleteTexture(texture)
    gl.deleteProgram(program)
  }
}

export default function GlobeHorizon() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef(false)
  const [deployed, setDeployed] = useState(false)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    const surface = canvas.current
    const globe = stage.current?.querySelector("canvas")
    if (!surface || !globe) return
    let [dawn, speed] = [0, 0]
    return paint(surface, globe, still, (delta) => {
      const target = Number(live.current)
      speed += (7 * (target - dawn) - 5.2 * speed) * delta
      dawn = still ? target : dawn + speed * delta
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      return { dawn: [dawn], dark: [Number(dark)] }
    })
  }, [still])

  return (
    <section className="relative isolate h-[436px] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-[inset_0_0_0_1px_#0000000f] dark:bg-[#030406]">
      <div
        ref={stage}
        className="absolute inset-y-0 left-1/2 -z-10 w-[960px] -translate-x-[68%] sm:-translate-x-1/2"
      >
        <Globe
          config={DATA}
          className="top-auto bottom-0 aspect-auto h-[250px] max-w-none opacity-0"
        />
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
        />
      </div>

      <div className="pointer-events-none relative px-6 pt-9 text-neutral-950 sm:px-10 dark:text-white">
        <h2 className="max-w-[9ch] text-[34px] leading-[1.02] font-semibold tracking-[-0.045em] sm:text-[46px]">
          Deploy to every region
        </h2>
        <p className="mt-3 max-w-[30ch] text-[15px] leading-snug text-neutral-600 dark:text-white/65">
          One push puts your app within 50 ms of everyone awake.
        </p>
        <button
          type="button"
          onClick={() => {
            live.current = !deployed
            setDeployed(!deployed)
          }}
          className="pointer-events-auto mt-5 grid h-10 place-items-center rounded-full bg-neutral-950 px-5 text-sm font-medium text-white transition-[scale,background-color] duration-200 *:col-start-1 *:row-start-1 *:transition-[opacity,filter,translate] *:duration-500 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue-500 motion-safe:active:scale-[.97] dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <span
            aria-hidden={deployed}
            className={cn(
              deployed && "opacity-0 blur-[3px] motion-safe:-translate-y-2"
            )}
          >
            Deploy now
          </span>
          <span
            aria-hidden={!deployed}
            className={cn(
              !deployed && "opacity-0 blur-[3px] motion-safe:translate-y-2"
            )}
          >
            Live in 34 regions
          </span>
        </button>
      </div>
    </section>
  )
}
