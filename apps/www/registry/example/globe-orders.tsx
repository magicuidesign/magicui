"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Globe } from "@/registry/magicui/globe"

type Place = [number, number]
type Color = [number, number, number]

const CITIES: [string, ...Place][] = [
  ["New York", 40.7, -74],
  ["Los Angeles", 34, -118.2],
  ["Chicago", 41.9, -87.6],
  ["Toronto", 43.7, -79.4],
  ["Mexico City", 19.4, -99.1],
  ["Miami", 25.8, -80.2],
  ["Bogotá", 4.7, -74.1],
  ["Lima", -12, -77],
  ["São Paulo", -23.6, -46.6],
  ["Buenos Aires", -34.6, -58.4],
  ["London", 51.5, -0.1],
  ["Paris", 48.9, 2.3],
  ["Madrid", 40.4, -3.7],
  ["Berlin", 52.5, 13.4],
  ["Stockholm", 59.3, 18.1],
  ["Istanbul", 41, 29],
  ["Cairo", 30, 31.2],
  ["Lagos", 6.5, 3.4],
  ["Nairobi", -1.3, 36.8],
  ["Cape Town", -33.9, 18.4],
  ["Dubai", 25.2, 55.3],
  ["Mumbai", 19.1, 72.9],
  ["Delhi", 28.6, 77.2],
  ["Bangkok", 13.8, 100.5],
  ["Singapore", 1.35, 103.8],
  ["Jakarta", -6.2, 106.8],
  ["Hong Kong", 22.3, 114.2],
  ["Shanghai", 31.2, 121.5],
  ["Seoul", 37.6, 127],
  ["Tokyo", 35.7, 139.7],
  ["Manila", 14.6, 121],
  ["Sydney", -33.9, 151.2],
]
const PRODUCTS: [string, number][] = [
  ["Field jacket", 184],
  ["Canvas tote", 42],
  ["Wool beanie", 36],
  ["Trail runner", 148],
  ["Linen shirt", 88],
  ["Desk lamp", 126],
]

const RAD = Math.PI / 180
const SLOTS = 18
const SPIN = 0.09

// The globe is drawn as data: red is land, green is cities. The shader lights it.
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
  markers: CITIES.map(([, lat, lng]) => ({
    location: [lat, lng] as Place,
    size: 0.05,
  })),
  scale: 1.25,
  context: { preserveDrawingBuffer: true },
}

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D globe;
uniform float sale[72], view[2], on[1], dark[1], ratio[1], ball[3];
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

