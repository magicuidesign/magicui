"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { useReducedMotion } from "motion/react"

import { Globe } from "@/registry/magicui/globe"

// Each edition is two inks and a screen. White stock and black stock need
// different inks, because ink darkens white paper and glows on black.
const EDITIONS = [
  {
    name: "Red and blue, dots",
    light: ["#ff5038", "#1d43ff"],
    dark: ["#ff5c43", "#4f74ff"],
    screen: [9, 0.26, 1.05, 0],
  },
  {
    name: "Pink and green, lines",
    light: ["#ff6aa8", "#00845c"],
    dark: ["#ff5c9e", "#1fd39a"],
    screen: [8, -0.5, 0.42, 1],
  },
  {
    name: "Yellow and black, large dots",
    light: ["#ffbf1f", "#1b1a19"],
    dark: ["#ffb81a", "#f3ede2"],
    screen: [15, 0.785, 0.26, 0],
  },
]

// The globe is drawn as data: red is land. The shader separates it into plates.
const DATA = {
  width: 0,
  height: 0,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.25,
  dark: 1,
  diffuse: 0,
  mapSamples: 90000,
  mapBrightness: 1,
  baseColor: [1, 0, 0] as [number, number, number],
  markerColor: [0, 0, 0] as [number, number, number],
  glowColor: [0, 0, 0] as [number, number, number],
  markers: [],
  context: { preserveDrawingBuffer: true },
}

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D globe;
uniform float ratio[1], size[2], ball[3], pass[1], slip[2], dark[1];
uniform float before[4], after[4], inkBefore[6], inkAfter[6];
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
mat2 turn(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }

/** The tone of each plate: x is the shaded side of the sphere, y is land. */
vec2 tone(vec2 px) {
  vec2 p = (px - vec2(ball[0], ball[1])) / (ball[2] * .4);
  float r2 = dot(p, p);
  if (r2 > 1.) return vec2(0);
  vec3 n = vec3(p.x, -p.y, sqrt(1. - r2));
  float light = dot(n, normalize(vec3(-.62, .55, .56)));
  float land = smoothstep(.16, .5, textureLod(globe, vec2(.5 + p.x * .4, .5 - p.y * .4), 2.8).r);
  float shade = smoothstep(1., -.55, light);
  return vec2(.10 + .86 * shade * shade + .1 * (1. - land), land * (.42 + .5 * shade));
}

float plate(vec2 px, vec2 shift, float angle, float cell, float lines, int channel, float flood) {
  mat2 m = turn(angle);
  vec2 q = m * (px - shift) / cell;
  float t, gap;
  if (lines > .5) {
    vec2 mid = vec2(q.x, floor(q.y) + .5);
    t = tone(mid * m * cell)[channel];
    gap = (abs(q.y - mid.y) - mix(t * .5 - step(t, .001), .56, flood)) * cell;
  } else {
    gap = 1e3;
    vec2 home = floor(q);
    for (int i = 0; i < 9; i++) {
      vec2 mid = home + vec2(i % 3, i / 3) - .5;
      t = tone(mid * m * cell)[channel];
      gap = min(gap, (distance(q, mid) - mix(sqrt(t) * .69 - step(t, .001), .8, flood)) * cell);
    }
  }
  return smoothstep(.5 / ratio[0], -.5 / ratio[0], gap);
}

vec3 print(vec2 px, float screen[4], float inks[6], float flood) {
  vec2 slide = vec2(slip[0], slip[1]);
  float a = plate(px, slide, screen[1] + slip[0] * .004, screen[0], screen[3], 0, flood);
  float b = plate(px, -slide * .6, screen[2] - slip[0] * .004, screen[0], screen[3], 1, flood);
  float grain = .94 + .06 * hash(floor(px * 1.5));
  vec3 first = vec3(inks[0], inks[1], inks[2]), second = vec3(inks[3], inks[4], inks[5]);
  vec3 white = vec3(.965, .95, .918) * mix(vec3(1), first, a * grain) * mix(vec3(1), second, b * grain);
  vec3 black = vec3(.067, .065, .062);
  black = 1. - (1. - black) * (1. - first * a * grain) * (1. - second * b * grain);
  return mix(white, black, dark[0]);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x / ratio[0], size[1] - gl_FragCoord.y / ratio[0]);
  // The squeegee crosses the sheet: a band of solid ink, then the new print.
  float behind = pass[0] - px.x - (px.y - size[1] / 2.) * .16;
  float flood = smoothstep(-2., 6., behind) * smoothstep(120., 24., behind);
  color = vec4(behind > 0. ? print(px, after, inkAfter, flood) : print(px, before, inkBefore, 0.), 1);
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

