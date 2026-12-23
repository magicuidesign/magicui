"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { RainbowButton } from "@/registry/magicui/rainbow-button"

const CANVAS = { width: 310, height: 154 }

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

const fragment = `#version 300 es
precision highp float;
uniform float edge[16], pointer[2], origin[1], sweep[1], scale[1], press[1], front[1], energy[1], time[1];
out vec4 color;
const vec2 body = vec2(95, 27);

float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
// Deepens the colour inside the rim so white text keeps its contrast.
vec3 readable(vec3 c, float edge) {
  float limit = mix(.17, 1., smoothstep(-8., 2., edge));
  const vec3 luma = vec3(.2126, .7152, .0722);
  float excess = max(log(dot(pow(c, vec3(2.2)), luma) / limit), 0.);
  c = pow(c, vec3(1. + excess * .9));
  return c * pow(min(1., limit / max(dot(pow(c, vec3(2.2)), luma), .001)), .4545);
}
// The soft light behind the glass: indigo at rest, sunrise once joined.
vec3 backdrop(vec2 p, float joined, float open) {
  float a = .5 + .5 * sin(p.x * .024 + p.y * .02 + time[0]), b = .5 + .5 * sin(p.x * .03 - p.y * .025 - time[0] * .7 + 2.);
  vec3 night = mix(vec3(.09, .06, .4), vec3(.3, .08, .6), a);
  night = mix(night, mix(vec3(.05, .35, 1), vec3(.7, .16, 1), b), open);
  vec3 dawn = mix(vec3(.6, .04, .62), vec3(.78, .05, .22), smoothstep(-70., 70., p.x + 60. * (a - .5)));
  vec3 rim = mix(mix(vec3(.72, .16, 1), vec3(1, .14, .6), b), mix(vec3(1, .22, .2), vec3(1, .6, .12), b), smoothstep(-40., 40., p.x));
  dawn = mix(dawn, rim, open);
  return mix(night, dawn, joined);
}
// Every rib is a cylindrical lens. A narrower rib bends the light harder.
vec3 ribs(vec2 p) {
  int rib = 0;
  for (int i = 1; i < 15; i++) if (p.x >= edge[i]) rib = i;
  float width = max(edge[rib + 1] - edge[rib], 3.), squeeze = 12.67 / width - 1.;
  float t = clamp((p.x - edge[rib]) / width * 2. - 1., -1., 1.);
  float quiet = smoothstep(20., 80., abs(p.x));
  float bend = mix(12., 34., quiet) * (1. + 1.2 * squeeze);
  float middle = edge[rib] + width * .5;
  float joined = smoothstep(0., 70., front[0] - sweep[0] * abs(middle - origin[0]));
  vec3 c = backdrop(vec2(middle - t * (.6 + .4 * t * t) * bend, p.y), joined, smoothstep(18., 88., abs(middle)));
  c *= 1. + max(squeeze, -.4) * .9 + energy[0] * .5;
  c *= 1. - mix(.3, .5, quiet) * pow(abs(t), 5.);
  c /= max(1., max(c.r, max(c.g, c.b)));
  c += mix(.07, .2, quiet) * exp(-pow((t + .5) / .2, 2.)) * (1. + 2. * max(squeeze, 0.));
  return clamp(c, 0., 1.);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x / scale[0] - 155., 92. - gl_FragCoord.y / scale[0]);
  float d = box(p, body, 16.);
  vec2 finger = p - vec2(pointer[0], pointer[1]);
  float touch = press[0] * exp(-dot(finger, finger) / 700.);
  vec2 q = p - vec2(finger.x * .62 * touch, 0);

  vec3 c = ribs(q);
  c += touch * vec3(.3, .22, .45);
  c = readable(min(c, 1.), d);
  c += .16 * smoothstep(-8., -27., p.y);
  c += smoothstep(1.6, .2, abs(d + .9)) * mix(.55, .14, smoothstep(-27., 12., p.y));

  // The page is lit through the glass, brightest where the wave squeezes the ribs.
  float wave = 0.;
  for (int i = 0; i < 15; i++) {
    float away = (edge[i] + edge[i + 1]) * .5 - p.x;
    wave += max(12.67 / max(edge[i + 1] - edge[i], 3.) - 1., 0.) * exp(-away * away / 700.);
  }
  vec3 spill = backdrop(vec2(p.x, 10), smoothstep(0., 70., front[0] - sweep[0] * abs(p.x - origin[0])), 1.);
  float power = energy[0] * .5 + min(wave, 1.) * .7 + touch;
  float gap = max(box(p - vec2(0, 7), body - vec2(6, 2), 15.), 0.);
  float alpha = min(.95, (.42 + .5 * power) * exp(-gap / (9. + 7. * energy[0]))) * smoothstep(54., 30., gap) * smoothstep(-62., -38., p.y);
  color = mix(vec4(spill * alpha, alpha), vec4(min(c, 1.), 1), smoothstep(.5, -.5, d));
}`

