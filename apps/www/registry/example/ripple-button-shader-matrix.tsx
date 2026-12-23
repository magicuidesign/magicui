"use client"

import { ArrowUp } from "lucide-react"

import { RippleButtonShader } from "@/registry/magicui/ripple-button-shader"

const SURFACE = `
const float PITCH = 5.;

vec3 surface(vec2 p) {
  vec2 margin = mod(size, PITCH) / 2.;
  vec2 cell = floor((p - margin) / PITCH);
  vec2 led = (cell + .5) * PITCH + margin;
  float dim = mix(1., .22, label(led));

  // At rest the columns stand like a level meter, tallest at the sides.
  float side = pow(abs(led.x / size.x - .5) * 2., 1.5);
  float level = .22 + .5 * side * (.45 + .55 * noise(vec2(cell.x * .45, 3))) + .16 * noise(vec2(cell.x, 7));
  float above = level - 1. + led.y / size.y;
  float lit = smoothstep(-.06, .06, above);
  float peak = lit * (1. - smoothstep(0., .22, above));

  float front = min(ring(led, 7.), 1.);
  float trail = wake(led, 34.) * (.5 + .5 * noise(cell + 9.));
  float glow = min(front + trail * .6, 1.4);

  vec3 tint = mix(vec3(.44, .2, 1.), vec3(1., .4, .86), clamp(peak + trail * 1.4, 0., 1.));
  tint = mix(tint, vec3(1., .95, 1.), front);
  float radius = min(.85 + .75 * lit + 1.25 * glow, 2.2);
  float bulb = 1. - smoothstep(-.35, .35, distance(p, led) - radius);
  bulb *= step(2.4, edge(led)) * min(.28 + .75 * lit + 1.6 * glow, 1.5);

  vec3 c = mix(vec3(.06, .05, .08), vec3(.028, .018, .045), p.y / size.y);
  c += vec3(.24, .06, .55) * (.45 * pow(p.y / size.y, 3.) + .35 * glow * dim);
  return c + tint * bulb * dim;
}
`

export default function RippleButtonShaderMatrix() {
  return (
    <RippleButtonShader
      type="button"
      shader={SURFACE}
      className="group h-[52px] w-[184px] max-w-full rounded-[14px] border-0 bg-[#0a0710] p-0 text-[15px] font-semibold tracking-tight text-white shadow-[inset_0_0_0_1px_#ffffff1f,0_0_0_1px_#05060a,0_1px_2px_#0006,0_12px_24px_-10px_#8b3dff99] transition-[scale,translate,filter] duration-200 ease-out hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
    >
      <span className="flex items-center gap-2">
        Deploy
        <ArrowUp
          aria-hidden="true"
          size={16}
          strokeWidth={2.5}
          className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5"
        />
      </span>
    </RippleButtonShader>
  )
}
