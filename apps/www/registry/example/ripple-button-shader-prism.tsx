"use client"

import { ArrowUpRight } from "lucide-react"

import { RippleButtonShader } from "@/registry/magicui/ripple-button-shader"

const SURFACE = `
vec3 spectrum(float x) {
  return exp(-pow((x - vec3(.76, .5, .24)) * 3.6, vec3(2)));
}

vec3 surface(vec2 p) {
  float y = p.y / size.y;
  float rim = edge(p);
  float lens = ring(p, 8., -8.) - ring(p, 8., 8.);

  // Black glass that splits light along its lower edge.
  float bent = y + lens * .2;
  vec3 c = mix(vec3(.17, .17, .2), vec3(.035, .035, .05), smoothstep(0., .5, bent));
  c *= bent < .46 ? 1. : .55;
  vec3 light = .28 + spectrum(clamp(p.x / size.x + lens * .06, 0., 1.));
  c += light * exp(-rim * .8) * smoothstep(.45, 1., y) * 1.3;
  c += light * exp(-rim / 7.) * smoothstep(.4, 1., y) * .5;
  c += exp(-abs(rim - .8) * 1.6) * (1. - smoothstep(0., .55, y)) * .6;

  // Red leads the wave and blue trails it, around a white crest.
  vec3 light_wave = vec3(ring(p, 6., 5.), ring(p, 6.), ring(p, 6., -5.));
  light_wave += .8 * ring(p, 2.) + vec3(.22, .16, .52) * wake(p, 28.);
  return c + light_wave * mix(1., .6, label(p));
}
`

export default function RippleButtonShaderPrism() {
  return (
    <RippleButtonShader
      type="button"
      shader={SURFACE}
      className="group h-[52px] w-[172px] max-w-full rounded-full border-0 bg-[#0b0b0f] p-0 text-[15px] font-semibold tracking-tight text-white shadow-[0_1px_1px_#0005,0_14px_26px_-12px_#7a4dff99,-26px_12px_24px_-18px_#19d3ff80,26px_12px_24px_-18px_#ff4d8d80] transition-[scale,translate,filter] duration-200 ease-out text-shadow-[0_1px_3px_#000a] hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
    >
      <span className="flex items-center gap-2">
        Send
        <ArrowUpRight
          aria-hidden="true"
          size={17}
          strokeWidth={2.4}
          className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
        />
      </span>
    </RippleButtonShader>
  )
}