/** Rib edges are masses on a string, so a click travels through them as a wave. */
function createGlass() {
  const rest = Array.from({ length: 16 }, (_, i) => (i / 15 - 0.5) * 190)
  const offset = new Float32Array(16)
  const velocity = new Float32Array(16)
  let [press, front, energy, time] = [0, 0, 0, 0]
  let [x, y, origin, down, joined] = [0, 0, 0, false, false]

  function step(dt: number, still: boolean) {
    if (still) {
      front = Math.min(70, Math.max(0, front + (joined ? 200 : -200) * dt))
      energy = 0
      return
    }
    press += (Number(down) - press) * 16 * dt
    energy -= energy * 2.4 * dt
    time += dt * (0.22 + 1.6 * energy)
    front = Math.min(270, Math.max(0, front + (joined ? 380 : -380) * dt))
    const before = offset.slice()
    for (let i = 1; i < 15; i++) {
      const pull = before[i - 1] + before[i + 1] - 2 * before[i]
      velocity[i] += (900 * pull - 18 * before[i] - 2.6 * velocity[i]) * dt
      offset[i] += velocity[i] * dt
    }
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
      joined = next
      if (keyboard) x = y = 0
      if (front === 0 || front === 270) origin = x
      if (!next) front = Math.min(front, 165 + Math.abs(origin))
      energy = Math.min(2, energy + 1)
      for (const [i, edge] of rest.entries()) {
        const away = (edge - x) / 24
        velocity[i] += 560 * away * Math.exp(-(away ** 2) / 2)
      }
    },
    frame(delta: number, still: boolean) {
      for (let i = 0; i < 4; i++) step(delta / 4, still)
      return {
        edge: rest.map((edge, i) => edge + offset[i]),
        pointer: [x, y],
        origin: [origin],
        sweep: [still ? 0 : 1],
        press: [press],
        front: [front],
        energy: [Math.min(energy, 1.6)],
        time: [time],
      }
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

export default function RainbowButtonFluted() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [joined, setJoined] = useState(false)
  const [glass] = useState(createGlass)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    if (!canvas.current) return
    return paint(canvas.current, (delta) => glass.frame(delta, still))
  }, [glass, still])

  return (
    <RainbowButton
      type="button"
      variant="outline"
      aria-label="Join the waitlist"
      aria-pressed={joined}
      onPointerDown={glass.press}
      onPointerUp={glass.lift}
      onPointerLeave={glass.lift}
      onClick={(event) => {
        glass.release(!joined, event.detail === 0)
        setJoined(!joined)
      }}
      className="isolate h-[54px] w-[190px] rounded-[16px] border-0 bg-none p-0 transition-[scale] duration-200 before:hidden focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 focus-visible:outline-solid active:opacity-100 motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(90deg,#1c2fb8,#2a1466_35%,#2a1466_65%,#7a1fb8)]"
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute -top-[35px] -left-[60px] -z-10 max-w-none"
        style={CANVAS}
      />
      <span className="grid place-items-center text-[15px] font-semibold tracking-[-0.01em] text-white *:col-start-1 *:row-start-1 *:transition-[opacity,filter,translate] *:duration-300">
        <span
          className={cn(
            joined && "opacity-0 blur-[3px] motion-safe:-translate-y-2"
          )}
        >
          Join the waitlist
        </span>
        <span
          className={cn(
            !joined && "opacity-0 blur-[3px] motion-safe:translate-y-2"
          )}
        >
          You’re on the list
        </span>
      </span>
    </RainbowButton>
  )
}
