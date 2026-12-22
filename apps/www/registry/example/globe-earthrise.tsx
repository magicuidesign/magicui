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
  theta: 0.25,
  dark: 1,
  diffuse: 0,
  mapSamples: 110000,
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
float fbm(vec2 p) {
  float sum = 0., gain = .5;
  for (int i = 0; i < 5; i++) { sum += gain * noise(p); p = p * mat2(1.6, 1.2, -1.2, 1.6); gain *= .5; }
  return sum;
}
// One crater per cell: a bowl with a raised rim.
float craters(vec2 p) {
  vec2 cell = floor(p);
  float h = 0.;
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
    vec2 id = cell + vec2(x, y);
    float size = .1 + .34 * pow(hash(id + 9.), 3.);
    float d = length(p - id - .2 - .6 * vec2(hash(id), hash(id + 4.))) / size;
    h += size * (smoothstep(1.35, .95, d) * .3 - smoothstep(1.02, .25, d) * .62);
  }
  return h;
}
float moon(vec2 p, float fine) {
  return noise(p * .4) * .55 + noise(p * 1.1) * .14 + craters(p * .24 + 2.) * 2. + craters(p * .7 + 7.) * .9 + (craters(p * 2.3) * .26 + craters(p * 6.1) * .07 + noise(p * 26.) * .008) * fine;
}

vec3 space(vec2 px) {
  float night = dark[0], up = on[0], R = ball[2];
  float rest = min(ball[1] - .62 * R, size[1] * .27 + .25 * R);
  vec2 p = (px - vec2(ball[0], mix(rest, ball[1], up))) / R;
  float r = length(p), high = (r - 1.) * R;
  vec3 sun = normalize(vec3(-.8, .34, mix(.1, .52, up)));

  vec3 sky = mix(mix(vec3(.80, .83, .88), vec3(.985), smoothstep(.2, .95, px.y / size[1])), vec3(.008, .009, .013), night);
  vec2 cell = floor(px / 11.), spot = .2 + .6 * vec2(hash(cell + 3.), hash(cell + 5.));
  float mag = pow(hash(cell + 7.), 5.);
  sky += night * step(.86, hash(cell)) * (.18 + mag) * smoothstep(.5 + .6 * mag, 0., length(fract(px / 11.) - spot) * 11.);

  float facing = r > .001 ? dot(p / r, normalize(sun.xy)) : 0.;
  float halo = exp(-max(high, 0.) / (R * .07)) * smoothstep(-.5, 1., facing);
  sky = mix(sky, mix(vec3(.45, .69, 1.), vec3(.2, .5, 1.), night), halo * .62);

  if (high > 1.) return sky;

  vec3 n = vec3(p / max(r, 1.), sqrt(max(1. - r * r, 0.)));
  vec2 uv = p * .5 + .5;
  float land = 0.;
  for (int i = 0; i < 6; i++) land += textureLod(globe, uv + .0045 * vec2(cos(float(i) * 1.047), sin(float(i) * 1.047)), 1.6).r / 6.;
  land = smoothstep(.2, .46, land);
  float t = time[0] * .05;
  vec2 q = n.xy * 2.3 / (.55 + n.z) + vec2(t, 0);
  float warp = fbm(q * 1.4 + 4.);
  float cloud = smoothstep(.46, .82, fbm(q * vec2(1.3, 2.2) + warp * 1.7));
  float ndl = dot(n, sun), lit = smoothstep(-.1, .75, ndl);
  vec3 ground = mix(vec3(.02, .13, .36), mix(vec3(.13, .23, .14), vec3(.47, .41, .28), smoothstep(.3, .75, fbm(n.xy * 7. + 3.))), land);
  ground += vec3(1., .92, .8) * pow(max(dot(n, normalize(sun + vec3(0, 0, 1))), 0.), 50.) * .55 * (1. - land);
  ground = mix(ground, vec3(.96, .98, 1.), cloud * .92) * (lit * 1.25 + .012);
  ground += vec3(.25, .56, 1.) * pow(1. - n.z, 2.6) * smoothstep(-.25, .7, ndl) * .95;
  // By day the unlit side fades into the sky, like a daytime moon.
  ground = mix(ground, mix(sky * vec3(.975, .985, .995), vec3(.004, .006, .012), night), smoothstep(mix(.42, .16, night), mix(-.02, -.16, night), ndl) * mix(1., .2, night));
  return mix(ground, sky, smoothstep(-.7, .7, high));
}

void main() {
  vec2 px = gl_FragCoord.xy / ratio[0];
  float night = dark[0], up = on[0], R = ball[2];
  // The plain is a flat plane seen from just above it, with a ridge on its horizon.
  float sink = 26. * up, far = px.x / 90.;
  float line = size[1] * .27 - sink + (fbm(vec2(far, 2.)) - .5) * 40. + (noise(vec2(far * 5., 8.)) - .5) * 3. - .00022 * pow(px.x - size[0] * .5, 2.);
  float below = line - px.y;
  vec3 c = below < 1. ? space(px) : vec3(0);
  if (below > -1.) {
    float depth = 300. / (below + 13.);
    vec2 w = vec2((px.x - size[0] * .5) * depth / 210., depth * 1.35 + 3.);
    float e = .012 * depth, fine = smoothstep(16., 3., depth), h = moon(w, fine);
    vec3 m = normalize(vec3(h - moon(w + vec2(e, 0), fine), e * 1.1, h - moon(w + vec2(0, e), fine)));
    float glow = pow(max(dot(m, normalize(vec3(-.86, .4, .12))), 0.), 1.25);
    vec3 dust = mix(vec3(.60, .61, .65), vec3(.018, .019, .023), night) + mix(vec3(.42, .41, .39), vec3(.60, .585, .56), night) * glow;
    dust *= .93 + .14 * noise(w * 30.) * fine;
    dust = mix(dust, mix(vec3(.86, .88, .91), vec3(.30, .30, .31), night), smoothstep(6., 26., depth) * .5);
    dust += vec3(.10, .22, .42) * up * .35 * exp(-abs(px.x - ball[0]) / (R * 1.7)) * max(m.y, 0.) * exp(-below / 90.) * mix(.3, 1., night);
    c = mix(c, dust, smoothstep(-.7, .7, below));
  }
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

export default function GlobeEarthrise() {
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
      speed += (5 * (target - on) - 4.4 * speed) * delta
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
    <section className="@container relative isolate h-[436px] w-full max-w-4xl overflow-hidden rounded-2xl bg-[#f7f8fa] shadow-[inset_0_0_0_1px_#0000000f] dark:bg-[#020203]">
      <div
        ref={stage}
        className="absolute top-[230px] right-6 size-[132px] @xl:top-[62px] @xl:right-[72px] @xl:size-[214px]"
      >
        <Globe config={DATA} className="max-w-none opacity-0" />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700 [--dark:0] dark:[--dark:1]"
      />

      <div className="pointer-events-none relative px-6 pt-9 text-neutral-950 @xl:px-10 dark:text-white">
        <h2 className="max-w-[11ch] text-[34px] leading-[1.02] font-semibold tracking-[-0.045em] @xl:text-[46px]">
          See the bigger picture
        </h2>
        <p className="mt-3 max-w-[30ch] text-[15px] leading-snug text-neutral-600 dark:text-white/65">
          Every market you sell in, on one screen.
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
            Zoom out
          </span>
          <span
            aria-hidden={!active}
            className={cn(
              !active && "opacity-0 blur-[3px] motion-safe:translate-y-2"
            )}
          >
            Zoom back in
          </span>
        </button>
      </div>
    </section>
  )
}
