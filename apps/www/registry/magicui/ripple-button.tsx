"use client"

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react"

import { cn } from "@/lib/utils"

interface RippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** The color of the rippling waves. With `shader`, it colors the fallback ripple. */
  rippleColor?: string
  /** The time span of one ripple. A shader wave slows down in proportion. */
  duration?: string
  /**
   * A GLSL function, `vec3 surface(vec2 p)`, that paints the button and its waves.
   * See "Custom surface" for the helpers it can call.
   */
  shader?: string
}

type RippleItem = {
  x: number
  y: number
  size: number
  key: number
}

const DEFAULT_DURATION = "600ms"

function toMilliseconds(duration: string) {
  const value = parseFloat(duration) || 0
  return /[\d.]s\s*$/.test(duration) ? value * 1000 : value
}

function ButtonRipple({
  ripple,
  duration,
  rippleColor,
  onDone,
}: {
  ripple: RippleItem
  duration: string
  rippleColor: string
  onDone: (key: number) => void
}) {
  useEffect(() => {
    const timeout = setTimeout(() => {
      onDone(ripple.key)
    }, toMilliseconds(duration))

    return () => {
      clearTimeout(timeout)
    }
  }, [duration, onDone, ripple.key])

  const tint = (percent: number) =>
    `color-mix(in srgb, ${rippleColor} ${percent}%, transparent)`

  return (
    <span
      className="animate-rippling absolute rounded-full drop-shadow-[0_0_2px_#0003] motion-reduce:animate-none"
      style={
        {
          width: `${ripple.size}px`,
          height: `${ripple.size}px`,
          top: `${ripple.y}px`,
          left: `${ripple.x}px`,
          backgroundImage: `radial-gradient(closest-side, ${tint(16)}, ${tint(34)} 62%, ${tint(50)} 80%, ${tint(95)} 92%, ${tint(60)} 96%, transparent)`,
          transform: `scale(0)`,
          "--duration": duration,
        } as React.CSSProperties
      }
    />
  )
}

const MAX_TAPS = 8
/** Seconds until a shader wave has faded out. */
const LIFETIME = 1.6
/** Seconds the surface takes to dent under a press, and to relax if it is cancelled. */
const PRESS_TIME = 0.1

const VERTEX = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1);
}`

/** Everything a `surface` function can call. */
const HELPERS = `#version 300 es
precision highp float;
uniform vec2 size;           // The button in CSS pixels. p runs from 0 to size.
uniform float u_density;
uniform float u_radius;
uniform vec4 u_label;        // Center, half size.
uniform float u_ink;         // Luminance of the label color.
uniform vec4 u_taps[${MAX_TAPS}]; // Position, age in seconds, strength.
out vec4 u_color;

// Pixels from p to the front of wave i. Negative behind the front.
float u_front(int i, vec2 p) {
  float reach = max(300., 1.15 * length(size));
  return distance(p, u_taps[i].xy) - reach * (1. - exp(-1.5 * u_taps[i].z));
}

float u_fade(int i) {
  float t = u_taps[i].z;
  return u_taps[i].w * exp(-1.3 * t) * (1. - smoothstep(1., ${LIFETIME.toFixed(1)}, t));
}

// Glow of the wave front, 0 to 1. An offset moves it ahead of the wave.
float ring(vec2 p, float width, float offset) {
  float sum = 0.;
  for (int i = 0; i < ${MAX_TAPS}; i++) {
    float d = (u_front(i, p) - offset) / width;
    sum += exp(-d * d) * u_fade(i);
  }
  return sum;
}
float ring(vec2 p, float width) { return ring(p, width, 0.); }

// Glow trailing behind the front, 0 to 1.
float wake(vec2 p, float reach) {
  float sum = 0.;
  for (int i = 0; i < ${MAX_TAPS}; i++) {
    float d = u_front(i, p);
    sum += (1. - smoothstep(-1., 1., d)) * exp(min(d, 0.) / reach) * u_fade(i);
  }
  return sum;
}

// Height of damped water waves, -1 to 1.
float wave(vec2 p, float wavelength) {
  float sum = 0.;
  for (int i = 0; i < ${MAX_TAPS}; i++) {
    float d = u_front(i, p);
    float swell = mix(.5, 1., smoothstep(0., .25, u_taps[i].z));
    sum += swell * cos(d * 6.2832 / wavelength) * exp(d > 0. ? -d * d / 60. : d / 32.) * u_fade(i);
  }
  return sum;
}

