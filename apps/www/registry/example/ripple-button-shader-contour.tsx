"use client"

import { RippleButtonShader } from "@/registry/magicui/ripple-button-shader"

const SURFACE = `
float line(float phase) {
  float width = fwidth(phase);
  return 1. - smoothstep(.1, .1 + width, abs(fract(phase) - .5));
}

vec3 surface(vec2 p) {
  float y = p.y / size.y;
  float w = wave(p, 31.);

  // Engraved lines follow the edge, and the wave pushes them apart.
  vec2 q = max(abs(p - size / 2.) - vec2(size.x - size.y, 0) / 2., 0.);
  float depth = size.y / 2. - pow(pow(q.x, 3.) + pow(q.y, 3.), 1. / 3.);
  float lines = line(depth / 3.25 + 1.3 * w);
  float angle = atan(p.y - size.y * .5, (p.x - size.x * .5) * .3);
  lines *= (.55 + .45 * cos(angle * 4. + 1.2)) * mix(1., .16, label(p));

  vec3 c = mix(vec3(.05, .4, .29), vec3(.02, .2, .15), y);
  c += vec3(.35, .95, .7) * lines * (.5 + max(w, 0.));
  c += vec3(.3, .9, .65) * (.2 * max(w, 0.) + .16 * ring(p, 7.));
  return c + vec3(.41, .55, .5) * exp(-abs(edge(p) - .7) * 1.8) * (1. - smoothstep(0., .7, y));
}
`

export default function RippleButtonShaderContour() {
  return (
    <RippleButtonShader
      type="button"
      shader={SURFACE}
      className="h-[52px] w-[200px] max-w-full rounded-[16px] border-0 bg-[#0b4a37] p-0 text-[15px] font-semibold tracking-tight text-[#f3fff9] shadow-[0_1px_2px_#04271c66,0_14px_24px_-10px_#0b7a5599] transition-[scale,translate,filter] duration-200 ease-out text-shadow-[0_0_4px_#063a2a,0_0_8px_#063a2a] hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
    >
      Pay $49.00
    </RippleButtonShader>
  )
}
