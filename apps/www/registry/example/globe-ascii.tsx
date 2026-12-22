"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"

import { Globe } from "@/registry/magicui/globe"

const VIEWS = [
  {
    name: "status",
    note: "34 of 34 regions up",
    rows: [
      ["uptime", "99.998%"],
      ["requests", "1.28M/s"],
      ["p50", "18 ms"],
      ["p99", "142 ms"],
    ],
  },
  {
    name: "traffic",
    note: "1.28M requests a second",
    rows: [
      ["us-east", "412k/s"],
      ["eu-west", "338k/s"],
      ["ap-south", "297k/s"],
      ["sa-east", "104k/s"],
    ],
  },
  {
    name: "errors",
    note: "2 regions over budget",
    rows: [
      ["sa-east", "0.41%"],
      ["af-south", "0.32%"],
      ["eu-west", "0.02%"],
      ["us-east", "0.01%"],
    ],
  },
]

// One row of glyphs per view, light to dense. The last row is the scramble.
const GLYPHS = [" ..:-=+*#%@", " .123456789", " ..:-=!x%X#", "/\\<>[]{}$&?"]
const CELL = { width: 7, height: 11 }

type Triple = [number, number, number]

// The globe is drawn as data: red is land, green is regions, blue is trouble.
const DATA = {
  width: 0,
  height: 0,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.25,
  dark: 1,
  diffuse: 0,
  mapSamples: 60000,
  mapBrightness: 1,
  baseColor: [1, 0, 0] as Triple,
  markerColor: [0, 1, 0] as Triple,
  glowColor: [0, 0, 0] as Triple,
  markers: [
    { location: [-20, -48], size: 0.75, color: [0, 0, 1] },
    { location: [-29, 23], size: 0.6, color: [0, 0, 1] },
    ...[
      [39, -77.5],
      [37.8, -122.4],
      [19.4, -99.1],
      [-23.5, -46.6],
      [51.5, -0.1],
      [50.1, 8.7],
      [-33.9, 18.4],
      [6.5, 3.4],
      [25.2, 55.3],
      [19.1, 72.9],
      [1.35, 103.8],
      [35.7, 139.7],
      [-33.9, 151.2],
    ].map((location) => ({ location, size: 0.09 })),
  ] as { location: [number, number]; size: number; color?: Triple }[],
  context: { preserveDrawingBuffer: true },
}

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D globe, glyphs;
uniform float ratio[1], size[2], pitch[2], view[2], wave[3], pointer[3], time[1], dark[1];
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

