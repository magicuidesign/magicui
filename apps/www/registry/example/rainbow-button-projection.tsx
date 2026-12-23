"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { RainbowButton } from "@/registry/magicui/rainbow-button"

const CANVAS = { width: 304, height: 190 }

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

const fragment = `#version 300 es
precision highp float;
uniform float heat[24], pointer[2], scale[1], press[1], phase[1], time[1];
out vec4 color;
const vec2 body = vec2(88, 27);
const float reach = 76.;

vec3 spectrum(float t) {
  vec3 stops[6] = vec3[6](vec3(0,.74,1), vec3(.1,.34,1), vec3(.5,.18,1),
    vec3(.96,.08,.76), vec3(1,.16,.3), vec3(1,.52,.04));
  t = fract(t) * 6.;
  int i = int(t);
  return mix(stops[i], stops[(i + 1) % 6], smoothstep(0., 1., fract(t)));
}
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
float caustics(vec2 p) {
  p += 7. * sin(p.yx * .06 + time[0] * vec2(.7, -.5)) + 4. * sin(p.yx * .13 - time[0] * vec2(.6, .8));
  return pow(1. - abs(sin(p.x * .04 + p.y * .08)), 2.) + pow(1. - abs(sin(p.x * .05 - p.y * .06)), 2.);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x / scale[0] - 152., 139. - gl_FragCoord.y / scale[0]);
  float x = p.x / reach * .5 + .5, cell = clamp(x, 0., .999) * 23.;
  float hot = mix(heat[int(cell)], heat[int(cell) + 1], fract(cell));
  vec3 hue = spectrum(x * .8 + phase[0]);

  // The slit is an area light: every cell lights the page with its own colour.
  vec3 light = vec3(0);
  float drop = p.y - body.y + 3., total = 1e-4;
  for (int i = 0; i < 24; i++) {
    float u = float(i) / 23.;
    vec2 ray = vec2(p.x - mix(-reach, reach, u), max(drop, 0.) + 2.);
    float r = length(ray);
    float power = heat[i] * ray.y * ray.y / (r * r * r) * exp(-r / (15. + 17. * heat[i]));
    total += power;
    light += power * spectrum(u * .8 + phase[0]);
  }
  float ripple = caustics(p) * smoothstep(2., 26., drop) * smoothstep(80., 30., drop);
  float alpha = 1. - exp(-total * smoothstep(-2., 5., drop) * (6.6 + 2.2 * ripple));
  float shade = .3 * exp(-max(box(p - vec2(0, 3), body, 16.), 0.) / 4.);
  vec4 page = vec4(light / total * alpha, alpha + (1. - alpha) * shade);

  page *= smoothstep(152., 108., abs(p.x)) * smoothstep(138., 96., p.y);

  // Dark glass that catches the light it casts.
  float ends = smoothstep(reach + 2., reach - 24., abs(p.x)), up = 22.5 - p.y;
  vec3 glass = mix(vec3(.13, .13, .16), vec3(.025, .025, .035), smoothstep(-27., 16., p.y));
  vec2 finger = p - vec2(pointer[0], pointer[1]);
  glass += hue * ends * hot * .7 * exp(-abs(up) / (3. + 4. * hot));
  glass += hue * press[0] * .5 * exp(-dot(finger, finger) / 420.);
  float d = box(p, body, 16.);
  glass += smoothstep(1.5, .2, abs(d + .8)) * mix(.45, .07, smoothstep(-27., 11., p.y));
  vec3 slit = mix(hue * (.45 + hot * .7), vec3(1), smoothstep(.55, 1.7, hot));
  glass = mix(glass, slit, exp(-up * up) * ends * min(1., .4 + hot));
  color = mix(page, vec4(min(glass, 1.), 1), smoothstep(.5, -.5, d));
}`