// Pixels from p in to the rounded edge.
float edge(vec2 p) {
  vec2 q = abs(p - size / 2.) - size / 2. + u_radius;
  return u_radius - min(max(q.x, q.y), 0.) - length(max(q, 0.));
}

// 1 behind the label, 0 away from it.
float label(vec2 p) {
  vec2 q = max(abs(p - u_label.xy) - u_label.zw, 0.);
  return 1. - smoothstep(0., 14., length(q));
}

// Smooth random values, 0 to 1. Integer points are unrelated.
float noise(vec2 p) {
  vec2 i = floor(p), f = smoothstep(0., 1., fract(p));
  vec4 h = fract(sin(vec4(0, 127.1, 311.7, 438.8) + dot(i, vec2(127.1, 311.7))) * 43758.5453);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}

float u_height(vec2 p, float bevel, float lift) {
  float x = 1. - clamp(edge(p) / bevel, 0., 1.);
  return 10. * sqrt(1. - x * x) + lift * wave(p, 20.) * mix(1., .45, label(p));
}

// Normal of a domed button with water waves of height lift on it.
vec3 normal(vec2 p, float bevel, float lift) {
  vec2 e = vec2(.5, 0);
  return normalize(vec3(
    u_height(p - e.xy, bevel, lift) - u_height(p + e.xy, bevel, lift),
    u_height(p - e.yx, bevel, lift) - u_height(p + e.yx, bevel, lift),
    1));
}

