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
  mapSamples: 22000,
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
uniform float wave[1], on[1], dark[1], ratio[1], size[2], ball[3];
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
const vec3 origin = normalize(vec3(-.34, .30, 1.));

// Height of the wave train at an angle from the sender.
float swell(float a) {
  float d = a - wave[0] * 1.15, age = exp(-wave[0] * .35);
  return smoothstep(.16, 0., d) * exp(-max(-d, 0.) * 3.4) * cos(d * 21.) * age * smoothstep(0., .12, wave[0]);
}

void main() {
  vec2 px = gl_FragCoord.xy / ratio[0];
  float night = dark[0], R = ball[2];
  vec2 p = (px - vec2(ball[0], ball[1])) / R;
  float r = length(p), high = (r - 1.) * R;
  vec3 n = vec3(p, sqrt(max(1. - r * r, 0.)));

  float a = acos(clamp(dot(n, origin), -1., 1.));
  vec3 out3 = n * dot(n, origin) - origin;
  out3 /= max(length(out3), .001);
  float lift = swell(a), slope = (swell(a + .012) - swell(a - .012)) / .024;
  float front = wave[0] * 1.15 - a;
  float reached = smoothstep(0., .22, front) * on[0];
  float crest = exp(-front * front / mix(.006, .03, step(0., front))) * exp(-wave[0] * .3) * smoothstep(0., .1, wave[0]);

  // The wave bends the surface, so its light and its dots both move.
  vec3 m = normalize(n - out3 * slope * .035);
  vec2 uv = (n - out3 * lift * .035).xy * .5 + .5;
  float dots = smoothstep(.08, .52, texture(globe, uv).r);

  vec3 key = normalize(vec3(-.45, .75, .62));
  float lamp = pow(clamp(dot(m, key) * .5 + .5, 0., 1.), 1.7), rim = pow(1. - n.z, 3.);
  vec3 shell = mix(mix(vec3(.66, .67, .74), vec3(.99, .985, .975), lamp), mix(vec3(.012, .012, .016), vec3(.17, .17, .19), lamp), night);
  shell += pow(max(dot(m, normalize(key + vec3(0, 0, 1))), 0.), 60.) * mix(.05, .10, night);
  shell += rim * mix(vec3(-.05, -.04, 0), vec3(.20, .20, .24) * max(key.y * n.y + .45, 0.), night);

  vec3 hot = mix(vec3(1., .30, .10), vec3(.98, .16, .52), smoothstep(.25, 1.25, a));
  hot = mix(hot, vec3(.46, .24, 1.), smoothstep(1.1, 2.1, a));
  vec3 ink = mix(mix(vec3(.62, .63, .68), vec3(.42, .42, .47), night), hot, reached);
  vec3 c = mix(shell, ink, dots * mix(.92, 1., reached));
  c += hot * dots * reached * .28 * night;
  c = mix(c, hot, crest * mix(.50, .60, night));
  c += (hot * .7 + .3) * crest * dots * mix(.35, .9, night);
  c = mix(c, c * (hot * .2 + .8), reached * (1. - dots) * mix(.45, .0, night));

  float source = smoothstep(.030, .024, a), ring = smoothstep(.005, 0., abs(a - .05));
  c = mix(c, mix(mix(vec3(.1), vec3(1), night), vec3(1), on[0]), max(source, ring * .8));

  vec3 page = mix(vec3(.965, .963, .958), vec3(.024, .024, .028), night);
  vec2 fall = (px - vec2(ball[0], ball[1]) - vec2(R * .10, -R * .16)) / R;
  page *= 1. - mix(.17, .5, night) * smoothstep(1.32, .82, length(fall));
  float edge = exp(-max(high, 0.) / 34.) * smoothstep(2., .9, abs(wave[0] * 1.15 - 1.5)) * on[0];
  page = mix(page, mix(vec3(.98, .30, .42), vec3(.9, .2, .4), night), edge * mix(.20, .30, night));
  c = mix(c, page, smoothstep(-.7, .7, high));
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

export default function GlobeBroadcast() {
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
    let [on, speed, wave] = [0, 0, 0]
    return paint(surface, globe, still, (delta) => {
      const target = Number(live.current)
      speed += (26 * (target - on) - 10 * speed) * delta
      on = still ? target : on + speed * delta
      if (live.current) wave = still ? 9 : wave + delta
      else if (on < 0.02) wave = 0
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      const { clientWidth: width, clientHeight: height } = surface
      const { offsetLeft: x, offsetTop: y, offsetWidth: box } = frame
      return {
        wave: [wave],
        on: [on],
        dark: [Number(dark)],
        size: [width, height],
        ball: [x + box / 2, height - y - box / 2, box / 2],
      }
    })
  }, [still])

  return (
    <section className="@container relative isolate h-[436px] w-full max-w-4xl overflow-hidden rounded-2xl bg-[#f6f6f4] shadow-[inset_0_0_0_1px_#0000000f] dark:bg-[#060607]">
      <div
        ref={stage}
        className="absolute top-[232px] left-[calc(50%-130px)] size-[400px] @xl:top-[-32px] @xl:right-[-180px] @xl:left-auto @xl:size-[500px]"
      >
        <Globe config={DATA} className="max-w-none opacity-0" />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
      />

      <div className="pointer-events-none relative px-6 pt-9 text-neutral-950 @xl:px-10 dark:text-white">
        <h2 className="max-w-[7ch] text-[34px] leading-[1.02] font-semibold tracking-[-0.045em] @xl:text-[46px]">
          Say it once
        </h2>
        <p className="mt-3 max-w-[23ch] text-[15px] leading-snug text-neutral-600 dark:text-white/65">
          One update reaches every user, in their own language.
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
            Send update
          </span>
          <span
            aria-hidden={!active}
            className={cn(
              !active && "opacity-0 blur-[3px] motion-safe:translate-y-2"
            )}
          >
            Delivered in 34 languages
          </span>
        </button>
      </div>
    </section>
  )
}
