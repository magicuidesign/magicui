"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Globe } from "@/registry/magicui/globe"

type Place = [number, number]
type Color = [number, number, number]

// The sun is where it stands when you land.
const CITIES: {
  name: string
  price: string
  trip: string
  at: Place
  sun: Color
}[] = [
  {
    name: "Lisbon",
    price: "$420",
    trip: "Land at 6:40 PM",
    at: [38.7, -9.1],
    sun: [-0.93, 0.18, 0.05],
  },
  {
    name: "Cape Town",
    price: "$890",
    trip: "Land at 11:15 AM",
    at: [-33.9, 18.4],
    sun: [-0.35, 0.5, 0.8],
  },
  {
    name: "Tokyo",
    price: "$740",
    trip: "Land at 9:05 PM",
    at: [35.7, 139.7],
    sun: [-0.66, 0.5, -0.56],
  },
  {
    name: "Mexico City",
    price: "$310",
    trip: "Land at 8:20 AM",
    at: [19.4, -99.1],
    sun: [0.24, 0.46, 0.84],
  },
]
const LIGHTS: Place[] = [
  [35.7, 139.7],
  [34.7, 135.5],
  [33.6, 130.4],
  [43.1, 141.4],
  [37.6, 127],
  [35.2, 129],
  [39.9, 116.4],
  [31.2, 121.5],
  [22.3, 114.2],
  [25, 121.5],
  [14.6, 121],
  [13.8, 100.5],
  [1.35, 103.8],
  [28.6, 77.2],
  [38.7, -9.1],
  [40.4, -3.7],
  [41.4, 2.2],
  [48.9, 2.3],
  [51.5, -0.1],
  [52.5, 13.4],
  [41.9, 12.5],
  [30, 31.2],
  [6.5, 3.4],
  [40.7, -74],
  [34, -118.2],
  [19.4, -99.1],
]

const RAD = Math.PI / 180

// The globe is drawn as data: red is land, green is city lights. The shader lights it.
const DATA = {
  width: 0,
  height: 0,
  devicePixelRatio: 2,
  phi: 0,
  theta: 0,
  dark: 1,
  diffuse: 0,
  mapSamples: 110000,
  mapBrightness: 1,
  baseColor: [1, 0, 0] as Color,
  markerColor: [0, 1, 0] as Color,
  glowColor: [0, 0, 0] as Color,
  markers: LIGHTS.map((location) => ({ location, size: 0.045 })),
  scale: 1.25,
  context: { preserveDrawingBuffer: true },
}

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D globe;
uniform float time[1], sun[3], view[2], dark[1], ratio[1], ball[3];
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
// From the screen to the globe's own axes, so that light and weather turn with it.
vec3 world(vec3 l) {
  float c = cos(view[1]), d = cos(view[0]), e = sin(view[1]), f = sin(view[0]);
  return l * mat3(d, f * e, -f * c, 0, c, e, f, -d * e, d * c);
}
float coast(vec2 p, vec3 m) {
  // The map has a gap one pixel wide at longitude 0. Read next to it.
  if (m.x > 0. && abs(m.z) < .02) p.x -= .04;
  float sum = 0.;
  for (int i = 0; i < 6; i++) sum += textureLod(globe, p * .5 + .5 + .0035 * vec2(cos(float(i) * 1.047), sin(float(i) * 1.047)), 2.).r;
  return smoothstep(.22, .5, sum / 6.);
}
float clouds(vec3 m) {
  float warp = fbm(m * 2.4 + 3.);
  return smoothstep(.49, .84, fbm(m * vec3(3.4, 5., 3.4) + warp * 2. + vec3(time[0] * .02, 11., 0)));
}

