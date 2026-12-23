"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { Check } from "lucide-react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { RainbowButton } from "@/registry/magicui/rainbow-button"

const CANVAS = { width: 296, height: 152 }

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

const fragment = `#version 300 es
precision highp float;
uniform float blob[18], pool[4], press[1], scale[1], energy[1], time[1];
out vec4 color;
const vec2 body = vec2(88, 26);
const vec3 warm[6] = vec3[6](vec3(1,.52,.02), vec3(.96,.24,.01), vec3(.92,.06,.2),
  vec3(.86,.02,.46), vec3(.5,.08,1), vec3(.95,.12,.56));
const vec3 cool[6] = vec3[6](vec3(0,.72,1), vec3(0,.44,.95), vec3(.1,.2,1),
  vec3(.46,.08,1), vec3(.04,.36,1), vec3(0,.74,.98));

float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
// Deepens the colour inside the rim so white text keeps its contrast.
vec3 readable(vec3 c, float edge) {
  float limit = mix(.175, 1., smoothstep(-8. - 3. * min(energy[0], 1.), 2., edge));
  const vec3 luma = vec3(.2126, .7152, .0722);
  float excess = max(log(dot(pow(c, vec3(2.2)), luma) / limit), 0.);
  c = pow(c, vec3(1. + excess * .9));
  return c * pow(min(1., limit / max(dot(pow(c, vec3(2.2)), luma), .001)), .4545);
}
// Warm turns cool by way of violet, never through grey.
vec3 shift(vec3 a, vec3 b, float t) {
  const vec3 violet = vec3(.66, .06, 1);
  return mix(mix(a, violet, t), mix(violet, b, t), t);
}
// Six drifting colours, blended by distance in linear light.
vec3 mesh(vec2 p, float touch) {
  float t = time[0], amount = 5. + 9. * min(energy[0], 1.3);
  p += amount * sin(p.yx * .05 + vec2(t, -t * .8)) + amount * .5 * sin(p.yx * .11 + vec2(-t, t * 1.3));
  vec3 sum = vec3(0);
  float weight = 1e-5;
  for (int i = 0; i < 6; i++) {
    vec2 away = p - vec2(blob[i * 3], blob[i * 3 + 1]);
    float far = dot(away, away), w = exp(-far / 1050.) + .05 / (1. + far / 800.);
    sum += w * pow(shift(warm[i], cool[i], blob[i * 3 + 2]), vec3(2.2));
    weight += w;
  }
  vec3 c = sum / weight;
  vec2 finger = p - vec2(pool[0], pool[1]);
  float bright = pool[3] * exp(-dot(finger, finger) / (pool[2] * pool[2]));
  c = mix(c * (1. - .78 * press[0] * touch + 2.6 * bright), vec3(1, .85, .8), .2 * min(bright, 1.) * touch);
  return pow(c / max(1., max(c.r, max(c.g, c.b))), vec3(.4545));
}
void main() {
  vec2 p = vec2(gl_FragCoord.x / scale[0] - 148., 92. - gl_FragCoord.y / scale[0]);
  float d = box(p, body, 26.), power = min(energy[0], 1.6);

  // The page is lit by the nearest colour in the mesh.
  vec2 near = p - vec2(0, 7);
  float gap = max(box(near, body - vec2(6, 2), 24.), 0.);
  vec3 spill = mesh(clamp(p, -body + 6., body - 6.), 0.);
  float alpha = (.5 + .4 * power) * exp(-gap / (8. + 9. * power)) * smoothstep(58., 30., gap);
  alpha = min(alpha, .95) * smoothstep(-60., -36., p.y);

  vec3 c = mesh(p, 1.);
  float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
  c += (grain - .5) * .09;
  c += .28 * smoothstep(-4., -26., p.y) * smoothstep(0., -9., d);
  c = readable(clamp(c, 0., 1.), d);
  c += smoothstep(1.6, .2, abs(d + .9)) * mix(.6, .18, smoothstep(-26., 14., p.y));
  color = mix(vec4(spill * alpha, alpha), vec4(min(c, 1.), 1), smoothstep(.5, -.5, d));
}`

const homes = [
  [-80, 16, 78, -14],
  [-46, -14, 40, 16],
  [-10, 18, 6, -18],
  [24, -16, -24, 16],
  [82, 8, -52, -12],
  [54, 20, -84, 12],
]

