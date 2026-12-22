"use client"

import { useEffect, useRef } from "react"

import { AnimatedThemeToggler } from "@/registry/magicui/animated-theme-toggler"

const SIZE = 236

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

// Units are sun radii. The moon travels from first contact (-1) through totality (0) to last contact (1).
const fragment = `#version 300 es
precision highp float;
uniform float size, travel, time, heat;
out vec4 color;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0., gain = .5;
  for (int i = 0; i < 5; i++) {
    sum += gain * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    gain *= .5;
  }
  return sum;
}
void over(inout vec4 base, vec4 layer) { base = layer + base * (1. - layer.a); }

void main() {
  vec2 p = (gl_FragCoord.xy / size - .5) * ${(SIZE / 48).toFixed(4)};
  float r = length(p), px = ${(SIZE / 48).toFixed(4)} / size;
  vec2 path = normalize(vec2(1, .34));
  vec2 moon = path * travel * 2.08;
  float gap = length(moon), m = length(p - moon);
  float open = smoothstep(.0, 1.5, gap), total = smoothstep(.13, .015, gap);
  vec2 dir = p / max(r, .001);
  float frame = smoothstep(2.42, 1.5, r);
  vec4 c = vec4(0);

  // Uncovered sunlight blooms into the sky.
  float bloom = exp(-max(r - 1., 0.) * 3.4) * (.12 + .3 * open + .1 * heat) * (1. - total) * frame;
  over(c, vec4(vec3(1, .56, .16) * bloom, bloom));

  // Corona: long equatorial streamers, short polar plumes, fine radial threads.
  vec2 axis = mat2(.93, -.36, .36, .93) * dir;
  float drift = time * .025;
  float broad = fbm(axis * 1.7 + vec2(4.2, 1.3) + drift);
  float threads = fbm(axis * 9. + r * .35 + vec2(1.7, 9.2) - drift);
  float fine = fbm(axis * 26. + r * .5 + 3.);
  float reach = mix(3.9, 1.7, smoothstep(.3, .75, broad * .75 + axis.x * axis.x * .32));
  float h = max(r - 1., 0.);
  float glow = exp(-h * 9.) * .95 + exp(-h * reach) * (.16 + .9 * threads * threads + .28 * fine * threads);
  glow *= total * frame * smoothstep(.96, 1.015, r) * (1. + .22 * heat);
  vec3 pearl = mix(vec3(1, .97, .92), vec3(.72, .82, 1), smoothstep(0., 1.1, h));
  float light = 1. - exp(-glow * 1.7);
  over(c, vec4(pearl * light, light));

  // Photosphere: limb darkening and boiling granules.
  float mu = sqrt(max(1. - r * r, 0.));
  vec2 ball = p / (.55 + .45 * mu);
  float grain = fbm(ball * 17. + fbm(ball * 9. + time * .06) * 1.3);
  float cells = fbm(ball * 2.4 - time * .02);
  vec3 sun = mix(vec3(.87, .33, .05), vec3(1, .77, .33), pow(mu, .62));
  sun += (grain - .48) * vec3(.2, .3, .2) + (cells - .5) * vec3(.08, .2, .1);
  sun += pow(mu, 3.) * vec3(.07, .09, .1) * (1. + heat);
  float disc = smoothstep(px, -px, r - 1.);
  over(c, vec4(min(sun, 1.) * disc, disc));

  // The moon is only visible against the sun, as in the sky.
  float shade = smoothstep(px * 1.5, -px * 1.5, m - 1.025) * smoothstep(px, -px, r - 1.012);
  float maria = fbm((p - moon) * 2.6 + 7.);
  vec3 earthshine = vec3(.035, .038, .046) + maria * vec3(.03, .032, .038) * total;
  over(c, vec4(earthshine * shade, shade));

  // Chromosphere and prominences, lit only in totality.
  float flame = pow(fbm(axis * 5.5 + 12.), 3.) * .34;
  float rim = smoothstep(px * 2., 0., abs(r - 1.012) - flame * .22) * total * (.25 + flame * 4.);
  c.rgb += vec3(1, .3, .32) * rim * .6;

  // Diamond ring: the last bead of sunlight on the limb.
  float bead = smoothstep(.004, .03, gap) * smoothstep(.17, .05, gap);
  vec2 q = p + normalize(moon + path * 1e-4) * 1.0;
  float d = length(q);
  vec2 s = mat2(.94, .34, -.34, .94) * q;
  float star = exp(-d * d * 60.) * 2.4 + .06 / (d * d + .02) * exp(-d * 2.4);
  star += exp(-abs(s.y) * 38.) * exp(-abs(s.x) * 2.4) * .9;
  star = 1. - exp(-star * bead * 1.5);
  over(c, vec4(vec3(1, .965, .9) * star, star) * frame);
  color = clamp(c + (hash(gl_FragCoord.xy) - .5) / 255. * step(.004, c.a), 0., 1.);
}`

