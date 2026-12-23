"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Globe } from "@/registry/magicui/globe"

type Place = [number, number]
type Color = [number, number, number]
type End = { city: string; amount: string; code: string; at: Place }

const ROUTES: {
  from: End
  to: End
  middle: Place
  lean: Place
  time: string
}[] = [
  {
    from: { city: "London", amount: "£2,400", code: "GBP", at: [51.5, -0.1] },
    to: { city: "Dubai", amount: "AED 11,800", code: "AED", at: [25.2, 55.3] },
    middle: [36, 24],
    lean: [0, 0.34],
    time: "3 seconds",
  },
  {
    from: { city: "New York", amount: "$850", code: "USD", at: [40.7, -74] },
    to: {
      city: "São Paulo",
      amount: "R$ 4,600",
      code: "BRL",
      at: [-23.6, -46.6],
    },
    middle: [8, -58],
    lean: [-0.42, 0.04],
    time: "6 seconds",
  },
  {
    from: {
      city: "Singapore",
      amount: "S$1,200",
      code: "SGD",
      at: [1.35, 103.8],
    },
    to: { city: "Tokyo", amount: "¥138,000", code: "JPY", at: [35.7, 139.7] },
    middle: [18, 121],
    lean: [-0.16, 0.34],
    time: "4 seconds",
  },
]

const RAD = Math.PI / 180
const STEPS = 48

