"use client"

import { RippleButtonShader } from "@/registry/magicui/ripple-button-shader"

const SURFACE = `
float studio(float up) {
  float tone = mix(.1, .82, smoothstep(-.75, -.1, up));
  tone = mix(tone, .98, smoothstep(-.05, .2, up));
  tone = mix(tone, .5, smoothstep(.35, .62, up));
  tone = mix(tone, 1.06, smoothstep(.7, .8, up));
  return mix(tone, .72, smoothstep(.9, 1., up));
}

vec3 surface(vec2 p) {
  // A slow swell keeps the metal liquid at rest.
  float a = cos(p.x * .045 + p.y * .07), b = cos(p.x * .03 - p.y * .11 + .6);
  vec3 n = normal(p, 13., 2.4);
  n = normalize(n - vec3(.036 * a + .024 * b, .056 * a - .088 * b, 0));

  // Each color bends a little differently in the reflected studio light.
  float up = -2. * n.z * n.y - .5 * n.x;
  vec3 c = vec3(studio(up), studio(up + .02), studio(up + .045));
  c *= mix(vec3(1.02, 1., .97), vec3(.93, .98, 1.06), smoothstep(-.5, .5, up));
  return mix(c, max(c, .7), label(p));
}
`

export default function RippleButtonShaderMercury() {
  return (
    <RippleButtonShader
      type="button"
      shader={SURFACE}
      className="h-[54px] w-[180px] max-w-full rounded-full border-0 bg-linear-to-b from-white to-[#aab0bb] p-0 text-[15px] font-semibold tracking-tight text-[#0c0f16] shadow-[0_0_0_1px_#2b303b59,0_2px_3px_#0f172a40,0_14px_22px_-10px_#0f172a73] transition-[scale,translate,filter] duration-200 ease-out hover:brightness-108 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-500 active:opacity-100 motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0 motion-safe:active:scale-[.97]"
    >
      Get started
    </RippleButtonShader>
  )
}