/** Colours are weights on springs. Pressing pulls them in, releasing throws them out. */
function createFluid() {
  const blobs = homes.map(([x, y]) => ({ x, y, vx: 0, vy: 0, mix: 0 }))
  let [press, front, energy, time, radius, spread] = [0, 0, 0, 0, 150, 0]
  let [x, y, down, subscribed] = [0, 0, false, false]

  function step(dt: number, still: boolean) {
    const on = Number(subscribed)
    if (still) {
      for (const blob of blobs) blob.mix += (on - blob.mix) * 14 * dt
      energy = 0
      return
    }
    press += (Number(down) - press) * 16 * dt
    energy -= energy * 2.1 * dt
    time += dt * (0.5 + 3 * energy)
    front = Math.min(260, Math.max(0, front + (on ? 420 : -420) * dt))
    spread += ((down ? 26 : 170) - radius) * (down ? 420 : 70) * dt
    spread -= spread * (down ? 34 : 12) * dt
    radius += spread * dt
    for (const [i, blob] of blobs.entries()) {
      const [warmX, warmY, coolX, coolY] = homes[i]
      const far = Math.hypot(blob.x - x, blob.y - y)
      const target = Math.min(1, Math.max(0, (front - far) / 60))
      blob.mix += (target - blob.mix) * 9 * dt
      const homeX =
        warmX + (coolX - warmX) * blob.mix + 12 * Math.sin(time * 0.7 + i * 2)
      const homeY =
        warmY + (coolY - warmY) * blob.mix + 7 * Math.cos(time * 0.9 + i)
      const pull = press * 60 * Math.exp(-far / 70)
      blob.vx += ((homeX - blob.x) * 26 + (x - blob.x) * pull) * dt
      blob.vy += ((homeY - blob.y) * 26 + (y - blob.y) * pull) * dt
      blob.vx -= blob.vx * 5 * dt
      blob.vy -= blob.vy * 5 * dt
      blob.x += blob.vx * dt
      blob.y += blob.vy * dt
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
      subscribed = next
      if (keyboard) x = y = 0
      if (!next) front = Math.min(front, 148 + Math.abs(x))
      energy = Math.min(2, energy + 1)
      for (const blob of blobs) {
        const [dx, dy] = [blob.x - x, blob.y - y]
        const force = 520 / (Math.hypot(dx, dy) + 24)
        blob.vx += (dx - dy * 1.4) * force
        blob.vy += (dy + dx * 0.5) * force * 0.6
      }
    },
    frame(delta: number, still: boolean) {
      for (let i = 0; i < 4; i++) step(delta / 4, still)
      return {
        blob: blobs.flatMap(({ x, y, mix }) => [x, y, mix]),
        pool: [x, y, radius, press * 0.9 + Math.min(energy, 1.4) * 0.6],
        press: [press],
        energy: [energy],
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

export default function RainbowButtonMesh() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [subscribed, setSubscribed] = useState(false)
  const [fluid] = useState(createFluid)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    if (!canvas.current) return
    return paint(canvas.current, (delta) => fluid.frame(delta, still))
  }, [fluid, still])

  return (
    <RainbowButton
      type="button"
      variant="outline"
      aria-label="Subscribe"
      aria-pressed={subscribed}
      onPointerDown={fluid.press}
      onPointerUp={fluid.lift}
      onPointerLeave={fluid.lift}
      onClick={(event) => {
        fluid.release(!subscribed, event.detail === 0)
        setSubscribed(!subscribed)
      }}
      className="isolate h-[52px] w-[176px] rounded-full border-0 bg-none p-0 transition-[scale] duration-200 before:hidden focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fuchsia-500 focus-visible:outline-solid active:opacity-100 motion-safe:active:scale-[.97] motion-reduce:transition-none dark:bg-none"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(100deg,#d9480f,#c2104f_35%,#b00d6b_65%,#7a1fd0)]"
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute -top-[34px] -left-[60px] -z-10 max-w-none"
        style={CANVAS}
      />
      <span className="grid place-items-center text-[15px] font-semibold tracking-[-0.01em] text-white *:col-start-1 *:row-start-1 *:transition-[opacity,filter,translate] *:duration-300">
        <span
          className={cn(
            subscribed && "opacity-0 blur-[3px] motion-safe:-translate-y-2"
          )}
        >
          Subscribe
        </span>
        <span
          className={cn(
            "flex items-center gap-2",
            !subscribed && "opacity-0 blur-[3px] motion-safe:translate-y-2"
          )}
        >
          <Check aria-hidden="true" strokeWidth={3} />
          Subscribed
        </span>
      </span>
    </RainbowButton>
  )
}