// The globe is drawn as data: red is land. The shader lights it.
const DATA = {
  width: 0,
  height: 0,
  devicePixelRatio: 2,
  phi: 0,
  theta: 0,
  dark: 1,
  diffuse: 0,
  mapSamples: 24000,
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
uniform float ends[6], paid[1], dark[1], ratio[1], ball[3];
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// The colors of the money: cobalt, violet, pink, amber.
vec3 tone(float t) {
  vec3 c = mix(vec3(.10, .36, 1.), vec3(.46, .25, 1.), smoothstep(0., .38, t));
  c = mix(c, vec3(1., .28, .56), smoothstep(.32, .68, t));
  return mix(c, vec3(1., .66, .22), smoothstep(.66, 1., t));
}

void main() {
  vec2 px = gl_FragCoord.xy / ratio[0];
  float night = dark[0], R = ball[2];
  vec2 p = (px - vec2(ball[0], ball[1])) / R;
  float r = length(p), high = (r - 1.) * R;
  vec3 a = vec3(ends[0], ends[1], ends[2]), b = vec3(ends[3], ends[4], ends[5]);
  // How far a pixel is along the way from sender to receiver.
  vec2 way = b.xy - a.xy;
  float t = clamp(dot(p - a.xy, way) / max(dot(way, way), .01), 0., 1.);
  vec3 tint = tone(t);

  vec3 page = mix(vec3(.985, .985, .992), vec3(.020, .020, .032), night);
  float halo = exp(-max(high, 0.) / 16.), haze = exp(-max(high, 0.) / 80.);
  vec3 c = mix(page, tint, halo * mix(.30, .42, night) + haze * .13);

  vec3 n = vec3(p / max(r, 1.), sqrt(max(1. - r * r, 0.)));
  float lamp = pow(clamp(dot(n, normalize(vec3(-.4, .72, .6))) * .5 + .5, 0., 1.), 1.6), rim = pow(1. - n.z, 2.4);
  vec3 body = mix(mix(vec3(.80, .82, .93), vec3(1.), lamp), mix(vec3(.016, .014, .040), vec3(.085, .080, .17), lamp), night);
  body = mix(body, tint, rim * mix(.62, .80, night));

  // Light pools around both ends. The second one arrives with the money.
  float near = exp(-dot(n - a, n - a) * 5.), far = exp(-dot(n - b, n - b) * 5.) * paid[0];
  body = mix(mix(body, tone(0.), near * .20), tone(.9), far * .26);
  float dots = smoothstep(.08, .55, texture(globe, p * .5 + .5).r);
  vec3 ink = mix(mix(vec3(.62, .64, .78), vec3(.36, .36, .56), night), tint, clamp(.30 + near + far, 0., 1.));
  body = mix(body, ink * mix(1., 1. + .7 * (near + far), night), dots * mix(.9, .95, night));
  c = mix(body, c, smoothstep(-.7, .7, high));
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

export default function GlobePayments() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const art = useRef<SVGSVGElement>(null)
  const tags = useRef<(HTMLDivElement | null)[]>([])
  const view = useRef({ phi: [3.6, 0], theta: [0.2, 0], route: 0, sent: 0 })
  const still = useReducedMotion() ?? false
  const [route, setRoute] = useState(0)
  const { from, to, time } = ROUTES[route]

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
    const [track, line, coin] = art.current?.querySelectorAll("path") ?? []
    const fade = art.current?.querySelector("linearGradient")
    if (!surface || !frame || !globe || !fade || !coin) return
    return paint(surface, globe, (delta) => {
      const { current } = view
      const { from: start, to: end, middle, lean } = ROUTES[current.route]
      const [phi, theta] = aim(
        middle,
        lean[0],
        lean[1] + (surface.clientWidth < 576 ? 0.14 : 0)
      )
      const turn = nearest(phi, current.phi[0])
      if (still) {
        current.phi = [turn, 0]
        current.theta = [theta, 0]
        current.sent = 9
      } else {
        spring(current.phi, turn, delta)
        spring(current.theta, theta, delta)
        current.sent += delta
      }
      const angles = [current.phi[0], current.theta[0]] as const
      const [a, b] = [locate(start.at), locate(end.at)]
      const [near, far] = [project(a, ...angles), project(b, ...angles)]

      const { offsetLeft, offsetTop, offsetWidth: box } = frame
      const radius = box / 2
      const [x, y] = [offsetLeft + radius, offsetTop + radius]
      const screen = (point: number[]) =>
        [x + point[0] * radius, y - point[1] * radius] as const

      // Walk the great circle from one end to the other, and lift the middle.
      const gap = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2])
      const points = Array.from({ length: STEPS + 1 }, (_, step) => {
        const t = step / STEPS
        const lift = (1 + 1.25 * gap * t * (1 - t)) / Math.sin(gap)
        const [k, l] = [Math.sin((1 - t) * gap), Math.sin(t * gap)]
        const point = a.map((value, axis) => (value * k + b[axis] * l) * lift)
        return screen(project(point, ...angles))
          .map((value) => value.toFixed(1))
          .join(" ")
      })
      const go = Math.min(Math.max((current.sent - 0.55) / 1.15, 0), 1)
      const drawn = go * go * (3 - 2 * go)
      const beat = still ? 0 : ((current.sent - 1.9) / 2.2) % 1
      for (const shape of [track, line, coin]) {
        shape.setAttribute("d", `M${points.join("L")}`)
      }
      line.style.strokeDashoffset = `${1 - drawn}`
      line.style.opacity = drawn > 0 ? "1" : "0"
      coin.style.strokeDashoffset = `${0.08 - beat * 1.16}`
      coin.style.opacity = beat > 0 && drawn === 1 ? "1" : "0"
      const [head, tail] = [screen(near), screen(far)]
      for (const [name, value] of [
        ["x1", head[0]],
        ["y1", head[1]],
        ["x2", tail[0]],
        ["y2", tail[1]],
      ] as const) {
        fade.setAttribute(name, `${value}`)
      }
      for (const [index, spot] of [head, tail].entries()) {
        const tag = tags.current[index]
        if (!tag) continue
        const shown = index === 0 ? current.sent > 0.25 : drawn > 0.96
        tag.style.translate = `${spot[0]}px ${spot[1]}px`
        tag.dataset.shown = `${shown}`
      }

      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      return {
        ends: [...near, ...far],
        paid: [Math.min(Math.max((current.sent - 1.6) * 2, 0), 1)],
        dark: [Number(dark)],
        ball: [x, surface.clientHeight - y, radius],
      }
    })
  }, [still])

  return (
    <section className="@container relative isolate h-[436px] w-full max-w-4xl overflow-clip rounded-2xl bg-[#fbfbfd] shadow-[inset_0_0_0_1px_#0000000f] dark:bg-[#050508]">
      <div
        ref={stage}
        className="absolute top-[224px] left-[calc(50%-122px)] size-[244px] @xl:top-[36px] @xl:right-[-28px] @xl:left-auto @xl:size-[364px]"
      >
        <Globe config={config} className="max-w-none opacity-0" />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
      />
      <svg
        ref={art}
        aria-hidden="true"
        fill="none"
        strokeLinecap="round"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id="globe-payment" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1a5cff" />
            <stop offset=".38" stopColor="#7540ff" />
            <stop offset=".68" stopColor="#ff478f" />
            <stop offset="1" stopColor="#ffa838" />
          </linearGradient>
        </defs>
        <path
          className="stroke-neutral-950/10 dark:stroke-white/12"
          strokeWidth="1.5"
        />
        <path
          stroke="url(#globe-payment)"
          strokeWidth="3"
          pathLength="1"
          strokeDasharray="1 2"
        />
        <path
          className="stroke-white transition-opacity"
          strokeWidth="3"
          pathLength="1"
          strokeDasharray=".08 2"
        />
      </svg>

      {[from, to].map((end, index) => (
        <div
          key={index === 0 ? "from" : "to"}
          ref={(tag) => {
            tags.current[index] = tag
          }}
          className="group pointer-events-none absolute top-0 left-0"
        >
          <span
            className={cn(
              "absolute -top-[5px] -left-[5px] size-2.5 rounded-full border-2 border-white opacity-0 transition-opacity duration-300 group-data-[shown=true]:opacity-100",
              index === 0 ? "bg-[#1a5cff]" : "bg-[#ff9d2e]"
            )}
          />
          <span
            className={cn(
              "absolute left-0 -translate-x-1/2 rounded-full bg-white px-3 py-1.5 text-[13px] leading-none font-medium whitespace-nowrap text-neutral-950 tabular-nums opacity-0 shadow-[0_0_0_1px_#0000000f,0_6px_16px_-6px_#0000004d] transition-[opacity,scale] duration-300 ease-out group-data-[shown=true]:opacity-100 motion-safe:scale-90 motion-safe:group-data-[shown=true]:scale-100 dark:bg-[#1b1b26] dark:text-white dark:shadow-[0_0_0_1px_#ffffff1f,0_6px_16px_-6px_#000]",
              end.at[0] === Math.max(from.at[0], to.at[0])
                ? "bottom-3"
                : "top-3"
            )}
          >
            {end.amount}
          </span>
        </div>
      ))}

      <div className="pointer-events-none relative px-6 pt-8 text-neutral-950 @xl:px-10 @xl:pt-10 dark:text-white">
        <h2 className="max-w-[10ch] text-[34px] leading-[1.02] font-semibold tracking-[-0.045em] @xl:max-w-[6ch] @xl:text-[46px]">
          Pay anyone, anywhere
        </h2>
        <p
          aria-live="polite"
          className="mt-3 text-[15px] leading-snug text-balance text-neutral-600 @xl:max-w-[21ch] dark:text-white/65"
        >
          {from.city} to {to.city} in {time}.
        </p>
        <div className="pointer-events-auto mt-4 flex gap-1 @xl:mt-6 @xl:w-fit @xl:flex-col @xl:gap-1.5">
          {ROUTES.map((option, index) => (
            <button
              key={option.from.code}
              type="button"
              aria-pressed={index === route}
              onClick={() => {
                view.current.route = index
                view.current.sent = 0
                setRoute(index)
              }}
              className="h-9 flex-1 rounded-full bg-neutral-950/[.06] text-[11px] font-medium tracking-tight whitespace-nowrap transition-[scale,background-color,color] duration-200 hover:bg-neutral-950/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 aria-pressed:bg-neutral-950 aria-pressed:text-white motion-safe:active:scale-[.97] @min-[300px]:text-xs @min-[300px]:tracking-normal @xl:flex-none @xl:px-4 @xl:text-sm dark:bg-white/10 dark:hover:bg-white/15 dark:aria-pressed:bg-white dark:aria-pressed:text-neutral-950"
            >
              {option.from.code}
              <span aria-hidden="true" className="px-0.5 opacity-50 @xl:px-1.5">
                →
              </span>
              <span className="sr-only"> to </span>
              {option.to.code}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