#line 1
`

/** Runs `surface`, then holds the label at a contrast of at least 4.5:1. */
const MAIN = `
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * u_density - gl_FragCoord.y) / u_density;
  vec3 c = max(surface(p), 0.);
  // Work above 1 too, so a bright crest keeps its hue when it is dimmed.
  vec3 linear = pow(c, vec3(2.2));
  float light = dot(linear, vec3(.2126, .7152, .0722));
  if (u_ink > .18) {
    linear *= min(1., max((u_ink + .05) / 4.9 - .05, 0.) / max(light, 1e-4));
  } else {
    linear = mix(linear, vec3(1), clamp(((u_ink + .05) * 4.9 - .05 - light) / max(1. - light, 1e-4), 0., 1.));
  }
  u_color = vec4(mix(min(c, 1.), pow(min(linear, 1.), vec3(1. / 2.2)), label(p)), 1);
}`

type Program = {
  program: WebGLProgram
  uniforms: Record<string, WebGLUniformLocation | null>
}

type Frame = {
  size: [number, number]
  density: number
  radius: number
  label: [number, number, number, number]
  ink: number
  taps: Float32Array
}

/** One WebGL context draws every button, because browsers allow about 16. */
let renderer: ReturnType<typeof createRenderer> = null

function createRenderer() {
  const canvas = document.createElement("canvas")
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
  })
  if (!gl) {
    return null
  }

  const programs = new Map<string, Program | null>()
  const surfaces = new Set<() => void>()

  canvas.addEventListener("webglcontextlost", (event) => event.preventDefault())
  canvas.addEventListener("webglcontextrestored", () => {
    programs.clear()
    for (const redraw of surfaces) {
      redraw()
    }
  })

  function compile(source: string): Program | null {
    if (!gl) {
      return null
    }
    const program = gl.createProgram()
    let log = ""
    for (const [type, code] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, HELPERS + source + MAIN],
    ] as const) {
      const shader = gl.createShader(type)
      if (!shader) {
        return null
      }
      gl.shaderSource(shader, code)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      log += gl.getShaderInfoLog(shader) ?? ""
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (!gl.isContextLost()) {
        console.error(
          `RippleButton: the shader did not compile.\n${log || gl.getProgramInfoLog(program)}`
        )
      }
      gl.deleteProgram(program)
      return null
    }
    const uniforms: Program["uniforms"] = {}
    for (const name of [
      "size",
      "u_density",
      "u_radius",
      "u_label",
      "u_ink",
      "u_taps",
    ]) {
      uniforms[name] = gl.getUniformLocation(program, name)
    }
    return { program, uniforms }
  }

  return {
    surfaces,
    /** Returns false when the shader or the context cannot draw. */
    draw(target: CanvasRenderingContext2D, source: string, frame: Frame) {
      if (gl.isContextLost()) {
        return false
      }
      let entry = programs.get(source)
      if (entry === undefined) {
        entry = compile(source)
        programs.set(source, entry)
      }
      if (!entry) {
        return false
      }
      const { width, height } = target.canvas
      if (canvas.width < width || canvas.height < height) {
        canvas.width = Math.max(canvas.width, width)
        canvas.height = Math.max(canvas.height, height)
      }
      const { program, uniforms } = entry
      gl.viewport(0, 0, width, height)
      gl.useProgram(program)
      gl.uniform2fv(uniforms.size, frame.size)
      gl.uniform1f(uniforms.u_density, frame.density)
      gl.uniform1f(uniforms.u_radius, frame.radius)
      gl.uniform4fv(uniforms.u_label, frame.label)
      gl.uniform1f(uniforms.u_ink, frame.ink)
      gl.uniform4fv(uniforms.u_taps, frame.taps)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      const top = canvas.height - height
      target.drawImage(canvas, 0, top, width, height, 0, 0, width, height)
      return true
    },
    release(redraw: () => void) {
      surfaces.delete(redraw)
      // Wait one task, so a remount in strict mode keeps the context.
      setTimeout(() => {
        if (!surfaces.size && renderer?.surfaces === surfaces) {
          renderer = null
          gl.getExtension("WEBGL_lose_context")?.loseContext()
        }
      })
    },
  }
}

/** Relative luminance of any CSS color. */
function luminance(color: string) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) {
    return 1
  }
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = Array.from(
    context.getImageData(0, 0, 1, 1).data,
    (channel) => (channel / 255) ** 2.2
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** A press dents the surface at age 0. Releasing it lets the same dent travel. */
type Tap = {
  x: number
  y: number
  age: number
  strength: number
  phase: "held" | "cancelled" | "released"
}

function createSurface(
  canvas: HTMLCanvasElement,
  label: HTMLElement,
  shader: string,
  speed: number
) {
  const button = canvas.parentElement
  const target = canvas.getContext("2d")
  renderer ??= createRenderer()
  const shared = renderer
  if (!button || !target || !shared) {
    return null
  }

  let taps: Tap[] = []
  let request = 0
  let last = 0
  let working = false
  let frame: Omit<Frame, "taps"> | undefined

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)")

  function measure() {
    if (!button) {
      return
    }
    const { clientWidth: width, clientHeight: height } = button
    const density = Math.min(Math.max(2, devicePixelRatio), 3)
    const style = getComputedStyle(button)
    const corner = style.borderTopLeftRadius
    const radius = corner.includes("%")
      ? (parseFloat(corner) / 100) * button.offsetHeight
      : parseFloat(corner)
    frame = {
      size: [width, height],
      density,
      radius: Math.min(
        Math.max(radius - button.clientLeft, 0),
        width / 2,
        height / 2
      ),
      label: [
        label.offsetLeft + label.offsetWidth / 2,
        label.offsetTop + label.offsetHeight / 2,
        label.offsetWidth / 2,
        Math.max(label.offsetHeight / 2 - 3, 0),
      ],
      ink: luminance(style.color),
    }
    const pixels = [Math.round(width * density), Math.round(height * density)]
    if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
      ;[canvas.width, canvas.height] = pixels
    }
  }

  function draw() {
    if (!frame || !target || !shared || !canvas.width || !canvas.height) {
      return
    }
    const data = new Float32Array(MAX_TAPS * 4)
    for (const [i, { x, y, age, strength }] of taps.entries()) {
      data.set([x, y, age, strength * strength * (3 - 2 * strength)], i * 4)
    }
    working = shared.draw(target, shader, { ...frame, taps: data })
  }

  function step(now: number) {
    // After a hidden tab or a slow frame, continue instead of jumping.
    const seconds = Math.min(Math.max(now - last, 0), 50) / 1000
    last = Math.max(last, now)
    for (const tap of taps) {
      const change = seconds / (tap.phase === "cancelled" ? -3 : 1) / PRESS_TIME
      tap.strength = Math.min(Math.max(tap.strength + change, 0), 1)
      if (tap.phase === "released") {
        tap.age += seconds * speed
      }
    }
    taps = taps.filter(({ age, strength }) => age < LIFETIME && strength > 0)
    draw()
    const moving = taps.some((tap) => tap.phase !== "held" || tap.strength < 1)
    if (!working) {
      taps = []
    }
    request = working && moving ? requestAnimationFrame(step) : 0
  }

  function animate() {
    if (!request) {
      last = performance.now()
      request = requestAnimationFrame(step)
    }
  }

  function add(
    phase: Tap["phase"],
    event?: { clientX: number; clientY: number }
  ) {
    if (!button || !frame) {
      return
    }
    measure()
    const rect = button.getBoundingClientRect()
    const [width, height] = frame.size
    const tap = { x: width / 2, y: height / 2, age: 0, strength: 0.01, phase }
    if (event) {
      const scale = button.offsetWidth / rect.width
      tap.x = (event.clientX - rect.left) * scale - button.clientLeft
      tap.y = (event.clientY - rect.top) * scale - button.clientTop
    }
    taps = [...taps.slice(1 - MAX_TAPS), tap]
    animate()
  }

  function cancel() {
    for (const tap of taps) {
      if (tap.phase === "held") {
        tap.phase = "cancelled"
        animate()
      }
    }
  }

  function refresh() {
    measure()
    draw()
  }

  const listeners = new AbortController()
  const { signal } = listeners
  button.addEventListener(
    "pointerdown",
    (event) => {
      if (
        working &&
        event.isPrimary &&
        event.button === 0 &&
        !button.matches(":disabled") &&
        !reducedMotion.matches
      ) {
        cancel()
        add("held", event)
      }
    },
    { signal }
  )
  button.addEventListener("pointerleave", cancel, { signal })
  button.addEventListener("pointercancel", cancel, { signal })

  shared.surfaces.add(refresh)
  const observer = new ResizeObserver(refresh)
  observer.observe(button)
  observer.observe(label)

  return {
    /** Sends out a wave. Returns false when the CSS ripple must stand in. */
    ripple(event: MouseEvent) {
      draw()
      if (!working) {
        taps = []
        return false
      }
      if (reducedMotion.matches) {
        canvas.animate({ opacity: [0.35, 1] }, 400)
        return true
      }
      const pressed = event.detail ? taps.at(-1) : undefined
      if (pressed && pressed.phase !== "released") {
        pressed.phase = "released"
        animate()
      } else {
        add("released", event.detail ? event : undefined)
      }
      return true
    },
    destroy() {
      listeners.abort()
      observer.disconnect()
      cancelAnimationFrame(request)
      shared.release(refresh)
    },
  }
}

export const RippleButton = React.forwardRef<
  HTMLButtonElement,
  RippleButtonProps
>(
  (
    {
      className,
      children,
      rippleColor = "#ffffff",
      duration = DEFAULT_DURATION,
      shader,
      onClick,
      ...props
    },
    ref
  ) => {
    const [buttonRipples, setButtonRipples] = useState<Array<RippleItem>>([])
    const nextKeyRef = useRef(0)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const labelRef = useRef<HTMLDivElement>(null)
    const surfaceRef = useRef<ReturnType<typeof createSurface>>(null)

    useEffect(() => {
      if (!shader || !canvasRef.current || !labelRef.current) {
        return
      }
      const speed =
        toMilliseconds(DEFAULT_DURATION) / (toMilliseconds(duration) || 1)
      const surface = createSurface(
        canvasRef.current,
        labelRef.current,
        shader,
        speed
      )
      surfaceRef.current = surface
      return () => {
        surfaceRef.current = null
        surface?.destroy()
      }
    }, [shader, duration])

    const removeRipple = useCallback((key: number) => {
      setButtonRipples((prevRipples) =>
        prevRipples.filter((ripple) => ripple.key !== key)
      )
    }, [])

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (!surfaceRef.current?.ripple(event)) {
        createRipple(event)
      }
      onClick?.(event)
    }

    const createRipple = (event: MouseEvent<HTMLButtonElement>) => {
      const button = event.currentTarget
      const rect = button.getBoundingClientRect()
      // The keyframes double this size, so the wave outruns the farthest corner
      // from any tap, and every tap on the button travels at the same speed.
      const size = Math.hypot(rect.width, rect.height) * 1.05
      const center = event.detail === 0
      const x =
        (center ? rect.width / 2 : event.clientX - rect.left) -
        button.clientLeft -
        size / 2
      const y =
        (center ? rect.height / 2 : event.clientY - rect.top) -
        button.clientTop -
        size / 2

      nextKeyRef.current += 1
      const newRipple = { x, y, size, key: nextKeyRef.current }
      setButtonRipples((prevRipples) => [...prevRipples, newRipple])
    }

    return (
      <button
        className={cn(
          "bg-background text-primary relative flex cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 px-4 py-2 text-center",
          className
        )}
        onClick={handleClick}
        ref={ref}
        {...props}
      >
        {shader && (
          <canvas
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full"
            ref={canvasRef}
          />
        )}
        <div className="relative z-10" ref={labelRef}>
          {children}
        </div>
        <span className="pointer-events-none absolute inset-0">
          {buttonRipples.map((ripple) => (
            <ButtonRipple
              key={ripple.key}
              duration={duration}
              onDone={removeRipple}
              ripple={ripple}
              rippleColor={rippleColor}
            />
          ))}
        </span>
      </button>
    )
  }
)

RippleButton.displayName = "RippleButton"