void main() {
  vec2 px = gl_FragCoord.xy / ratio[0];
  float night = dark[0], up = on[0], R = ball[2];
  vec2 p = (px - vec2(ball[0], ball[1])) / R;
  float r = length(p), high = (r - 1.) * R;

  float side = smoothstep(-.9, 1., dot(p / max(r, .001), vec2(-.55, .83)));
  float thin = exp(-max(high, 0.) / 9.) * side, haze = exp(-max(high, 0.) / 60.) * side;
  vec3 page = mix(vec3(.965, .972, .985), vec3(.012, .014, .022), night);
  vec3 air = mix(vec3(.30, .50, 1.), vec3(1., .56, .24), up * .75);
  vec3 c = mix(page, mix(mix(vec3(.62, .75, 1.), vec3(1., .80, .60), up * .8), air, night), thin * mix(.75, .7, night) + haze * mix(.38, .17, night));

  if (r < 1.01) {
    vec3 n = vec3(p / max(r, 1.), sqrt(max(1. - r * r, 0.))), m = world(n);
    float land = coast(p, m), rim = pow(1. - n.z, 3.);
    vec3 sea = mix(vec3(.030, .050, .115), vec3(.008, .013, .030), night);
    vec3 soil = mix(vec3(.085, .12, .22), vec3(.032, .044, .080), night);
    vec3 ground = mix(sea, soil, land * (.65 + .7 * fbm(m * 8.)));

    // Streets: dense near the marked cities, sparse in the country.
    float city = textureLod(globe, p * .5 + .5, 2.5).g;
    float glow = textureLod(globe, p * .5 + .5, 5.).g;
    float grain = pow(noise(m * 95.), 3.) * noise(m * 41. + 5.) * 4.;
    float town = land * smoothstep(.50, .78, fbm(m * 6.5 + 20.));
    vec3 lamp = mix(vec3(1., .74, .42), vec3(1., .84, .58), up);
    ground += lamp * grain * (town * .85 + glow * 5. * max(land, .25)) * mix(1., 1.5, up);
    ground += lamp * city * city * .75 + vec3(1., .5, .18) * glow * mix(.18, .5, up);
    ground += air * rim * side * mix(1., .85, night);
    c = mix(ground, c, smoothstep(-.7, .7, high));
  }

  // Each sale is a flash, a ring on the ground and a column of light.
  vec3 light = vec3(0);
  for (int i = 0; i < 18; i++) {
    vec4 s = vec4(sale[i * 4], sale[i * 4 + 1], sale[i * 4 + 2], sale[i * 4 + 3]);
    if (s.w > 2.4 || s.z < -.05) continue;
    float fade = exp(-s.w * 1.9) * smoothstep(0., .07, s.w) * smoothstep(-.05, .2, s.z);
    vec2 q = p - s.xy;
    if (r < 1.) {
      float a = distance(vec3(p, sqrt(1. - r * r)), s.xyz), ring = a - .30 * (1. - exp(-s.w * 2.2));
      light += vec3(1., .60, .26) * (exp(-ring * ring / .00006) * .75 + exp(-a / .055) * .8) * fade;
    }
    float tall = .30 * (1. - exp(-s.w * 7.)) * (.35 + length(s.xy));
    vec2 way = s.xy / max(length(s.xy), .001);
    float along = clamp(dot(q, way), 0., tall), off = length(q - way * along);
    float col = along / max(tall, .001);
    light += mix(vec3(1., .93, .78), vec3(1., .52, .20), col) * (exp(-off * off / .000018) + .22 * exp(-off / .014)) * (1. - col * .92) * fade * 1.5;
  }
  vec3 bright = 1. - exp(-light * 1.4);
  float amount = max(bright.r, max(bright.g, bright.b));
  float over = smoothstep(-1., 1., high) * (1. - night);
  c = mix(c + bright, mix(c, vec3(1., .55, .20), amount), over);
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

type Sale = { id: number; city: string; product: string; price: number }

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

export default function GlobeOrders() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const view = useRef({ phi: 3.25, theta: 0.42, busy: false })
  const flashes = useRef<{ at: number[]; age: number }[]>([])
  const still = useReducedMotion() ?? false
  const [busy, setBusy] = useState(false)
  const [total, setTotal] = useState(48_214)
  const [sales, setSales] = useState<Sale[]>([
    { id: 2, city: "Lisbon", product: "Linen shirt", price: 88 },
    { id: 1, city: "Osaka", product: "Desk lamp", price: 126 },
    { id: 0, city: "Denver", product: "Trail runner", price: 148 },
  ])

  const config = useMemo(
    () => ({
      ...DATA,
      onRender: (state: Record<string, number>) => {
        state.phi = view.current.phi
        state.theta = view.current.theta
      },
    }),
    []
  )

  useEffect(() => {
    const surface = canvas.current
    const frame = stage.current
    const globe = frame?.querySelector("canvas")
    if (!surface || !frame || !globe) return
    let on = 0
    return paint(surface, globe, (delta) => {
      const { current } = view
      on += (Number(current.busy) - on) * (still ? 1 : 1 - Math.exp(-delta * 3))
      if (!still) current.phi += delta * SPIN
      const sale = flashes.current.flatMap((flash) => {
        flash.age += delta
        return [...project(flash.at, current.phi, current.theta), flash.age]
      })
      while (sale.length < SLOTS * 4) sale.push(0, 0, -1, 9)
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      const { offsetLeft: x, offsetTop: y, offsetWidth: box } = frame
      return {
        sale,
        view: [current.phi, current.theta],
        on: [on],
        dark: [Number(dark)],
        ball: [x + box / 2, surface.clientHeight - y - box / 2, box / 2],
      }
    })
  }, [still])

  useEffect(() => {
    view.current.busy = busy
    let id = Date.now()
    const timer = setInterval(
      () => {
        // Sell in a city that faces you, so every flash is seen.
        const { phi, theta } = view.current
        const facing = CITIES.filter(
          ([, lat, lng]) => project(locate([lat, lng]), phi, theta)[2] > 0.25
        )
        const [city, lat, lng] =
          facing[Math.floor(Math.random() * facing.length)] ?? CITIES[0]
        const [product, price] =
          PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)]
        flashes.current = [
          { at: locate([lat, lng]), age: 0 },
          ...flashes.current,
        ].slice(0, SLOTS)
        id += 1
        setTotal((sum) => sum + price * (busy ? 7 : 1))
        // In a rush, list one sale in four, so people can still read it.
        if (busy && id % 4) return
        setSales((list) => [{ id, city, product, price }, ...list].slice(0, 3))
      },
      busy ? 190 : 1300
    )
    return () => clearInterval(timer)
  }, [busy])

  return (
    <section className="@container relative isolate h-[436px] w-full max-w-4xl overflow-clip rounded-2xl bg-[#f6f8fb] shadow-[inset_0_0_0_1px_#0000000f] dark:bg-[#030406]">
      <div
        ref={stage}
        className="absolute top-[236px] left-[calc(50%-190px)] size-[420px] @xl:top-[-40px] @xl:right-[-218px] @xl:left-auto @xl:size-[530px]"
      >
        <Globe config={config} className="max-w-none opacity-0" />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
      />

      <div className="relative px-6 pt-8 text-neutral-950 @xl:px-10 @xl:pt-10 dark:text-white">
        <h2 className="text-[15px] text-neutral-600 dark:text-white/65">
          Sold in the last hour
        </h2>
        <p className="mt-1 text-[40px] leading-none font-semibold tracking-[-0.045em] tabular-nums @xl:text-[52px]">
          {money.format(total)}
        </p>
        <button
          type="button"
          onClick={() => setBusy(!busy)}
          className="mt-5 grid h-10 place-items-center rounded-full bg-neutral-950 px-5 text-sm font-medium text-white transition-[scale,background-color] duration-200 *:col-start-1 *:row-start-1 *:transition-[opacity,filter,translate] *:duration-500 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue-500 motion-safe:active:scale-[.97] dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <span
            aria-hidden={busy}
            className={cn(
              busy && "opacity-0 blur-[3px] motion-safe:-translate-y-2"
            )}
          >
            Start the sale
          </span>
          <span
            aria-hidden={!busy}
            className={cn(
              !busy && "opacity-0 blur-[3px] motion-safe:translate-y-2"
            )}
          >
            End the sale
          </span>
        </button>
        <ul className="mt-9 hidden w-[190px] mask-b-from-40% @xl:block">
          <AnimatePresence initial={false} mode="popLayout">
            {sales.map(({ id, city, product, price }) => (
              <motion.li
                key={id}
                layout={!still}
                initial={{ opacity: 0, y: still ? 0 : -14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                transition={{ type: "spring", duration: 0.45, bounce: 0 }}
                className="flex items-baseline justify-between py-2 text-sm"
              >
                <span>
                  {product}
                  <span className="block text-[13px] text-neutral-500 dark:text-white/50">
                    {city}
                  </span>
                </span>
                <span className="tabular-nums">{money.format(price)}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  )
}