function createSky(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false })
  const program = gl?.createProgram()
  if (!gl || !program) return
  const sources = [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const
  for (const [type, source] of sources) {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  gl.useProgram(program)
  const names = ["size", "travel", "time", "heat"] as const
  const at = names.map((name) => gl.getUniformLocation(program, name))
  return {
    draw(...values: number[]) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      for (const [i, value] of values.entries()) gl.uniform1f(at[i], value)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy: () => gl.deleteProgram(program),
  }
}

export default function AnimatedThemeTogglerEclipse() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hoverRef = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const sky = canvas && createSky(canvas)
    if (!canvas || !sky) return
    const root = document.documentElement
    const still = window.matchMedia("(prefers-reduced-motion: reduce)")
    const isDark = () => root.classList.contains("dark")
    let dark = isDark()
    let travel = dark ? 0 : -1
    let move = { from: travel, to: travel, start: 0 }
    let heat = 0
    let raf = 0

    canvas.width = SIZE * Math.min(window.devicePixelRatio || 1, 2)
    canvas.height = canvas.width

    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - move.start) / 2100))
      // Slow down around totality, where the diamond ring appears.
      const eased = dark ? 1 - (1 - t) ** 2.6 : t ** 2.1
      travel = still.matches
        ? move.to
        : move.from + (move.to - move.from) * eased
      if (t === 1 && travel === 1) move = { from: -1, to: -1, start: 0 }
      heat += (Number(hoverRef.current) - heat) * 0.08
      sky.draw(canvas.width, travel, still.matches ? 0 : now / 1000, heat)
      raf = still.matches ? 0 : requestAnimationFrame(frame)
    }
    const theme = new MutationObserver(() => {
      if (dark === isDark()) return
      dark = !dark
      const exit = travel < 0 ? -1 : 1
      move = { from: travel, to: dark ? 0 : exit, start: performance.now() }
      if (!raf) raf = requestAnimationFrame(frame)
    })
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      raf = entry.isIntersecting ? requestAnimationFrame(frame) : 0
    })
    theme.observe(root, { attributes: true, attributeFilter: ["class"] })
    view.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      theme.disconnect()
      view.disconnect()
      sky.destroy()
    }
  }, [])

  return (
    <div className="relative grid size-[236px] place-items-center">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      <AnimatedThemeToggler
        aria-label="Dark mode"
        duration={900}
        onPointerEnter={() => {
          hoverRef.current = true
        }}
        onPointerLeave={() => {
          hoverRef.current = false
        }}
        className="focus-visible:outline-foreground/60 relative size-24 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-8 [&>svg]:hidden"
      />
      <p
        aria-hidden="true"
        className="text-muted-foreground pointer-events-none absolute bottom-0 text-[13px] font-medium tracking-tight"
      >
        <span className="dark:hidden">Light</span>
        <span className="hidden dark:inline">Dark</span>
      </p>
    </div>
  )
}
