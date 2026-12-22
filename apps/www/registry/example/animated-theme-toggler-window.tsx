"use client"

import { useEffect, useRef } from "react"

import { AnimatedThemeToggler } from "@/registry/magicui/animated-theme-toggler"

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

// A plaster wall lit through a window. "swing" is the light's angle: 0 is afternoon sun, 1 is moonlight.
const fragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float ratio, swing, time;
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
float plaster(vec2 p) { return noise(p * .22) * .5 + noise(p * .7) * .32 + noise(p * 1.9) * .18; }
mat2 turn(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }

// Soft-edged pane with half size b. "blur" is the width of the penumbra.
float pane(vec2 p, vec2 b, float blur) {
  vec2 e = smoothstep(b + blur, b - blur, abs(p));
  return e.x * e.y;
}
// Pointed leaf of length l along x, starting at the origin.
float leaf(vec2 p, float l, float w, float blur) {
  float t = clamp(p.x / l, 0., 1.);
  float edge = w * sin(3.1416 * pow(t, .8)) * (1. - .3 * t);
  float ends = smoothstep(-blur, blur, p.x) * smoothstep(l + blur, l - blur, p.x);
  return smoothstep(blur, -blur, abs(p.y + .06 * p.x * t) - edge) * ends;
}
float branch(vec2 p, vec2 root, float angle, float l, float blur, float seed) {
  float breeze = sin(time * .7 + seed) * .035 + sin(time * 1.7 + seed * 2.) * .012;
  p = turn(-angle - breeze) * (p - root);
  p.y -= p.x * p.x * .0016;
  float shade = smoothstep(blur + .8, 0., abs(p.y)) * step(0., p.x) * smoothstep(l, l - 8., p.x) * .8;
  for (int i = 0; i < 9; i++) {
    float k = float(i), side = mod(k, 2.) * 2. - 1.;
    vec2 q = p - vec2(l * (.16 + k * .1), 0);
    float flutter = sin(time * 1.3 + k * 1.9 + seed) * .07;
    float grow = 1. - .05 * k;
    shade = max(shade, leaf(turn(-side * (.72 - .03 * k) - flutter) * q, 40. * grow, 8.5 * grow, blur));
  }
  return shade;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio - size * .5;
  float a = mix(-.62, .56, swing);
  // Project the window along the light: it leans, slides and stretches with the angle.
  vec2 q = p - vec2(mix(64., 26., swing), mix(4., -6., swing));
  q = vec2(q.x - q.y * a, q.y + q.x * a * .3) / (1. + .1 * abs(a));

  float far = smoothstep(-90., 150., q.y);
  float blur = mix(1.6, 6., far);
  float light = 0.;
  for (int i = 0; i < 6; i++) {
    vec2 cell = vec2(float(i % 3) - 1., float(i / 3) - .5);
    light = max(light, pane(q - cell * vec2(76, 108), vec2(33, 49), blur));
  }
  float leaves = branch(q, vec2(132, -118), 2.62, 190., 2.2, 0.);
  leaves = max(leaves, .85 * branch(q, vec2(120, 40), 3.5, 165., 4.5, 2.4));
  leaves = max(leaves, .6 * branch(q, vec2(-130, -96), .42, 170., 8., 4.1));
  light *= 1. - leaves * .86;

  // Grazing light picks out the trowel marks.
  vec2 graze = vec2(sign(a) * 1.1, -1.);
  float relief = plaster(p) - plaster(p + graze);
  float night = smoothstep(.4, .75, swing), dusk = exp(-pow((swing - .42) / .17, 2.));

  vec3 wall = mix(vec3(.875, .842, .79), vec3(.066, .082, .118), night);
  vec3 beam = mix(vec3(.13, .125, .1), vec3(.15, .205, .3), night);
  wall *= 1. - .1 * dot(p / size, p / size) * 4.;
  wall = mix(wall, vec3(.45, .32, .29), dusk * .75);
  beam = mix(beam, vec3(.5, .2, .04), dusk);
  vec3 c = wall + beam * light;
  c += c * relief * (.07 + .2 * light);
  c += (hash(gl_FragCoord.xy) - .5) / 160.;
  color = vec4(c, 1);
}`

function createWall(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false })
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
  const at = (name: string) => gl.getUniformLocation(program, name)
  const [size, ratio, swing, time] = ["size", "ratio", "swing", "time"].map(at)
  return {
    draw(angle: number, seconds: number) {
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      const [w, h] = [canvas.clientWidth, canvas.clientHeight]
      if (canvas.width !== Math.round(w * scale)) {
        canvas.width = Math.round(w * scale)
        canvas.height = Math.round(h * scale)
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(size, w, h)
      gl.uniform1f(ratio, scale)
      gl.uniform1f(swing, angle)
      gl.uniform1f(time, seconds)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy: () => gl.deleteProgram(program),
  }
}

export default function AnimatedThemeTogglerWindow() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wall = canvas && createWall(canvas)
    if (!canvas || !wall) return
    const root = document.documentElement
    const still = window.matchMedia("(prefers-reduced-motion: reduce)")
    const target = () => Number(root.classList.contains("dark"))
    let swing = target()
    let move = { from: swing, to: swing, start: 0 }
    let raf = 0

    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - move.start) / 2200))
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2
      swing = still.matches
        ? move.to
        : move.from + (move.to - move.from) * eased
      wall.draw(swing, still.matches ? 0 : now / 1000)
      raf = still.matches ? 0 : requestAnimationFrame(frame)
    }
    const theme = new MutationObserver(() => {
      if (move.to === target()) return
      move = { from: swing, to: target(), start: performance.now() }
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
      wall.destroy()
    }
  }, [])

  return (
    <div className="relative flex h-[236px] w-full max-w-[416px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#e4dccf] p-6 text-[#2a231b] shadow-[0_24px_40px_-24px_#5b472c80,0_1px_3px_#5b472c33] transition-colors delay-800 duration-500 motion-reduce:transition-none dark:bg-[#121722] dark:text-[#e9eef8] dark:shadow-none">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[24px] shadow-[inset_0_0_0_1px_#0000000f] dark:shadow-[inset_0_0_0_1px_#ffffff14]"
      />
      <div className="relative">
        <p className="text-[13px] font-medium opacity-75">Focus</p>
        <p className="mt-1 text-[28px] leading-8 font-semibold tracking-[-0.03em]">
          Reading hour
        </p>
      </div>
      <div className="relative flex items-end justify-between gap-4">
        <div className="text-[13px] leading-5 font-medium">
          <p>42 min left</p>
          <p className="opacity-75">Notifications are paused</p>
        </div>
        <AnimatedThemeToggler
          aria-label="Dark mode"
          duration={1100}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-[#2a231b] text-[#fbf4e8] shadow-[0_6px_14px_-4px_#3b2a1580] transition-[scale,background-color,color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#2a231b] motion-safe:hover:scale-105 motion-safe:active:scale-95 dark:bg-[#e9eef8] dark:text-[#141a26] dark:shadow-[0_6px_18px_-4px_#000] dark:focus-visible:outline-[#e9eef8] [&>svg]:size-[18px]"
        />
      </div>
    </div>
  )
}
