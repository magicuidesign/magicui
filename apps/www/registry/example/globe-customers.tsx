"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Globe } from "@/registry/magicui/globe"

type Place = [number, number]
type Color = [number, number, number]

const CUSTOMERS: {
  name: string
  role: string
  quote: string
  at: Place
  tint: string
}[] = [
  {
    name: "Inês Duarte",
    role: "Founder, Lisbon",
    quote: "We opened in nine countries before we hired a second engineer.",
    at: [38.7, -9.1],
    tint: "from-[#ffb36b] to-[#f0506e]",
  },
  {
    name: "Tunde Bello",
    role: "Head of Product, Lagos",
    quote: "Our checkout finally feels as fast as the shop next door.",
    at: [6.5, 3.4],
    tint: "from-[#5ee0b0] to-[#0b7f86]",
  },
  {
    name: "Lena Vogt",
    role: "CTO, Berlin",
    quote: "The migration took one afternoon. We had planned a quarter.",
    at: [52.5, 13.4],
    tint: "from-[#8fe3ff] to-[#2a6df4]",
  },
  {
    name: "Deniz Kaya",
    role: "Head of Growth, Istanbul",
    quote: "We launched in Turkish and English on the same day.",
    at: [41, 29],
    tint: "from-[#ffc58a] to-[#d9482b]",
  },
  {
    name: "Mira Iyer",
    role: "Design Lead, Bengaluru",
    quote: "I sent one link on Monday. By Friday the whole team had moved.",
    at: [13, 77.6],
    tint: "from-[#c6a4ff] to-[#5a3df0]",
  },
  {
    name: "Ren Sato",
    role: "Studio Owner, Osaka",
    quote: "It is the only tool we pay for that nobody complains about.",
    at: [34.7, 135.5],
    tint: "from-[#ffd36e] to-[#ef7d1a]",
  },
  {
    name: "Ana Torres",
    role: "Operations, Bogotá",
    quote: "Month end took us four days. Now it takes one coffee.",
    at: [4.7, -74.1],
    tint: "from-[#7cc7ff] to-[#1d5fe0]",
  },
  {
    name: "Jo Miller",
    role: "Engineer, Denver",
    quote: "I deleted three services and a pager. Best week of the year.",
    at: [39.7, -105],
    tint: "from-[#ff9fc0] to-[#c0338f]",
  },
]

const RAD = Math.PI / 180

// The globe is drawn as data: red is land. The shader lights it.
const DATA = {
  width: 0,
  height: 0,
  devicePixelRatio: 2,
  phi: 0,
  theta: 0,
  dark: 1,
  diffuse: 0,
  mapSamples: 30000,
  mapBrightness: 1,
  baseColor: [1, 0, 0] as Color,
  markerColor: [0, 1, 0] as Color,
  glowColor: [0, 0, 0] as Color,
  markers: [],
  scale: 1.25,
  context: { preserveDrawingBuffer: true },
}

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D globe;
uniform float dark[1], ratio[1], ball[3];
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 px = gl_FragCoord.xy / ratio[0];
  float night = dark[0], R = ball[2];
  vec2 p = (px - vec2(ball[0], ball[1])) / R;
  float r = length(p), high = (r - 1.) * R;
  float lean = p.x / max(r, .001);

  // Dawn comes up behind the top of the limb.
  float lit = exp(-pow((lean + .05) / .62, 2.));
  float thin = exp(-max(high, 0.) / 7.), haze = exp(-max(high, 0.) / 46.);
  vec3 ember = vec3(1., .60, .32), blue = vec3(.20, .50, 1.);
  vec3 band = mix(vec3(1., .82, .64), blue, smoothstep(0., 20., high));
  vec2 cell = floor(px / 10.), spot = .2 + .6 * vec2(hash(cell + 3.), hash(cell + 5.));
  float mag = pow(hash(cell + 7.), 6.);
  float star = step(.9, hash(cell)) * (.2 + mag) * smoothstep(.5 + .6 * mag, 0., length(fract(px / 10.) - spot) * 10.);
  vec3 darkSky = vec3(.010, .012, .020) + star * .7 * (1. - haze) + band * thin * (.12 + 1.05 * lit) + mix(band, blue, .6) * haze * (.05 + .42 * lit);
  vec3 lightSky = mix(vec3(.988, .992, 1.), mix(vec3(.60, .77, 1.), vec3(1., .80, .62), lit * thin), clamp(haze * (.30 + .45 * lit) + thin * lit * .5, 0., 1.));
  vec3 sky = mix(lightSky, darkSky, night);

  vec3 n = vec3(p / max(r, 1.), sqrt(max(1. - r * r, 0.)));
  float rim = pow(1. - n.z, 3.), day = smoothstep(.25, 1., n.y) * mix(.55, 1., lit);
  float land = smoothstep(.10, .55, texture(globe, p * .5 + .5).r);
  vec3 sea = mix(mix(vec3(.08, .24, .62), vec3(.16, .46, .96), day), mix(vec3(.008, .018, .050), vec3(.022, .115, .34), day), night);
  vec3 soil = mix(mix(vec3(.55, .70, .98), vec3(.95, .98, 1.), day), mix(vec3(.10, .17, .32), vec3(.62, .80, 1.), day), night);
  vec3 ground = mix(sea, soil, land * .88);
  ground += mix(ember, vec3(.55, .76, 1.), .45) * rim * (.12 + .9 * lit);
  vec3 c = mix(ground, sky, smoothstep(-.7, .7, high));
  color = vec4(c + (hash(gl_FragCoord.xy) - .5) / 128., 1);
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