const channels = (inks: string[]) =>
  inks.flatMap((ink) =>
    [1, 3, 5].map((at) => Number.parseInt(ink.slice(at, at + 2), 16) / 255)
  )

export default function GlobeHalftone() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const press = useRef({ before: 0, after: 0, pass: 4000 })
  const [edition, setEdition] = useState(0)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    const surface = canvas.current
    const holder = stage.current
    const globe = holder?.querySelector("canvas")
    if (!surface || !holder || !globe) return
    let [slip, speed] = [0, 0]
    return paint(surface, globe, still, (delta) => {
      const job = press.current
      if (still) job.pass = 4000
      else if (job.pass < 4000) {
        // The plates get dragged while the squeegee moves, then spring back.
        const dragging = job.pass < surface.clientWidth + 100
        speed += ((dragging ? 1 : 0) * 420 - 130 * slip - 13 * speed) * delta
        slip += speed * delta
        job.pass += delta * surface.clientWidth * 1.15
      }
      const dark = Number(
        getComputedStyle(surface).getPropertyValue("--dark") || 0
      )
      const from = EDITIONS[job.before]
      const to = EDITIONS[job.after]
      return {
        before: from.screen,
        after: to.screen,
        inkBefore: channels(dark ? from.dark : from.light),
        inkAfter: channels(dark ? to.dark : to.light),
        pass: [job.pass],
        slip: [1.4 + slip * 3, -0.9 - slip * 1.2],
        dark: [dark],
        ball: [
          holder.offsetLeft + holder.clientWidth / 2,
          holder.offsetTop + holder.clientHeight / 2,
          holder.clientWidth,
        ],
      }
    })
  }, [still])

  const { light, dark } = EDITIONS[edition]
  const inks = {
    "--first": light[0],
    "--second": light[1],
    "--first-dark": dark[0],
    "--second-dark": dark[1],
  } as CSSProperties

  return (
    <article
      style={inks}
      className="relative isolate flex h-[436px] w-full max-w-4xl flex-col justify-between overflow-hidden rounded-[4px] bg-[#f6f2ea] p-5 text-(--second) shadow-[0_1px_2px_#0000001a,0_18px_40px_-18px_#00000040] transition-colors delay-150 duration-500 sm:p-7 dark:bg-[#111110] dark:text-(--second-dark) dark:shadow-none"
    >
      <div
        ref={stage}
        className="absolute top-44 -right-40 -z-10 size-[520px] sm:-top-[130px] sm:right-[min(-130px,100%-866px)] sm:size-[720px]"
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

      <h2 className="pointer-events-none -ml-1 text-[62px] leading-[.8] font-bold tracking-[-0.07em] mix-blend-multiply [text-shadow:2px_-1.5px_0_color-mix(in_srgb,var(--first)_75%,transparent)] sm:-ml-2 sm:text-[132px] dark:mix-blend-screen dark:[text-shadow:2px_-1.5px_0_color-mix(in_srgb,var(--first-dark)_75%,transparent)]">
        Latitude
      </h2>

      <div className="pointer-events-none mt-5 flex flex-1 flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="text-[13px] leading-[1.35] font-medium tracking-[-0.01em] sm:text-[15px]">
          <p className="max-w-[18ch]">
            Three days on maps, networks and interfaces
          </p>
          <p className="mt-3">
            14–16 April 2027
            <br />
            Cordoaria Hall, Lisbon
          </p>
        </div>
        <fieldset className="pointer-events-auto flex self-end rounded-full bg-[#f6f2ea] p-1 dark:bg-[#111110]">
          <legend className="sr-only">Print edition</legend>
          {EDITIONS.map(({ name, light: day, dark: night }, index) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              aria-pressed={index === edition}
              onClick={() => {
                if (index === edition) return
                press.current = { before: edition, after: index, pass: -40 }
                setEdition(index)
              }}
              style={
                {
                  "--a": day[0],
                  "--b": day[1],
                  "--c": night[0],
                  "--d": night[1],
                } as CSSProperties
              }
              className="grid h-9 w-12 grid-flow-col place-content-center rounded-full transition-[background-color,scale] duration-200 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current aria-pressed:bg-black/10 motion-safe:active:scale-95 dark:hover:bg-white/8 dark:aria-pressed:bg-white/16"
            >
              <span className="size-[18px] rounded-full bg-(--a) dark:bg-(--c)" />
              <span className="-ml-2 size-[18px] rounded-full bg-(--b) mix-blend-multiply dark:bg-(--d) dark:mix-blend-screen" />
            </button>
          ))}
        </fieldset>
      </div>
    </article>
  )
}
