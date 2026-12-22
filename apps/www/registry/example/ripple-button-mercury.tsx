"use client"

import { useEffect, useRef, type MouseEvent } from "react"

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

float waves(vec2 p) {
  float h = 0.;
  for (int i = 0; i < 6; i++) {
    float t = taps[i].z;
    if (t < 0.) continue;
    float d = distance(p, taps[i].xy * size) - 300. * (1. - exp(-1.5 * t));
    h += cos(d * .3) * exp(d > 0. ? -d * d / 60. : d / 32.) * exp(-1.2 * t);
  }
  return h;
}

// 0 behind the label, 1 away from it.
float calm(vec2 p) {
  return smoothstep(0., 14., length(max(abs(p - size / 2.) - vec2(41, 8), 0.)));
}

float height(vec2 p) {
  float edge = clamp(-box(p, size.y / 2.) / 13., 0., 1.);
  float pool = sin(p.x * .045 + p.y * .07) + sin(p.x * .03 - p.y * .11 + .6);
  return 10. * sqrt(1. - (1. - edge) * (1. - edge)) + .8 * pool + 3.4 * waves(p) * mix(.4, 1., calm(p));
}

vec3 studio(float up) {
  float tone = mix(.1, .82, smoothstep(-.75, -.1, up));
  tone = mix(tone, .98, smoothstep(-.05, .2, up));
  tone = mix(tone, .5, smoothstep(.35, .62, up));
  tone = mix(tone, 1.06, smoothstep(.7, .8, up));
  tone = mix(tone, .72, smoothstep(.9, 1., up));
  return tone * mix(vec3(1.02, 1., .97), vec3(.93, .98, 1.06), smoothstep(-.5, .5, up));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * density - gl_FragCoord.y) / density;
  vec2 slope = vec2(height(p + vec2(.5, 0)) - height(p - vec2(.5, 0)), height(p + vec2(0, .5)) - height(p - vec2(0, .5)));
  vec3 n = normalize(vec3(-slope, 1));
  float up = -2. * n.z * n.y - .5 * n.x;
  vec3 c = vec3(studio(up).r, studio(up + .02).g, studio(up + .045).b);
  color = vec4(max(c, .56 * (1. - calm(p))), 1);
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

export default function RippleButtonMercury() {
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
      className="group isolate h-[54px] w-[180px] max-w-full rounded-full border-0 bg-linear-to-b from-white to-[#aab0bb] p-0 shadow-[0_0_0_1px_#2b303b59,0_2px_3px_#0f172a40,0_14px_22px_-10px_#0f172a73] transition-[scale,translate,filter] duration-200 ease-out hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-500 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97] [&>div]:size-full"
    >
      <span ref={host} aria-hidden="true" className="absolute inset-0" />
      <span className="relative flex size-full items-center justify-center gap-2 text-[15px] font-semibold tracking-tight text-[#0c0f16]">
        Get started
      </span>
    </RippleButton>
  )
}
