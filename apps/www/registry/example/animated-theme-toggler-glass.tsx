"use client"

import { useEffect, useRef } from "react"

import { AnimatedThemeToggler } from "@/registry/magicui/animated-theme-toggler"

const CARD = { width: 416, height: 236 }
/** The segmented control, centred in the card. */
const TRACK = { width: 248, height: 64 }

const SUN =
  "M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
const MOON =
  "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"

const vertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }`

// Wallpaper, frosted track and labels are one scene. The lens bends the rays that sample it.
const fragment = `#version 300 es
precision highp float;
uniform sampler2D labels;
uniform float ratio, slide, stretch, lift, night, time;
out vec4 color;
const vec2 track = vec2(${TRACK.width / 2}, ${TRACK.height / 2});

float capsule(vec2 p, vec2 b) {
  vec2 q = abs(p) - b + b.y;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - b.y;
}
vec3 ramp(float k, bool dark) {
  vec3 day[6] = vec3[6](vec3(.72, .86, .96), vec3(.98, .9, .8), vec3(1, .72, .5),
    vec3(.98, .47, .3), vec3(.3, .56, .84), vec3(.1, .3, .62));
  vec3 dusk[6] = vec3[6](vec3(.018, .03, .07), vec3(.03, .075, .15), vec3(.04, .16, .27),
    vec3(.06, .33, .44), vec3(.88, .4, .2), vec3(.09, .06, .13));
  return dark ? dusk[int(k)] : day[int(k)];
}
// Broad folded sheets of colour, each lit along its crest.
vec3 paper(vec2 p, bool dark) {
  vec3 c = ramp(0., dark) * (1. + p.y * -.0006);
  for (int i = 1; i < 6; i++) {
    float k = float(i), t = time * .12 + k * 1.7;
    float crest = -128. + k * 41. + p.x * (.34 - .1 * k) + 24. * sin(p.x * .0125 + t) + 9. * sin(p.x * .027 - t * 1.3);
    float d = p.y - crest;
    float sheet = smoothstep(-.7, .7, d);
    c = mix(c, c * c * .8, .55 * (1. - sheet) * exp(min(d, 0.) / 18.));
    vec3 tone = ramp(k, dark);
    tone = mix(min(tone * 1.12 + .05, 1.), mix(tone, tone * tone, .5), smoothstep(0., 90., d));
    tone += .16 * exp(-max(d, 0.) / 2.2) * (dark ? tone + .05 : vec3(1));
    c = mix(c, tone, sheet);
  }
  return c;
}
vec3 wallpaper(vec2 p) { return mix(paper(p, false), paper(p, true), night); }