void main() {
  vec2 px = gl_FragCoord.xy / ratio[0];
  float night = dark[0], R = ball[2];
  vec2 p = (px - vec2(ball[0], ball[1])) / R;
  float r = length(p), high = (r - 1.) * R;
  vec3 s = normalize(vec3(sun[0], sun[1], sun[2]));

  // Low sun is warm, high sun is white.
  float low = smoothstep(.75, .05, abs(s.z));
  float facing = dot(p / max(r, .001), s.xy);
  float thin = exp(-max(high, 0.) / 10.) * smoothstep(-.35, .8, facing), haze = exp(-max(high, 0.) / 60.) * smoothstep(-.6, 1., facing);
  vec3 page = mix(vec3(.960, .972, .988), vec3(.010, .013, .020), night);
  vec3 glow = mix(mix(vec3(.45, .68, 1.), vec3(.18, .45, 1.), night), vec3(1., .62, .34), low * thin * .6);
  vec3 outside = mix(page, mix(vec3(.72, .80, .92), vec3(.05, .09, .18), night), exp(-max(high, 0.) / 12.) * .35 * (1. - thin));
  outside = mix(outside, glow, clamp(thin * .72 + haze * mix(.30, .17, night), 0., 1.));
  vec3 c = outside;

  if (r < 1.01) {
    vec3 n = vec3(p / max(r, 1.), sqrt(max(1. - r * r, 0.))), m = world(n);
    float land = coast(p, m), ndl = dot(n, s), lit = smoothstep(-.10, .55, ndl);
    float grain = fbm(m * 8.);
    float dry = smoothstep(.30, .74, grain + .22 * (1. - smoothstep(.0, .28, abs(abs(m.y) - .38))));
    vec3 sea = mix(vec3(.010, .080, .24), vec3(.03, .24, .48), smoothstep(.25, .75, grain) * .5 + .12);
    vec3 soil = mix(mix(vec3(.12, .22, .12), vec3(.50, .42, .28), dry), vec3(.85), smoothstep(.86, .95, abs(m.y)));
    vec3 ground = mix(sea, soil, land);
    ground += mix(vec3(1., .94, .82), vec3(1., .62, .34), low) * pow(max(dot(n, normalize(s + vec3(0, 0, 1))), 0.), 30.) * .38 * (1. - land);
    float cover = clouds(m), toward = clouds(world(normalize(n + s * .022)));
    ground *= 1. - .5 * toward;
    vec3 white = mix(vec3(.38, .48, .68), vec3(1.), clamp(.72 + (cover - toward) * 1.2, 0., 1.05));
    vec3 day = mix(ground, white, cover * .95) * mix(vec3(1.), vec3(1.12, .86, .66), low * (1. - smoothstep(.1, .7, ndl)));
    day += vec3(1., .40, .14) * exp(-pow((ndl - .05) / .12, 2.)) * (.05 + .32 * cover) * low;

    float city = textureLod(globe, p * .5 + .5, 2.5).g, spread = textureLod(globe, p * .5 + .5, 5.).g;
    float streets = pow(noise(m * 95.), 3.) * noise(m * 41. + 5.) * 4.4;
    vec3 lamps = vec3(1., .76, .44) * (streets * (land * smoothstep(.5, .78, fbm(m * 6.5 + 20.)) * .7 + spread * 6. * max(land, .2)) + city * city * .8) + vec3(1., .5, .18) * spread * .5;
    lamps *= 1. - smoothstep(.80, .88, abs(m.y));
    vec3 dusk = mix(ground, white, cover * .8) * mix(vec3(.13, .17, .28), vec3(.085, .115, .20), night) + lamps * (1. - cover * .5);
    c = mix(dusk, day * 1.1, lit);
    c += glow * pow(1. - n.z, 2.8) * (.12 + .85 * smoothstep(-.3, .6, ndl));
    c = mix(c, outside, smoothstep(-.7, .7, high));
  }
  color = vec4(c + (hash(vec3(gl_FragCoord.xy, 1.)) - .5) / 128., 1);
}`

/** A place on the globe, in the globe's own axes. */
function locate([lat, lng]: Place) {
  const [up, turn] = [lat * RAD, lng * RAD - Math.PI]
  return [
    -Math.cos(up) * Math.cos(turn),
    Math.sin(up),
    Math.cos(up) * Math.sin(turn),
  ]
}

/** Where that point is on the disc. x and y go from -1 to 1, and z points at you. */
function project([x, y, z]: number[], phi: number, theta: number) {
  const [c, d] = [Math.cos(theta), Math.cos(phi)]
  const [e, f] = [Math.sin(theta), Math.sin(phi)]
  return [
    d * x + f * z,
    f * e * x + c * y - d * e * z,
    -f * c * x + e * y + d * c * z,
  ]
}

/** The turn and tilt that bring a place to x, y on the disc. */
function aim([lat, lng]: Place, x: number, y: number) {
  const side = Math.asin(x / Math.max(Math.cos(lat * RAD), 0.5))
  return [1.5 * Math.PI - lng * RAD + side, lat * RAD - Math.asin(y)]
}

/** Moves a value and its speed one step toward a target, without overshoot. */
function spring(state: number[], target: number, delta: number, force = 13) {
  state[1] +=
    (force * (target - state[0]) - 2 * Math.sqrt(force) * state[1]) * delta
  state[0] += state[1] * delta
}

/** The short way round to an angle. */
function nearest(angle: number, from: number) {
  const turn = 2 * Math.PI
  return angle - turn * Math.round((angle - from) / turn)
}

/** Runs `fragment` on `canvas`, with the live globe as its texture. */
function paint(
  canvas: HTMLCanvasElement,
  globe: HTMLCanvasElement,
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

  const ratio = Math.min(Math.max(devicePixelRatio, 1), 1.75)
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
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, globe)
    gl.generateMipmap(gl.TEXTURE_2D)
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

export default function GlobeDestinations() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const view = useRef({
    phi: [4.6, 0],
    theta: [0.4, 0],
    sun: CITIES[0].sun.map((axis) => [axis, 0]),
    city: 0,
  })
  const still = useReducedMotion() ?? false
  const [picked, setPicked] = useState(0)

  const config = useMemo(
    () => ({
      ...DATA,
      onRender: (state: Record<string, number>) => {
        state.phi = view.current.phi[0]
        state.theta = view.current.theta[0]
      },
    }),
    []
  )

  useEffect(() => {
    const surface = canvas.current
    const frame = stage.current
    const globe = frame?.querySelector("canvas")
    if (!surface || !frame || !globe) return
    let time = 20
    return paint(surface, globe, (delta) => {
      const { current } = view
      const { at, sun } = CITIES[current.city]
      const wide = surface.clientWidth >= 576
      const [phi, theta] = aim(at, wide ? -0.36 : 0, wide ? 0.12 : 0.5)
      const turn = nearest(phi, current.phi[0])
      if (still) {
        current.phi = [turn, 0]
        current.theta = [theta, 0]
        current.sun = sun.map((axis) => [axis, 0])
      } else {
        time += delta
        spring(current.phi, turn, delta, 9)
        spring(current.theta, theta, delta, 9)
        for (const [axis, state] of current.sun.entries()) {
          spring(state, sun[axis], delta, 7)
        }
      }
      const angles = [current.phi[0], current.theta[0]] as const

      // The planet drops back while it turns, and comes close when it lands.
      const away = Math.hypot(turn - angles[0], theta - angles[1])
      const { offsetLeft, offsetTop, offsetWidth: box } = frame
      const radius = (box / 2) * (1 - 0.13 * (1 - Math.exp(-away * 1.6)))
      const [x, y] = [offsetLeft + box / 2, offsetTop + box / 2]
      const spot = project(locate(at), ...angles)
      if (pin.current) {
        pin.current.style.translate = `${x + spot[0] * radius}px ${y - spot[1] * radius}px`
        pin.current.dataset.shown = `${away < 0.12}`
      }
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      return {
        time: [time],
        sun: current.sun.map(([axis]) => axis),
        view: [...angles],
        dark: [Number(dark)],
        ball: [x, surface.clientHeight - y, radius],
      }
    })
  }, [still])

  return (
    <section className="@container relative isolate h-[436px] w-full max-w-4xl overflow-clip rounded-2xl bg-[#f5f8fc] shadow-[inset_0_0_0_1px_#0000000f] dark:bg-[#030406]">
      <div
        ref={stage}
        className="absolute top-[248px] left-[calc(50%-190px)] size-[380px] @xl:top-[-22px] @xl:right-[-186px] @xl:left-auto @xl:size-[500px]"
      >
        <Globe config={config} className="max-w-none opacity-0" />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
      />
      <div
        ref={pin}
        className="group pointer-events-none absolute top-0 left-0 text-white"
      >
        <span className="absolute -top-1.5 -left-1.5 size-3 rounded-full bg-white opacity-0 shadow-[0_0_0_5px_#ffffff40,0_2px_8px_#0006] transition-[opacity,scale] duration-300 group-data-[shown=true]:opacity-100 motion-safe:scale-50 motion-safe:group-data-[shown=true]:scale-100" />
        <span className="absolute top-4 left-0 -translate-x-1/2 rounded-full bg-neutral-950/75 px-3 py-1.5 text-[13px] leading-none font-medium whitespace-nowrap opacity-0 transition-opacity duration-300 group-data-[shown=true]:opacity-100">
          {CITIES[picked].trip}
        </span>
      </div>

      <div className="relative px-6 pt-8 text-neutral-950 @xl:w-[300px] @xl:px-10 @xl:pt-10 dark:text-white">
        <h2 className="text-[34px] leading-[1.02] font-semibold tracking-[-0.045em] @xl:max-w-[7ch] @xl:text-[46px]">
          Where to next?
        </h2>
        <ul className="-mx-3 mt-3 @xl:mt-6">
          {CITIES.map(({ name, price }, index) => (
            <li key={name}>
              <button
                type="button"
                aria-pressed={index === picked}
                onClick={() => {
                  view.current.city = index
                  setPicked(index)
                }}
                className={cn(
                  "flex h-9 w-full items-center justify-between rounded-lg px-3 text-[15px] text-neutral-500 transition-colors duration-200 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-blue-500 @xl:h-10 dark:text-white/50 dark:hover:text-white",
                  index === picked &&
                    "bg-neutral-950/[.06] font-medium text-neutral-950 dark:bg-white/12 dark:text-white"
                )}
              >
                {name}
                <span className="tabular-nums">{price}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
