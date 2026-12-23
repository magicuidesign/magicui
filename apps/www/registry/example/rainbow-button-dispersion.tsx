"use client"

import { useEffect, useRef, type PointerEvent } from "react"
import { ArrowUpRight } from "lucide-react"
import { useReducedMotion } from "motion/react"

import { RainbowButton } from "@/registry/magicui/rainbow-button"

const margin = 44

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`

// Lengths are in CSS pixels from the centre. The lamp is an angle around the rim.
const fragment = `#version 300 es
precision highp float;
uniform vec2 size, hand;
uniform float ratio, lamp, split, press, power;
out vec4 color;
const float PI = 3.14159265;

float bell(float x) { return exp(-x * x); }

float around(vec2 p, float flat_, float r) {
  if (p.x > flat_) return 2. * flat_ + r * (PI * .5 + atan(p.y, p.x - flat_));
  if (p.x < -flat_) return 4. * flat_ + PI * r + r * mod(atan(p.y, p.x + flat_) - PI * .5, 2. * PI);
  return p.y < 0. ? p.x + flat_ : 3. * flat_ + PI * r - p.x;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / ratio - .5 * size / ratio;
  vec2 glass = .5 * size / ratio - ${margin}.;
  float r = glass.y, flat_ = glass.x - r, lap = 4. * flat_ + 2. * PI * r;
  float depth = r - length(p - vec2(clamp(p.x, -flat_, flat_), 0));
  float curve = pow(clamp(1. - depth / r, 0., 1.), 2.5);

  // A press dents the surface, which pulls everything seen through it.
  vec2 pull = p - hand;
  float near = exp(-dot(pull, pull) / 700.) * press;
  vec2 seen = (p - pull * near * .8) / r;
  float lens = depth - near * 7.;
  float place = around(p, flat_, r) - lamp / (2. * PI) * lap;
  float lampX = glass.x * cos(lamp - 2.2);

  // Each wavelength bends by its own amount. Where they overlap they stay white.
  vec3 light = vec3(0), spill = vec3(0), total = vec3(0);
  for (float i = 0.; i < 20.; i++) {
    float wave = i / 19., bend = (wave - .5) * (.5 + split);
    vec3 tint = clamp(1.5 - abs(4. * wave - vec3(.6, 2., 3.4)), 0., 1.) + vec3(.35, 0, 0) * smoothstep(.8, 1., wave);
    total += tint;

    // The rim focuses the lamp into a crescent, and an echo on the far side.
    float gap = abs(mod(place + bend * 22. + lap * .5, lap) - lap * .5);
    float hot = bell(gap / 48.), echo = bell((lap * .5 - gap) / 36.);
    light += tint * hot * 2.8 * bell((lens - 1.1 - hot * (2.4 - bend * 5.)) / (.6 + hot * 1.7));
    light += tint * echo * 1.5 * bell((lens - 1. - echo * (1.4 + bend * 3.6)) / (.5 + echo * .9));

    // Two folded caustics cross the body.
    float y = seen.y * (1. + curve * .35), thin = .0042 + .003 * split;
    float a = y - .68 * sin(seen.x * .62 - lamp + .5 + bend * .32) - bend * .07;
    float b = y + .62 * cos(seen.x * .45 - lamp + bend * .4) - bend * .1;
    light += tint * thin / (a * a + thin) * (.06 + 1.5 * bell((p.x - lampX) / 50.));
    light += tint * .6 * thin / (b * b + thin * 1.2) * bell((p.x + lampX * .8) / 40.);

    // What leaves the glass lands on the page, away from the lamp.
    vec2 q = p - vec2(bend * 30. - lampX * .5, r + 5.);
    q.y += q.x * q.x / 300. - bend * 7.;
    spill += tint * (exp(-q.x * q.x / 520. - q.y * q.y / 60.) + .5 * exp(-q.x * q.x / 1500. - q.y * q.y / 220.));
  }
  light = 1. - exp(-light / total * 2.7 * power * mix(1., .3 + near * 1.6, press));
  light *= 1. - .66 * exp(-pow(abs(p.x) / 52., 8.) - pow(abs(p.y) / 15., 6.));
  spill = (1. - exp(-spill / total * 1.5 * power)) * vec3(1, .78, 1);
  spill *= smoothstep(${margin}., ${margin - 24}., -depth);

  float up = smoothstep(r, -r, p.y);
  vec3 body = mix(vec3(.02, .02, .03), vec3(.1, .105, .14), up * up * .7 + curve * .25);
  body += near * vec3(.2, .21, .27) * smoothstep(-16., 24., pull.y);
  body += (1. - body) * light + (1. - light) * bell((depth - .8) / .7) * (.14 + .4 * up);

  float reach = max(0., length(p - vec2(clamp(p.x, -flat_, flat_), 9. - press * 6.)) - r * .84);
  float shade = (.34 + press * .2) * exp(-reach * reach / (130. - press * 100.));
  float most = max(spill.r, max(spill.g, spill.b));
  color = mix(vec4(spill, max(most, shade + most * .62)), vec4(body, 1), smoothstep(-.5, .5, depth));
}`

export default function RainbowButtonDispersion() {
  const reduceMotion = useReducedMotion()
  const prism = useRef<HTMLCanvasElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const input = useRef({ hand: [0, 0], home: 0.9, kick: 0, pressed: false })

  useEffect(() => {
    const canvas = prism.current
    const gl = canvas?.getContext("webgl2")
    const program = gl?.createProgram()
    if (!canvas || !gl || !program) return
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

    const at = (name: string) => gl.getUniformLocation(program, name)
    const [size, hand] = [at("size"), at("hand")]
    const scalars = ["ratio", "lamp", "split", "press", "power"].map(at)
    const lamp = { x: input.current.home, v: 0 }
    const press = { x: 0, v: 0 }
    const spring = (
      s: typeof lamp,
      to: number,
      k: number,
      c: number,
      dt: number
    ) => {
      s.v += ((to - s.x) * k - s.v * c) * dt
      s.x += s.v * dt
    }
    let last = 0
    let frame = 0

    const draw = (now: number) => {
      const state = input.current
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      lamp.v += state.kick
      state.kick = 0
      const drift = state.pressed ? 0 : 0.35 * Math.sin(now / 1900)
      spring(
        lamp,
        state.home + drift,
        state.pressed ? 60 : 11,
        state.pressed ? 12 : 4.2,
        dt
      )
      spring(press, state.pressed ? 1 : 0, 420, state.pressed ? 38 : 20, dt)

      // Speed is what splits the light, so it closes to white as it settles.
      const speed = Math.min(Math.abs(lamp.v), 16)
      const ratio = Math.min(devicePixelRatio, 2)
      const split = (0.4 + speed * 0.05) * (1 - press.x)
      const width = Math.round(canvas.clientWidth * ratio)
      const height = Math.round(canvas.clientHeight * ratio)
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      gl.viewport(0, 0, width, height)
      gl.uniform2f(size, width, height)
      gl.uniform2f(hand, state.hand[0], state.hand[1])
      const values = [ratio, lamp.x, split, press.x, 0.8 + speed * 0.045]
      values.forEach((value, i) => gl.uniform1f(scalars[i], value))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      canvas.dataset.ready = ""

      const ghost = speed * 0.14 * Math.abs(Math.sin(lamp.x - 2.2))
      if (label.current) {
        label.current.style.filter =
          ghost > 0.15
            ? `drop-shadow(${ghost}px 0 #ff3d2ecc) drop-shadow(${-ghost}px 0 #2e7bffcc)`
            : ""
      }
      if (!reduceMotion) frame = requestAnimationFrame(draw)
    }
    const observer = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame)
      if (entries.at(-1)?.isIntersecting) frame = requestAnimationFrame(draw)
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      gl.deleteProgram(program)
    }
  }, [reduceMotion])

  // The lamp takes the short way round to the pointer.
  function touch(event: PointerEvent<HTMLButtonElement>, pressed?: boolean) {
    const box = event.currentTarget.getBoundingClientRect()
    const state = input.current
    const x = event.clientX - box.left - box.width / 2
    const y = event.clientY - box.top - box.height / 2
    state.hand = [x, y]
    if (pressed !== undefined) state.pressed = pressed
    if (event.type === "pointerleave") return
    const turn = Math.atan2(y * 1.5, x) + 2.3 - state.home
    state.home += Math.atan2(Math.sin(turn), Math.cos(turn))
  }

  return (
    <RainbowButton
      type="button"
      variant="outline"
      onPointerMove={touch}
      onPointerDown={(event) => touch(event, true)}
      onPointerUp={(event) => touch(event, false)}
      onPointerCancel={(event) => touch(event, false)}
      onPointerLeave={(event) => touch(event, false)}
      onClick={() => {
        input.current.home += 9.4
        input.current.kick += 6
      }}
      className="isolate h-14 w-[164px] max-w-full rounded-full border-0 bg-none p-0 text-white transition-[scale] duration-150 before:hidden focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 focus-visible:outline-solid active:opacity-100! motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-px -z-10 rounded-full bg-[linear-gradient(#1a1a22,#050508_60%)]"
      >
        <canvas
          ref={prism}
          className="peer absolute max-w-none"
          style={{
            inset: -margin - 1,
            width: `calc(100% + ${2 * margin + 2}px)`,
            height: `calc(100% + ${2 * margin + 2}px)`,
          }}
        />
        <span className="absolute -inset-px rounded-full shadow-[inset_0_2px_2px_-1px_#fff,inset_10px_5px_8px_-7px_#ffa34d,inset_-10px_-5px_8px_-7px_#4d7dff,inset_0_0_0_1px_#ffffff33,0_10px_18px_-6px_#5b3dff66] peer-data-ready:hidden" />
      </span>
      <span
        ref={label}
        className="flex items-center gap-1.5 text-base font-semibold tracking-[-0.015em] motion-reduce:group-active:opacity-70"
      >
        Explore
        <ArrowUpRight
          aria-hidden="true"
          strokeWidth={2.4}
          className="transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
        />
      </span>
    </RainbowButton>
  )
}