export default function GlobeCustomers() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const pins = useRef<(HTMLButtonElement | null)[]>([])
  const view = useRef({ phi: [4.4, 0], theta: [0, 0], picked: 0 })
  const still = useReducedMotion() ?? false
  const [picked, setPicked] = useState(0)
  const customer = CUSTOMERS[picked]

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
    return paint(surface, globe, (delta) => {
      const { current } = view
      const [phi, theta] = aim(CUSTOMERS[current.picked].at, 0, 0.78)
      const turn = nearest(phi, current.phi[0])
      if (still) {
        current.phi = [turn, 0]
        current.theta = [theta, 0]
      } else {
        spring(current.phi, turn, delta, 11)
        spring(current.theta, theta, delta, 11)
      }

      const { offsetLeft, offsetTop, offsetWidth: box } = frame
      const radius = box / 2
      const [x, y] = [offsetLeft + radius, offsetTop + radius]
      for (const [index, pin] of pins.current.entries()) {
        if (!pin) continue
        const at = locate(CUSTOMERS[index].at)
        const [left, up, near] = project(at, current.phi[0], current.theta[0])
        const size = Math.min(Math.max(near * 2.4 + 0.25, 0), 1)
        pin.style.translate = `${x + left * radius}px ${y - up * radius}px`
        pin.style.opacity = `${size}`
        pin.style.pointerEvents = size > 0.4 ? "auto" : "none"
        pin.style.setProperty("--near", `${0.5 + size * 0.5}`)
      }
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      return {
        dark: [Number(dark)],
        ball: [x, surface.clientHeight - y, radius],
      }
    })
  }, [still])

  const pick = (index: number) => {
    view.current.picked = index
    setPicked(index)
  }

  return (
    <section className="@container relative isolate h-[436px] w-full max-w-4xl overflow-clip rounded-2xl bg-[#fafcff] shadow-[inset_0_0_0_1px_#0000000f] dark:bg-[#030406]">
      <div
        ref={stage}
        className="absolute top-[238px] left-[calc(50%-300px)] size-[600px] @xl:top-[214px] @xl:left-[calc(50%-420px)] @xl:size-[840px]"
      >
        <Globe
          config={config}
          className="inset-0 m-auto size-1/2 max-w-none scale-200 opacity-0"
        />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
      />

      <div
        aria-live="polite"
        className="relative grid justify-items-center px-6 pt-8 text-center text-neutral-950 @xl:pt-9 dark:text-white"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.figure
            key={picked}
            initial={{ opacity: 0, filter: "blur(4px)", y: still ? 0 : 10 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            exit={{ opacity: 0, filter: "blur(4px)", y: still ? 0 : -10 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          >
            <blockquote className="max-w-[23ch] text-[25px] leading-[1.12] font-semibold tracking-[-0.035em] text-balance @xl:text-[33px]">
              {customer.quote}
            </blockquote>
            <figcaption className="mt-3 text-[15px] leading-snug text-neutral-600 dark:text-white/65">
              <span className="font-medium text-neutral-950 dark:text-white">
                {customer.name}
              </span>
              <br />
              {customer.role}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      {CUSTOMERS.map(({ name, tint }, index) => (
        <button
          key={name}
          ref={(pin) => {
            pins.current[index] = pin
          }}
          type="button"
          aria-label={`Read what ${name} says`}
          aria-pressed={index === picked}
          onClick={() => pick(index)}
          className="group absolute -top-6 -left-6 grid size-12 place-items-center rounded-full opacity-0 focus-visible:outline-none"
        >
          <span
            className={cn(
              "grid size-9 scale-(--near) place-items-center rounded-full bg-linear-to-br text-[13px] font-semibold text-white shadow-[0_0_0_2px_#fff,0_8px_20px_-6px_#001a4d99] transition-[width,height,font-size] duration-500 ease-[cubic-bezier(.23,1,.32,1)] group-hover:size-10 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-blue-500 group-aria-pressed:size-14 group-aria-pressed:text-lg",
              tint
            )}
          >
            {name
              .split(" ")
              .map((word) => word[0])
              .join("")}
          </span>
        </button>
      ))}

      <div className="absolute inset-x-4 bottom-4 flex justify-between @xl:inset-x-6 @xl:bottom-6">
        {[
          { label: "Previous customer", step: -1, path: "m10 3-5 5 5 5" },
          { label: "Next customer", step: 1, path: "m6 3 5 5-5 5" },
        ].map(({ label, step, path }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={() =>
              pick((picked + step + CUSTOMERS.length) % CUSTOMERS.length)
            }
            className="grid size-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur-md transition-[scale,background-color] duration-200 hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-safe:active:scale-[.97]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="size-4 stroke-current stroke-2"
            >
              <path d={path} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
    </section>
  )
}
