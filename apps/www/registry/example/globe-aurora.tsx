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
  theta: 0.9,
  dark: 1,
  diffuse: 0,
  mapSamples: 30000,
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
uniform float time[1], on[1], dark[1], ratio[1], size[2], ball[3];
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
// Curtains hang along folded rings around the magnetic pole.
float curtain(vec3 u) {
  vec3 pole = normalize(vec3(-.18, .80, size[0] < 576. ? -.02 : .58));
  vec3 side = normalize(cross(pole, vec3(0, 0, 1)));
  float t = time[0], turn = atan(dot(u, side), -dot(u, cross(pole, side)));
  float away = acos(clamp(dot(u, pole), -1., 1.));
  if (away > 1.25) return 0.;
  float fold = away + .15 * (noise(vec2(turn * 2.6 + t * .06, t * .07)) - .5) + .055 * (noise(vec2(turn * 9. - t * .16, t * .13 + 5.)) - .5);
  float rays = .3 + .7 * noise(vec2(turn * 130. + fold * 30., t * .5)) * (.5 + noise(vec2(turn * 21. - t * .3, 3.)));
  float sheet = 0.;
  for (int i = 0; i < 3; i++) {
    float d = fold - (.43 + .085 * float(i * i) * .7 + .05 * float(i)) - .07 * (noise(vec2(turn * 2.2 + float(i) * 7., t * .05)) - .5);
    float near = noise(vec2(turn * 3. + float(i) * 9., t * .1));
    sheet += (.12 + 1.3 * near * near) * (exp(-d * d / .00005) + .2 * exp(-max(d, 0.) / .035) * step(0., d));
  }
  return sheet * rays;
}

void main() {
  vec2 px = gl_FragCoord.xy / ratio[0];
  float night = dark[0], up = on[0], R = ball[2];
  vec2 p = (px - vec2(ball[0], ball[1])) / R;
  float r = length(p), high = (r - 1.) * R;
  vec3 n = vec3(p, sqrt(max(1. - r * r, 0.)));

  vec2 cell = floor(px / 10.), spot = .2 + .6 * vec2(hash(cell + 3.), hash(cell + 5.));
  float mag = pow(hash(cell + 7.), 6.);
  float star = step(.88, hash(cell)) * (.2 + mag) * smoothstep(.5 + .6 * mag, 0., length(fract(px / 10.) - spot) * 10.);
  vec3 darkSky = vec3(.008, .012, .02) + star * .8 + vec3(.05, .24, .3) * exp(-max(high, 0.) / 30.) * .55;
  vec3 lightSky = mix(vec3(.70, .80, .93), vec3(.985, .99, 1.), smoothstep(-10., 190., high));
  vec3 sky = mix(lightSky, darkSky, night);

  float land = smoothstep(.1, .8, texture(globe, p * .5 + .5).r);
  vec3 ground = mix(mix(vec3(.07, .11, .21), vec3(.17, .24, .38), land), mix(vec3(.007, .013, .027), vec3(.032, .055, .085), land), night);
  ground += mix(vec3(.30, .46, .70), vec3(.03, .20, .24), night) * pow(1. - n.z, 3.5) * .75;
  vec3 c = mix(ground, sky, smoothstep(-.6, .6, high));

  // Walk up through the shell of air. Outside the limb a ray meets each layer twice.
  vec3 light = vec3(0);
  const float layers = 26.;
  for (float i = 0.; i < layers; i++) {
    float f = (i + .1 + .8 * hash(gl_FragCoord.xy)) / layers, s = 1.012 + .15 * f;
    if (r > s) continue;
    float z = sqrt(s * s - r * r);
    float glow = curtain(vec3(p, z) / s);
    if (r > 1.) glow += curtain(vec3(p, -z) / s);
    vec3 tone = mix(vec3(.12, 1., .56), vec3(.10, .72, .95), smoothstep(.12, .45, f));
    tone = mix(tone, vec3(.72, .22, 1.), smoothstep(.35, .85, f));
    light += tone * glow * exp(-f * mix(5.5, 2.6, up)) * smoothstep(0., .06, f);
  }
  light *= mix(.035, .30, up);
  vec3 bright = 1. - exp(-light * 1.7);
  float amount = max(bright.r, max(bright.g, bright.b));
  vec3 paper = mix(c, bright / max(amount, .001) * vec3(.9, .92, .95), amount * mix(.95, .82, smoothstep(-2., 2., high)));
  c = mix(paper, c + bright, night);
  color = vec4(c + (hash(gl_FragCoord.xy + 1.) - .5) / 128., 1);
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

  const ratio = Math.min(Math.max(devicePixelRatio, 1), 1.5)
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

export default function GlobeAurora() {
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
    let [on, speed, time] = [0, 0, 20]
    return paint(surface, globe, still, (delta) => {
      const target = Number(live.current)
      speed += (3 * (target - on) - 3.6 * speed) * delta
      on = still ? target : on + speed * delta
      if (!still) time += delta
      const dark = getComputedStyle(surface).getPropertyValue("--dark")
      const { clientWidth: width, clientHeight: height } = surface
      const { offsetLeft: x, offsetTop: y, offsetWidth: box } = frame
      return {
        time: [time],
        on: [on],
        dark: [Number(dark)],
        size: [width, height],
        ball: [x + box / 2, height - y - box / 2, box / 2],
      }
    })
  }, [still])

  return (
    <section className="@container relative isolate h-[436px] w-full max-w-4xl overflow-hidden rounded-2xl bg-[#f6f9fd] shadow-[inset_0_0_0_1px_#0000000f] dark:bg-[#020305]">
      <div
        ref={stage}
        className="absolute top-[276px] left-[calc(50%-400px)] size-[960px] @xl:top-[52px] @xl:right-[-640px] @xl:left-auto @xl:size-[1040px]"
      >
        <Globe
          config={DATA}
          className="inset-0 m-auto size-1/2 max-w-none scale-200 opacity-0"
        />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
      />

      <div className="pointer-events-none relative px-6 pt-9 text-neutral-950 @xl:px-10 dark:text-white">
        <h2 className="max-w-[10ch] text-[34px] leading-[1.02] font-semibold tracking-[-0.045em] @xl:text-[46px]">
          Sleep through the release
        </h2>
        <p className="mt-3 max-w-[30ch] text-[15px] leading-snug text-neutral-600 dark:text-white/65">
          Every deploy is watched, and rolled back, while you sleep.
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
            Go off call
          </span>
          <span
            aria-hidden={!active}
            className={cn(
              !active && "opacity-0 blur-[3px] motion-safe:translate-y-2"
            )}
          >
            Off call until 7 AM
          </span>
        </button>
      </div>
    </section>
  )
}