/** Heat along the slit: 24 coupled springs, lit by a front that leaves the pointer. */
function createLight() {
  const heat = new Float32Array(24).fill(0.14)
  const velocity = new Float32Array(24)
  let [press, front, phase, time] = [0, 0, 0, 0]
  let [x, y, down, live] = [0, 0, false, false]

  function distance(cell: number) {
    return Math.abs((cell / 23 - 0.5) * 152 - x)
  }

  function step(dt: number, still: boolean) {
    if (still) {
      const target = live ? 1 : 0.14
      for (const [i, value] of heat.entries()) {
        heat[i] = value + (target - value) * 12 * dt
      }
      velocity.fill(0)
      return
    }
    press += (Number(down) - press) * 18 * dt
    front = Math.min(210, Math.max(0, front + (live ? 560 : -400) * dt))
    const racing = front > 0 && front < 210 ? 2.2 : 0
    const before = heat.slice()
    let sum = 0
    for (let i = 0; i < 24; i++) {
      const far = distance(i)
      const lit = Math.min(1, Math.max(0, (front - far) / 36))
      const target =
        0.14 +
        lit * 0.86 +
        press * 1.1 * Math.exp(-((far / 28) ** 2)) +
        racing * Math.exp(-(((front - far) / 26) ** 2))
      const pull =
        before[Math.max(0, i - 1)] + before[Math.min(23, i + 1)] - 2 * before[i]
      velocity[i] +=
        (90 * (target - before[i]) + 900 * pull - 9 * velocity[i]) * dt
      heat[i] = Math.max(0, before[i] + velocity[i] * dt)
      sum += heat[i] / 24
    }
    time += dt * (0.4 + sum)
    phase -= dt * (0.015 + 0.05 * sum + 0.5 * Math.max(0, sum - 1))
  }

  return {
    press(event: PointerEvent<HTMLButtonElement>) {
      const box = event.currentTarget.getBoundingClientRect()
      x = event.clientX - box.left - box.width / 2
      y = event.clientY - box.top - box.height / 2
      down = true
    },
    lift() {
      down = false
    },
    release(next: boolean, keyboard: boolean) {
      live = next
      if (keyboard) x = y = 0
      if (!next) front = Math.min(front, 112 + Math.abs(x))
      for (let i = 0; i < 24; i++) {
        velocity[i] += (live ? 26 : 10) * Math.exp(-((distance(i) / 26) ** 2))
      }
    },
    frame(delta: number, still: boolean) {
      for (let i = 0; i < 4; i++) step(delta / 4, still)
      const pointer = [x, y]
      return { heat, pointer, press: [press], phase: [phase], time: [time] }
    },
  }
}

/** Runs the fragment shader while the canvas is on screen. */
function paint(
  canvas: HTMLCanvasElement,
  frame: (delta: number) => Record<string, Iterable<number>>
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

  const scale = Math.min(Math.max(devicePixelRatio, 1), 2)
  canvas.width = CANVAS.width * scale
  canvas.height = CANVAS.height * scale
  gl.viewport(0, 0, canvas.width, canvas.height)

  let request = 0
  let last = 0
  const draw = (now: number) => {
    request = requestAnimationFrame(draw)
    const uniforms = frame(Math.min(0.032, (now - last) / 1000))
    last = now
    for (const [name, value] of Object.entries({
      ...uniforms,
      scale: [scale],
    })) {
      gl.uniform1fv(gl.getUniformLocation(program, name), [...value])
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
    gl.deleteProgram(program)
  }
}

export default function RainbowButtonProjection() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const [light] = useState(createLight)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    if (!canvas.current) return
    return paint(canvas.current, (delta) => light.frame(delta, still))
  }, [light, still])

  return (
    <RainbowButton
      type="button"
      variant="outline"
      aria-label="Go live"
      aria-pressed={live}
      onPointerDown={light.press}
      onPointerUp={light.lift}
      onPointerLeave={light.lift}
      onClick={(event) => {
        light.release(!live, event.detail === 0)
        setLive(!live)
      }}
      className="isolate h-[54px] w-44 rounded-[16px] border-0 bg-none p-0 transition-[scale] duration-200 before:hidden focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 focus-visible:outline-solid active:opacity-100 motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-[inherit] bg-linear-to-b from-[#212129] to-[#08080b]"
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -left-16 -z-10 max-w-none"
        style={CANVAS}
      />
      <span className="grid place-items-center text-[15px] font-semibold tracking-[-0.01em] text-white *:col-start-1 *:row-start-1 *:transition-[opacity,filter,translate] *:duration-300">
        <span
          className={cn(
            live && "opacity-0 blur-[3px] motion-safe:-translate-y-2"
          )}
        >
          Go live
        </span>
        <span
          className={cn(
            !live && "opacity-0 blur-[3px] motion-safe:translate-y-2"
          )}
        >
          Live
        </span>
      </span>
    </RainbowButton>
  )
}