/** How dense each view wants a cell, and how much of the accent it takes. */
vec2 tone(float id, vec3 data, float light, vec2 cell) {
  float land = smoothstep(.12, .42, data.r);
  float sea = .1 + .13 * light;
  if (id < .5) return vec2(mix(mix(sea, .4 + .58 * light * light, land), 1., step(.3, data.g)), step(.3, data.g));
  if (id < 1.5) {
    float flow = .5 + .5 * sin(cell.x * .16 + sin(cell.y * .21 + time[0] * .7) * 1.6 - time[0] * 2.2);
    float heat = clamp(land * (.2 + .85 * flow * (.35 + .65 * light)) + data.g * .8 + (hash(cell + floor(time[0] * 5.)) - .5) * .14 * land, 0., 1.);
    return vec2(max(sea * .9, heat), smoothstep(.3, .62, heat));
  }
  float bad = smoothstep(.04, .5, data.b);
  float beat = .82 + .18 * sin(time[0] * 5. - bad * 5.);
  return vec2(mix(mix(sea * .9, .36 + .22 * light, land), mix(.55, 1., bad) * beat, step(.02, bad)), step(.02, bad));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x / ratio[0], size[1] - gl_FragCoord.y / ratio[0]);
  vec2 step2 = vec2(pitch[0], pitch[1]);
  vec2 cell = floor(px / step2), mid = (cell + .5) * step2;

  // The pointer parts the characters like water.
  vec2 away = mid - vec2(pointer[0], pointer[1]);
  float press = exp(-dot(away, away) / 2600.) * pointer[2];
  vec2 at = mid - away * press * .55;

  vec2 p = (at - vec2(size[0], size[1]) / 2.) / (size[0] * .4);
  float r2 = dot(p, p);
  if (r2 > 1.) { color = vec4(0); return; }
  vec3 n = vec3(p.x, -p.y, sqrt(1. - r2));
  float light = clamp(dot(n, normalize(vec3(-.45, .5, .75))) * 1.05 + .06, 0., 1.);
  vec2 uv = vec2(at.x / size[0], 1. - at.y / size[1]);
  vec3 data = textureLod(globe, uv, 3.2).rgb;

  // A new view spreads from the press. Characters scramble at the front.
  float jitter = hash(cell) * 46.;
  float front = wave[2] - distance(mid, vec2(wave[0], wave[1])) - jitter;
  float id = front > 0. ? view[1] : view[0];
  float churn = smoothstep(90., 0., abs(front - 45.)) * step(0., front);
  vec2 t = tone(id, data, light, cell);
  float dense = clamp(t.x + churn * .5 + press * .25, 0., 1.);

  float noise = hash(cell + floor(time[0] * 22.));
  bool scramble = noise < churn * .85 + press * .3;
  float glyph = scramble ? floor(noise * 977.) - 11. * floor(floor(noise * 977.) / 11.) : floor(dense * 10.);
  float row = scramble ? 3. : id;
  vec2 g = fract(px / step2);
  float ink = texture(glyphs, (vec2(glyph, row) + g) / vec2(11, 4)).a;

  vec3 paper = mix(vec3(.09), vec3(.93), dark[0]);
  vec3 accents[3] = vec3[3](
    mix(vec3(.02, .52, .27), vec3(.36, .95, .58), dark[0]),
    mix(vec3(.06, .33, .93), vec3(.42, .72, 1.), dark[0]),
    mix(vec3(.86, .13, .07), vec3(1., .38, .27), dark[0]));
  vec3 accent = accents[int(id)];
  vec3 c = mix(paper, accent, max(t.y, churn));
  float a = ink * mix(clamp(.2 + dense * 1.15, 0., 1.), 1., max(t.y, churn));
  color = vec4(c * a, a);
}`

function drawGlyphs(scale: number, font: string) {
  const sheet = document.createElement("canvas")
  sheet.width = Math.round(CELL.width * scale) * 11
  sheet.height = Math.round(CELL.height * scale) * GLYPHS.length
  const context = sheet.getContext("2d")
  if (!context) return sheet
  context.font = `600 ${CELL.height * scale}px ${font}`
  context.textAlign = "center"
  context.textBaseline = "middle"
  for (const [row, glyphs] of GLYPHS.entries()) {
    for (const [column, glyph] of [...glyphs].entries()) {
      context.fillText(
        glyph,
        ((column + 0.5) * sheet.width) / 11,
        ((row + 0.54) * sheet.height) / GLYPHS.length
      )
    }
  }
  return sheet
}

/** Runs `fragment` on `canvas`, with the live globe and the glyphs as textures. */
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

  const ratio = Math.min(Math.max(devicePixelRatio, 1), 2)
  const upload = (source: HTMLCanvasElement) => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.generateMipmap(gl.TEXTURE_2D)
  }
  const textures = [gl.createTexture(), gl.createTexture()]
  for (const [unit, texture] of textures.entries()) {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
  upload(drawGlyphs(ratio, getComputedStyle(canvas).fontFamily))
  gl.uniform1i(gl.getUniformLocation(program, "glyphs"), 1)
  gl.activeTexture(gl.TEXTURE0)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR
  )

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
    if (!still || age < 0.4) upload(globe)
    if (age > 0.4) canvas.style.opacity = "1"
    const uniforms = {
      ...frame(delta),
      ratio: [ratio],
      size: [canvas.clientWidth, canvas.clientHeight],
      pitch: [CELL.width, CELL.height],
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
    for (const texture of textures) gl.deleteTexture(texture)
    gl.deleteProgram(program)
  }
}

export default function GlobeAscii() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef({ view: [0, 0], wave: [0, 0, 2000], over: false })
  const pointer = useRef([0, 0, 0])
  const [view, setView] = useState(0)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    const surface = canvas.current
    const globe = stage.current?.querySelector("canvas")
    if (!surface || !globe) return
    let time = 0
    return paint(surface, globe, still, (delta) => {
      const { view: views, wave, over } = scene.current
      if (still) wave[2] = 2000
      else {
        time += delta
        wave[2] += delta * 720
        pointer.current[2] += (Number(over) - pointer.current[2]) * delta * 7
      }
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      return {
        view: views,
        wave,
        pointer: pointer.current,
        time: [time],
        dark: [Number(dark)],
      }
    })
  }, [still])

  const locate = (event: { clientX: number; clientY: number }) => {
    const box = stage.current?.getBoundingClientRect()
    return box ? [event.clientX - box.left, event.clientY - box.top] : [0, 0]
  }
  const send = (from: number[], next: number) => {
    scene.current.view = [scene.current.view[1], next]
    scene.current.wave = [from[0], from[1], next === view ? 0 : 90]
  }
  const { note, rows } = VIEWS[view]

  return (
    <section className="relative isolate flex h-[436px] w-full max-w-4xl flex-col justify-between overflow-hidden rounded-xl bg-[#f7f6f3] p-5 font-mono text-[13px] leading-[22px] text-neutral-900 shadow-[inset_0_0_0_1px_#00000012] sm:p-6 dark:bg-[#0c0c0d] dark:text-neutral-100 dark:shadow-[inset_0_0_0_1px_#ffffff14]">
      <div
        ref={stage}
        className="absolute -right-24 -bottom-32 -z-10 size-[400px] sm:top-1/2 sm:right-[min(-16px,100%-752px)] sm:bottom-auto sm:size-[520px] sm:-translate-y-1/2"
        onPointerMove={(event) => {
          const [x, y] = locate(event)
          pointer.current[0] = x
          pointer.current[1] = y
          scene.current.over = true
        }}
        onPointerLeave={() => {
          scene.current.over = false
        }}
        onPointerDown={(event) => send(locate(event), view)}
      >
        <Globe config={DATA} className="max-w-none opacity-0" />
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full font-mono opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
        />
      </div>

      <div className="pointer-events-none w-56" aria-live="polite">
        <motion.dl
          key={view}
          initial="hidden"
          animate="shown"
          transition={{ staggerChildren: still ? 0 : 0.055 }}
        >
          <motion.dt
            variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
            transition={{ duration: 0 }}
            className="mb-[22px] font-semibold"
          >
            {note}
          </motion.dt>
          {rows.map(([label, value]) => (
            <motion.div
              key={label}
              variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
              transition={{ duration: 0 }}
              className="flex justify-between"
            >
              <dt className="text-neutral-500 dark:text-neutral-400">
                {label}
              </dt>
              <dd className="tabular-nums">{value}</dd>
            </motion.div>
          ))}
        </motion.dl>
      </div>

      <div className="flex flex-wrap items-center gap-x-2">
        <span className="text-neutral-500 max-sm:hidden dark:text-neutral-400">
          $ atlas
        </span>
        {VIEWS.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === view}
            onClick={(event) => {
              if (index === view) return
              const button = event.currentTarget.getBoundingClientRect()
              send(
                locate({
                  clientX: button.left + button.width / 2,
                  clientY: button.top,
                }),
                index
              )
              setView(index)
            }}
            className="rounded-[4px] bg-[#f7f6f3]/80 px-2 py-1 outline-offset-2 hover:bg-neutral-900/8 focus-visible:outline-2 focus-visible:outline-current aria-pressed:bg-neutral-900 aria-pressed:text-[#f7f6f3] dark:bg-[#0c0c0d]/80 dark:hover:bg-white/10 dark:aria-pressed:bg-neutral-100 dark:aria-pressed:text-[#0c0c0d]"
          >
            {name}
          </button>
        ))}
      </div>
    </section>
  )
}
