"use client"

import { Zap } from "lucide-react"

import { RippleButtonShader } from "@/registry/magicui/ripple-button-shader"

const SURFACE = `
vec3 surface(vec2 p) {
  float y = p.y / size.y;
  float grain = .6 * noise(p * .06) + .3 * noise(p * .14) + .1 * noise(p * .35);

  // Embers glow under the lower edge.
  vec2 core = (p / size - vec2(.5, 1.15)) * vec2(1.5, 1.6);
  float heat = 1.05 * exp(-2. * dot(core, core)) * (.55 + .75 * grain);
  heat += .4 * exp(-edge(p) / 1.2) * smoothstep(.2, 1., y);

  // The grain breaks the heat front into a ragged flame.
  vec2 q = p + 12. * (grain - .5);
  heat += (.8 * ring(q, 3.8) + wake(q, 30.) * (.3 + .6 * grain)) * mix(1., .45, label(p));

  heat = 1.4 * (1. - exp(-heat * 1.05));
  vec3 c = vec3(.075, .04, .035);
  c += vec3(1.25, .3, .05) * smoothstep(0., .75, heat) * heat;
  c += vec3(.3, .62, .3) * smoothstep(.55, 1.3, heat);
  return c + vec3(.35, .28, .23) * exp(-abs(edge(p) - .7) * 1.8) * (1. - smoothstep(0., .5, y));
}
`

export default function RippleButtonShaderEmber() {
  return (
    <RippleButtonShader
      type="button"
      shader={SURFACE}
      className="h-[52px] w-[176px] max-w-full rounded-[16px] border-0 bg-[linear-gradient(#1c0f0c,#3a0f04)] p-0 text-[15px] font-semibold tracking-tight text-[#fff4e8] shadow-[0_1px_2px_#2a0a0088,0_14px_26px_-10px_#ff5a1fa6] transition-[scale,translate,filter] duration-200 ease-out text-shadow-[0_0_3px_#1a0500,0_1px_4px_#1a0500] hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
    >
      <span className="flex items-center gap-2">
        <Zap aria-hidden="true" size={16} fill="currentColor" />
        Run agent
      </span>
    </RippleButtonShader>
  )
}
