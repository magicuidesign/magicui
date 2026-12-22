"use client"

import { useEffect, useRef, type MouseEvent } from "react"
import { ArrowRight } from "lucide-react"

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
    h += cos(d * .34) * exp(d > 0. ? -d * d / 60. : d / 30.) * exp(-1.3 * t);
  }
  return h;
}

// 0 behind the label, 1 away from it.
float calm(vec2 p) {
  return smoothstep(0., 14., length(max(abs(p - size / 2.) - vec2(44, 8), 0.)));
}

// Caps brightness behind the label so the text keeps its contrast.
vec3 legible(vec3 c, vec2 p) {
  c = clamp(c, 0., 1.);
  float light = dot(pow(c, vec3(2.2)), vec3(.21, .72, .07));
  return mix(c * min(1., pow(.13 / max(light, .001), .4545)), c, calm(p));
}

float height(vec2 p) {
  float edge = clamp(-box(p, size.y / 2.) / 15., 0., 1.);
  return 10. * sqrt(1. - (1. - edge) * (1. - edge)) + 4.2 * waves(p) * mix(.5, 1., calm(p));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * density - gl_FragCoord.y) / density;
  vec2 slope = vec2(height(p + vec2(.5, 0)) - height(p - vec2(.5, 0)), height(p + vec2(0, .5)) - height(p - vec2(0, .5)));
  vec3 n = normalize(vec3(-slope, 1));
  vec2 q = (p + n.xy * 18.) / size;
  float edge = -box(p, size.y / 2.);

  vec3 c = mix(vec3(.2, .36, 1.), vec3(.03, .07, .72), smoothstep(.1, .6, q.y));
  c = mix(c, vec3(.2, .66, 1.), smoothstep(.62, 1.25, q.y + .12 * sin(q.x * 5.)));
  c += vec3(.2, .55, 1.) * max(waves(p), 0.) * mix(.12, .6, calm(p));
  float sky = max(dot(n, normalize(vec3(-.25, -.8, .55))), 0.);
  c += vec3(.8, .92, 1.) * smoothstep(.8, .99, sky) * smoothstep(1.5, 3.5, edge) * .9 * mix(.25, 1., calm(p));
  c += vec3(.55, .75, 1.) * exp(-abs(edge - .7) * 1.6) * (1. - p.y / size.y) * .8;
  c += vec3(.4, .8, 1.) * pow(max(dot(n, normalize(vec3(.2, .8, .5))), 0.), 6.) * .5;
  color = vec4(legible(c, p), 1);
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

export default function RippleButtonLiquid() {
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
      className="group isolate h-[54px] w-[188px] max-w-full rounded-full border-0 bg-linear-to-b from-[#3b66ff] to-[#0a1fc4] p-0 shadow-[0_1px_2px_#0a1a8066,0_14px_26px_-10px_#1d4bffb3] transition-[scale,translate,filter] duration-200 ease-out hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97] [&>div]:size-full"
    >
      <span ref={host} aria-hidden="true" className="absolute inset-0" />
      <span className="relative flex size-full items-center justify-center gap-2 text-[15px] font-semibold tracking-tight text-white text-shadow-[0_1px_2px_#04127a99]">
        Continue
        <ArrowRight
          aria-hidden="true"
          size={17}
          strokeWidth={2.4}
          className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
        />
      </span>
    </RippleButton>
  )
}
