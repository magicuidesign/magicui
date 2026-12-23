"use client"

import { ArrowRight } from "lucide-react"

import { RippleButtonShader } from "@/registry/magicui/ripple-button-shader"

const SURFACE = `
vec3 surface(vec2 p) {
  vec3 n = normal(p, 15., 4.6);
  vec2 q = (p + n.xy * 18.) / size; // The surface refracts the color below it.
  float rim = edge(p);
  float open = 1. - label(p);

  vec3 c = mix(vec3(.2, .36, 1.), vec3(.03, .07, .72), smoothstep(.1, .6, q.y));
  c = mix(c, vec3(.2, .66, 1.), smoothstep(.62, 1.25, q.y + .12 * sin(q.x * 5.)));

  // Light gathers in the crest and in the pool behind it.
  c += vec3(.2, .55, 1.) * max(wave(p, 20.), 0.) * mix(.3, .6, open);
  c += mix(vec3(.1, .22, .5), vec3(.35, .6, .6), open) * ring(p, 3.) + vec3(.02, .12, .2) * wake(p, 40.);

  float sky = max(dot(n, normalize(vec3(-.25, -.8, .55))), 0.);
  c += vec3(.72, .83, .9) * smoothstep(.8, .99, sky) * smoothstep(1.5, 3.5, rim) * mix(.25, 1., open);
  c += vec3(.44, .6, .8) * exp(-abs(rim - .7) * 1.6) * (1. - p.y / size.y);
  float bounce = max(dot(n, normalize(vec3(.2, .8, .5))), 0.);
  return c + vec3(.2, .4, .5) * pow(bounce, 6.);
}
`

export default function RippleButtonShaderLiquid() {
  return (
    <RippleButtonShader
      type="button"
      shader={SURFACE}
      className="group h-[54px] w-[188px] max-w-full rounded-full border-0 bg-linear-to-b from-[#3b66ff] to-[#0a1fc4] p-0 text-[15px] font-semibold tracking-tight text-white shadow-[0_1px_2px_#0a1a8066,0_14px_26px_-10px_#1d4bffb3] transition-[scale,translate,filter] duration-200 ease-out text-shadow-[0_1px_2px_#04127a99] hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
    >
      <span className="flex items-center gap-2">
        Continue
        <ArrowRight
          aria-hidden="true"
          size={17}
          strokeWidth={2.4}
          className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
        />
      </span>
    </RippleButtonShader>
  )
}
