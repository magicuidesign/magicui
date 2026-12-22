"use client"

import { useEffect, useRef, type MouseEvent } from "react"
import { ArrowUpRight } from "lucide-react"

import { RippleButton } from "@/registry/magicui/ripple-button"

const LIFETIME = 1.6

const VERTEX = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1);
}`

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float density;
uniform vec3 taps[6];
out vec4 color;

float box(vec2 p, float r) {
  vec2 q = abs(p - size / 2.) - size / 2. + r;
  return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - r;
}

// 0 behind the label, 1 away from it.
float calm(vec2 p) {
  return smoothstep(0., 14., length(max(abs(p - size / 2.) - vec2(31, 8), 0.)));
}

// Caps brightness behind the label so the text keeps its contrast.
vec3 legible(vec3 c, vec2 p) {
  c = clamp(c, 0., 1.);
  float light = dot(pow(c, vec3(2.2)), vec3(.21, .72, .07));
  return mix(c * min(1., pow(.13 / max(light, .001), .4545)), c, calm(p));
}

vec3 spectrum(float x) {
  return exp(-pow((x - vec3(.76, .5, .24)) * 3.6, vec3(2)));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * density - gl_FragCoord.y) / density;
  vec3 rings = vec3(0);
  float lens = 0.;
  for (int i = 0; i < 6; i++) {
    float t = taps[i].z;
    if (t < 0.) continue;
    float radius = 300. * (1. - exp(-1.5 * t));
    float d = distance(p, taps[i].xy * size) - radius;
    float fade = exp(-1.3 * t);
    float spread = 5. + 14. * t;
    rings += spectrum(d / spread / 2. + .5) * exp(-d * d / spread / spread) * fade;
    rings += .75 * exp(-d * d / 3.) * fade;
    rings += vec3(.3, .22, .7) * (d < 0. ? exp(d / 26.) : 0.) * fade * .7;
    lens += sin(clamp(d / 16., -1., 1.) * 3.14) * fade;
  }
  vec2 q = p + vec2(0, lens * 9.);
  float edge = -box(p, size.y / 2.);
  float y = q.y / size.y;
  vec3 glass = mix(vec3(.17, .17, .2), vec3(.035, .035, .05), smoothstep(0., .5, y));
  glass *= y < .46 ? 1. : .55;
  float x = clamp(p.x / size.x + lens * .06, 0., 1.);
  vec3 light = .28 + spectrum(x);
  glass += light * exp(-edge * .8) * smoothstep(.45, 1., p.y / size.y) * 1.3;
  glass += light * exp(-edge / 7.) * smoothstep(.4, 1., p.y / size.y) * .5;
  glass += exp(-abs(edge - .8) * 1.6) * smoothstep(.55, 0., p.y / size.y) * .6;
  color = vec4(legible(glass + rings * mix(.5, 1., calm(p)), p), 1);
}`

function createSurface(host: HTMLElement) {
  const canvas = document.createElement("canvas")
  const gl = canvas.getContext("webgl2")
  if (!gl) return
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  gl.useProgram(program)
  canvas.className = "size-full"
  host.append(canvas)

  let taps: { x: number; y: number; start: number }[] = []
  let frame = 0

  function draw() {
    if (!gl) return
    const now = performance.now()
    taps = taps.filter((tap) => now - tap.start < LIFETIME * 1000)
    const data = new Float32Array(18).fill(-1)
    for (const [i, tap] of taps.entries()) {
      data.set([tap.x, tap.y, (now - tap.start) / 1000], i * 3)
    }
    gl.uniform3fv(gl.getUniformLocation(program, "taps"), data)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    frame = taps.length ? requestAnimationFrame(draw) : 0
  }

  const observer = new ResizeObserver(() => {
    const { offsetWidth: width, offsetHeight: height } = host
    const density = Math.max(2, devicePixelRatio)
    canvas.width = width * density
    canvas.height = height * density
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(gl.getUniformLocation(program, "size"), width, height)
    gl.uniform1f(gl.getUniformLocation(program, "density"), density)
    cancelAnimationFrame(frame)
    draw()
  })
  observer.observe(host)

  return {
    tap(x: number, y: number) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        host.animate({ opacity: [0.35, 1] }, 400)
        return
      }
      taps = [...taps.slice(-5), { x, y, start: performance.now() }]
      if (!frame) frame = requestAnimationFrame(draw)
    },
    destroy() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      canvas.remove()
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    },
  }
}

export default function RippleButtonPrism() {
  const host = useRef<HTMLSpanElement>(null)
  const surface = useRef<ReturnType<typeof createSurface>>(undefined)

  useEffect(() => {
    if (!host.current) return
    surface.current = createSurface(host.current)
    return () => surface.current?.destroy()
  }, [])

  function ripple(event: MouseEvent<HTMLButtonElement>) {
    const { left, top, width, height } =
      event.currentTarget.getBoundingClientRect()
    const keyboard = event.detail === 0
    surface.current?.tap(
      keyboard ? 0.5 : (event.clientX - left) / width,
      keyboard ? 0.5 : (event.clientY - top) / height
    )
  }

  return (
    <RippleButton
      type="button"
      rippleColor="transparent"
      onClick={ripple}
      className="group isolate h-[52px] w-[172px] max-w-full rounded-full border-0 bg-[#0b0b0f] p-0 shadow-[0_1px_1px_#0005,0_14px_26px_-12px_#7a4dff99,-26px_12px_24px_-18px_#19d3ff80,26px_12px_24px_-18px_#ff4d8d80] transition-[scale,translate,filter] duration-200 ease-out hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97] [&>div]:size-full"
    >
      <span ref={host} aria-hidden="true" className="absolute inset-0" />
      <span className="relative flex size-full items-center justify-center gap-2 text-[15px] font-semibold tracking-tight text-white text-shadow-[0_1px_3px_#000a]">
        Send
        <ArrowUpRight
          aria-hidden="true"
          size={17}
          strokeWidth={2.4}
          className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
        />
      </span>
    </RippleButton>
  )
}