vec3 scene(vec2 p, float inside) {
  vec3 c = wallpaper(p);
  float d = capsule(p, track);
  float body = smoothstep(.6, -.6, d);
  vec3 frost = mix(mix(c, vec3(1), .46), mix(c, vec3(.03, .04, .07), .52), night);
  frost += mix(.05, .035, night) * smoothstep(-30., 30., -p.y);
  c *= 1. - .16 * exp(-max(capsule(p - vec2(0, 5), track), 0.) / 9.) * (1. - body);
  c = mix(c, frost, body);
  c += body * smoothstep(1.6, 0., abs(d + .8)) * (.12 + .4 * smoothstep(0., -30., p.y)) * mix(.8, .4, night);
  float ink = texture(labels, p / vec2(${CARD.width}, ${CARD.height}) + .5).a;
  vec3 plain = mix(vec3(.1, .13, .2), vec3(.93, .95, 1), night);
  vec3 tint = mix(vec3(.6, .13, .0), vec3(1), night);
  return mix(c, mix(plain, tint, inside), ink * mix(.74, 1., inside));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, ${CARD.height}. * ratio - gl_FragCoord.y) / ratio - vec2(${CARD.width / 2}, ${CARD.height / 2});
  vec2 half_ = vec2(60. + 7. * lift + stretch * 13., 28. + 6. * lift - stretch * 4.);
  vec2 q = p - vec2(slide * 62., 0);
  float d = capsule(q, half_);
  vec3 c = scene(p, 0.);

  // Contact shadow, and the light the lens focuses below itself.
  float under = capsule(q - vec2(0, 5. + 5. * lift), half_ - 2.);
  c *= 1. - (.2 + .14 * lift) * exp(-max(under, 0.) / (6. + 6. * lift));
  float focus = exp(-pow((under - 3.) / 4., 2.)) * smoothstep(8., 40., q.y);
  c += focus * mix(vec3(.3, .26, .2), vec3(.08, .13, .18), night);

  if (d < 1.) {
    vec2 e = vec2(.5, 0);
    vec2 n = normalize(vec2(capsule(q + e.xy, half_) - capsule(q - e.xy, half_),
      capsule(q + e.yx, half_) - capsule(q - e.yx, half_)) + 1e-5);
    float rim = 17. + 4. * lift;
    float t = clamp(1. + d / rim, 0., 1.);       // 0 on the flat top, 1 at the edge
    float slope = t * t * t / sqrt(1.15 - t * t); // side of a convex bevel
    vec2 zoom = slide * vec2(62, 0) + q / (1.1 + .1 * lift);
    vec2 bend = n * slope * (15. + 6. * lift);
    vec3 g;
    g.r = scene(zoom - bend * .9, 1.).r;
    g.g = scene(zoom - bend, 1.).g;
    g.b = scene(zoom - bend * 1.12, 1.).b;
    g = mix(g, vec3(1), mix(.12, .05, night) * (1. - .6 * lift) * (1. - t * t));
    // Key light from the upper left, its echo through the glass on the far edge.
    float key = dot(n, normalize(vec2(-.45, -.9)));
    float edge = smoothstep(2.4, .3, abs(d + 1.1));
    float inner = exp(-pow((d + 5.5) / 3.2, 2.));
    g += edge * (pow(max(key, 0.), 1.6) * .95 + pow(max(-key, 0.), 2.2) * .7 + .1);
    g += inner * (pow(max(key, 0.), 3.) * .2 + pow(max(-key, 0.), 2.) * .28) * mix(1., .75, night);
    g -= smoothstep(9., 1., -d) * .11 * (1. - abs(key));
    c = mix(c, g, smoothstep(.6, -.6, d));
  }
  color = vec4(clamp(c, 0., 1.), 1);
}`

/** Draws the two labels, so that the lens can refract them. */
function drawLabels(font: string) {
  const canvas = document.createElement("canvas")
  canvas.width = CARD.width * 4
  canvas.height = CARD.height * 4
  const context = canvas.getContext("2d")
  if (!context) return canvas
  context.scale(4, 4)
  context.translate(CARD.width / 2, CARD.height / 2)
  context.font = `600 16px ${font}`
  context.textBaseline = "middle"
  context.lineWidth = 2.1
  context.lineCap = "round"
  context.lineJoin = "round"
  for (const [text, icon, x] of [
    ["Light", SUN, -62],
    ["Dark", MOON, 62],
  ] as const) {
    const left = x - (context.measureText(text).width + 27) / 2
    context.fillText(text, left + 27, 1)
    context.save()
    context.translate(left, -9.5)
    context.scale(0.79, 0.79)
    context.stroke(new Path2D(icon))
    context.restore()
  }
  return canvas
}

function createGlass(canvas: HTMLCanvasElement) {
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
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  const names = ["ratio", "slide", "stretch", "lift", "night", "time"]
  const at = names.map((name) => gl.getUniformLocation(program, name))
  return {
    label(font: string) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        drawLabels(font)
      )
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    },
    draw(...values: number[]) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      for (const [i, value] of values.entries()) gl.uniform1f(at[i], value)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      gl.deleteTexture(texture)
      gl.deleteProgram(program)
    },
  }
}

export default function AnimatedThemeTogglerGlass() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pressedRef = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const glass = canvas && createGlass(canvas)
    if (!canvas || !glass) return
    const root = document.documentElement
    const still = window.matchMedia("(prefers-reduced-motion: reduce)")
    const isDark = () => root.classList.contains("dark")
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = CARD.width * ratio
    canvas.height = CARD.height * ratio

    let slide = isDark() ? 1 : -1
    let [speed, lift, night] = [0, 0, Number(isDark())]
    let [last, raf, alive] = [0, 0, true]

    const paint = (time: number) =>
      glass.draw(
        ratio,
        slide,
        Math.min(1, Math.abs(speed) / 9),
        lift,
        night,
        time
      )

    const frame = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      const target = isDark() ? 1 : -1
      for (let i = 0; i < 4; i++) {
        speed += ((target - slide) * 48 - speed * 9.4) * (dt / 4)
        slide += speed * (dt / 4)
      }
      const raised = pressedRef.current || Math.abs(target - slide) > 0.12
      lift += (Number(raised) - lift) * (1 - Math.exp(-dt * (raised ? 16 : 6)))
      night += (Number(isDark()) - night) * (1 - Math.exp(-dt * 3.6))
      paint(now / 1000)
      raf = requestAnimationFrame(frame)
    }
    const settle = () => {
      slide = isDark() ? 1 : -1
      night = Number(isDark())
      paint(0)
    }
    const font = getComputedStyle(canvas).fontFamily
    glass.label(font)
    document.fonts.load(`600 16px ${font}`).then(() => {
      if (!alive) return
      glass.label(font)
      if (still.matches) settle()
    })

    const theme = new MutationObserver(() => still.matches && settle())
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (still.matches) settle()
      else if (entry.isIntersecting) raf = requestAnimationFrame(frame)
    })
    theme.observe(root, { attributes: true, attributeFilter: ["class"] })
    view.observe(canvas)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      theme.disconnect()
      view.disconnect()
      glass.destroy()
    }
  }, [])

  return (
    <div className="relative flex h-[236px] w-full max-w-[416px] items-center justify-center overflow-hidden rounded-[28px] bg-[#f3b48f] shadow-[0_24px_44px_-26px_#25406a80] dark:bg-[#0a2033] dark:shadow-none">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[236px] w-[416px] max-w-none -translate-x-1/2"
      />
      <AnimatedThemeToggler
        aria-label="Dark appearance"
        duration={500}
        onPointerDown={() => {
          pressedRef.current = true
        }}
        onPointerUp={() => {
          pressedRef.current = false
        }}
        onPointerLeave={() => {
          pressedRef.current = false
        }}
        onPointerCancel={() => {
          pressedRef.current = false
        }}
        className="relative h-16 w-[248px] cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white [&>svg]:hidden"
      />
    </div>
  )
}
