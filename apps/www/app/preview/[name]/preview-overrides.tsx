"use client"

import * as React from "react"
import { ArrowRightIcon } from "@radix-ui/react-icons"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Android } from "@/registry/magicui/android"
import { AnimatedBeam } from "@/registry/magicui/animated-beam"
import { AnimatedCircularProgressBar } from "@/registry/magicui/animated-circular-progress-bar"
import { AnimatedGradientText } from "@/registry/magicui/animated-gradient-text"
import { AnimatedGridPattern } from "@/registry/magicui/animated-grid-pattern"
import { AnimatedList } from "@/registry/magicui/animated-list"
import { AnimatedShinyText } from "@/registry/magicui/animated-shiny-text"
import { AnimatedThemeToggler } from "@/registry/magicui/animated-theme-toggler"
import { AuroraText } from "@/registry/magicui/aurora-text"
import { Backlight } from "@/registry/magicui/backlight"
import { BlurFade } from "@/registry/magicui/blur-fade"
import { BorderBeam } from "@/registry/magicui/border-beam"
import { CodeComparison } from "@/registry/magicui/code-comparison"
import { CoolMode } from "@/registry/magicui/cool-mode"
import { DiaTextReveal } from "@/registry/magicui/dia-text-reveal"
import { DotPattern } from "@/registry/magicui/dot-pattern"
import { FlickeringGrid } from "@/registry/magicui/flickering-grid"
import { Floating3DParticles } from "@/registry/magicui/floating-3d-particles"
import { GlareHover } from "@/registry/magicui/glare-hover"
import { GlyphMatrix } from "@/registry/magicui/glyph-matrix"
import { GridPattern } from "@/registry/magicui/grid-pattern"
import { HeroVideoDialog } from "@/registry/magicui/hero-video-dialog"
import { Highlighter } from "@/registry/magicui/highlighter"
import { HyperText } from "@/registry/magicui/hyper-text"
import { InteractiveGridPattern } from "@/registry/magicui/interactive-grid-pattern"
import { Iphone } from "@/registry/magicui/iphone"
import { KineticText } from "@/registry/magicui/kinetic-text"
import { LightRays } from "@/registry/magicui/light-rays"
import { LineShadowText } from "@/registry/magicui/line-shadow-text"
import { MagicCard } from "@/registry/magicui/magic-card"
import { MorphingText } from "@/registry/magicui/morphing-text"
import { NeonGradientCard } from "@/registry/magicui/neon-gradient-card"
import { Particles } from "@/registry/magicui/particles"
import { Pointer } from "@/registry/magicui/pointer"
import { ProgressiveBlur } from "@/registry/magicui/progressive-blur"
import { PulsatingButton } from "@/registry/magicui/pulsating-button"
import { Ripple } from "@/registry/magicui/ripple"
import { RippleButton } from "@/registry/magicui/ripple-button"
import { Safari } from "@/registry/magicui/safari"
import { ScrollProgress } from "@/registry/magicui/scroll-progress"
import { ShimmerButton } from "@/registry/magicui/shimmer-button"
import { ShineBorder } from "@/registry/magicui/shine-border"
import { ShinyButton } from "@/registry/magicui/shiny-button"
import { SmoothCursor } from "@/registry/magicui/smooth-cursor"
import { SparklesText } from "@/registry/magicui/sparkles-text"
import { SpinningText } from "@/registry/magicui/spinning-text"
import {
  AnimatedSpan,
  Terminal,
  TypingAnimation as TerminalTyping,
} from "@/registry/magicui/terminal"
import Text3DFlip from "@/registry/magicui/text-3d-flip"
import { TextAnimate } from "@/registry/magicui/text-animate"
import { TypingAnimation } from "@/registry/magicui/typing-animation"
import { VideoText } from "@/registry/magicui/video-text"
import { WordRotate } from "@/registry/magicui/word-rotate"

export type PreviewTheme = "light" | "dark"

export interface PreviewContentProps {
  name: string
  theme: PreviewTheme
  useRaw?: boolean
  fallback: React.ReactNode
}

export function PreviewContent({
  name,
  theme,
  useRaw = false,
  fallback,
}: PreviewContentProps) {
  if (useRaw) {
    return <>{fallback}</>
  }

  const override = PREVIEW_OVERRIDES[name]
  if (override?.render) {
    return <>{override.render(theme)}</>
  }

  return <>{fallback}</>
}

const OCEAN_VIDEO_URL = "https://cdn.magicui.design/ocean-small.webm"

const HERO_IFRAME_HTML = `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#09090b;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;color:#fff}
.bg{position:absolute;inset:-40%;background:conic-gradient(from 0deg,#4f46e5,#ec4899,#06b6d4,#8b5cf6,#4f46e5);filter:blur(70px);opacity:.85;animation:spin 6s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.card{position:relative;z-index:2;text-align:center;padding:28px 40px;border-radius:20px;background:rgba(9,9,11,.55);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(16px)}
.badge{font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:#a5b4fc;margin-bottom:10px}
.title{font-size:34px;font-weight:700;margin:0 0 18px}
.bar{width:280px;height:6px;border-radius:999px;background:rgba(255,255,255,.2);overflow:hidden;margin:0 auto}
.fill{height:100%;width:30%;background:linear-gradient(90deg,#38bdf8,#a855f7,#f472b6);animation:prog 2.4s ease-in-out infinite}
@keyframes prog{0%{width:15%}100%{width:95%}}
</style></head><body><div class="bg"></div><div class="card"><div class="badge">Playing Preview</div><div class="title">Magic UI</div><div class="bar"><div class="fill"></div></div></div></body></html>`

const HERO_VIDEO_DATA_URI = `data:text/html;charset=utf-8,${encodeURIComponent(HERO_IFRAME_HTML)}`

const BeamCircle = React.forwardRef<
  HTMLDivElement,
  { className?: string; children?: React.ReactNode }
>(({ className, children }, ref) => (
  <div
    ref={ref}
    className={cn(
      "z-10 flex size-14 items-center justify-center rounded-full border-2 border-neutral-200 bg-white p-3 text-neutral-900 shadow-md dark:border-neutral-700 dark:bg-neutral-900 dark:text-white",
      className
    )}
  >
    {children}
  </div>
))
BeamCircle.displayName = "BeamCircle"

function AnimatedBeamPreview() {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const div1Ref = React.useRef<HTMLDivElement>(null)
  const div2Ref = React.useRef<HTMLDivElement>(null)
  const div3Ref = React.useRef<HTMLDivElement>(null)
  const div4Ref = React.useRef<HTMLDivElement>(null)
  const div5Ref = React.useRef<HTMLDivElement>(null)
  const div6Ref = React.useRef<HTMLDivElement>(null)
  const div7Ref = React.useRef<HTMLDivElement>(null)

  return (
    <div
      ref={containerRef}
      className="relative flex h-[380px] w-full max-w-[840px] items-center justify-center overflow-hidden p-8"
    >
      <div className="flex size-full max-h-[330px] max-w-[740px] flex-col items-stretch justify-between gap-10">
        <div className="flex flex-row items-center justify-between">
          <BeamCircle ref={div1Ref}>
            <span className="text-base font-bold text-blue-600 dark:text-blue-400">
              G
            </span>
          </BeamCircle>
          <BeamCircle ref={div5Ref}>
            <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
              D
            </span>
          </BeamCircle>
        </div>
        <div className="flex flex-row items-center justify-between">
          <BeamCircle ref={div2Ref}>
            <span className="text-base font-bold">N</span>
          </BeamCircle>
          <BeamCircle
            ref={div4Ref}
            className="size-20 border-violet-500/60 shadow-lg"
          >
            <span className="bg-linear-to-br from-amber-500 to-violet-600 bg-clip-text text-xl font-extrabold text-transparent">
              AI
            </span>
          </BeamCircle>
          <BeamCircle ref={div6Ref}>
            <span className="text-base font-bold text-orange-500">Z</span>
          </BeamCircle>
        </div>
        <div className="flex flex-row items-center justify-between">
          <BeamCircle ref={div3Ref}>
            <span className="text-base font-bold text-green-600 dark:text-green-400">
              W
            </span>
          </BeamCircle>
          <BeamCircle ref={div7Ref}>
            <span className="text-base font-bold text-pink-600 dark:text-pink-400">
              M
            </span>
          </BeamCircle>
        </div>
      </div>

      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div1Ref}
        toRef={div4Ref}
        curvature={-75}
        endYOffset={-10}
        duration={2}
        delay={0}
        pathWidth={13}
        pathOpacity={0.18}
        gradientStartColor="#ff7b00"
        gradientStopColor="#7c3aed"
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div2Ref}
        toRef={div4Ref}
        duration={2}
        delay={0.66}
        pathWidth={13}
        pathOpacity={0.18}
        gradientStartColor="#06b6d4"
        gradientStopColor="#7c3aed"
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div3Ref}
        toRef={div4Ref}
        curvature={75}
        endYOffset={10}
        duration={2}
        delay={1.33}
        pathWidth={13}
        pathOpacity={0.18}
        gradientStartColor="#10b981"
        gradientStopColor="#3b82f6"
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div5Ref}
        toRef={div4Ref}
        curvature={-75}
        endYOffset={-10}
        duration={2}
        delay={0.33}
        pathWidth={13}
        pathOpacity={0.18}
        gradientStartColor="#f43f5e"
        gradientStopColor="#8b5cf6"
        reverse
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div6Ref}
        toRef={div4Ref}
        duration={2}
        delay={1}
        pathWidth={13}
        pathOpacity={0.18}
        gradientStartColor="#f59e0b"
        gradientStopColor="#ec4899"
        reverse
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div7Ref}
        toRef={div4Ref}
        curvature={75}
        endYOffset={10}
        duration={2}
        delay={1.66}
        pathWidth={13}
        pathOpacity={0.18}
        gradientStartColor="#3b82f6"
        gradientStopColor="#ec4899"
        reverse
      />
    </div>
  )
}

function AnimatedCircularProgressPreview({ theme }: { theme: PreviewTheme }) {
  const [value, setValue] = React.useState(15)

  React.useEffect(() => {
    const steps = [42, 74, 96, 28, 65]
    let stepIndex = 0
    const initial = setTimeout(() => {
      setValue(steps[stepIndex])
      stepIndex = (stepIndex + 1) % steps.length
    }, 280)

    const interval = setInterval(() => {
      setValue(steps[stepIndex])
      stepIndex = (stepIndex + 1) % steps.length
    }, 850)

    return () => {
      clearTimeout(initial)
      clearInterval(interval)
    }
  }, [])

  return (
    <AnimatedCircularProgressBar
      value={value}
      className="size-64 text-5xl font-bold"
      gaugePrimaryColor={theme === "dark" ? "#818cf8" : "#4f46e5"}
      gaugeSecondaryColor={
        theme === "dark" ? "rgba(255, 255, 255, 0.16)" : "rgba(0, 0, 0, 0.12)"
      }
    />
  )
}

function AnimatedShinyTextPreview() {
  return (
    <div className="flex items-center justify-center">
      <div className="group rounded-full border border-black/15 bg-neutral-100 px-3 py-1.5 shadow-sm dark:border-white/15 dark:bg-neutral-900">
        <AnimatedShinyText
          shimmerWidth={190}
          className="inline-flex items-center justify-center px-6 py-2 text-2xl font-semibold [animation-duration:2.2s]"
        >
          <span>✨ Introducing Magic UI</span>
          <ArrowRightIcon className="ml-2 size-6" />
        </AnimatedShinyText>
      </div>
    </div>
  )
}

function AnimatedThemeTogglerPreview({
  initialTheme,
}: {
  initialTheme: PreviewTheme
}) {
  const [currentTheme, setCurrentTheme] =
    React.useState<PreviewTheme>(initialTheme)

  const isDark = currentTheme === "dark"

  return (
    <div
      style={{
        colorScheme: currentTheme,
        backgroundColor: isDark ? "#0a0a0a" : "#ffffff",
        color: isDark ? "#fafafa" : "#171717",
      }}
      className="fixed inset-0 flex flex-col items-center justify-center gap-6"
    >
      <AnimatedThemeToggler
        duration={650}
        theme={currentTheme}
        onThemeChange={(nextTheme) => {
          setCurrentTheme(nextTheme)
          const root = document.documentElement
          root.classList.remove("light", "dark")
          root.classList.add(nextTheme)
          root.style.colorScheme = nextTheme
        }}
        style={{
          backgroundColor: isDark ? "#171717" : "#ffffff",
          borderColor: isDark ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.12)",
          color: isDark ? "#fafafa" : "#171717",
        }}
        className="flex size-36 cursor-pointer items-center justify-center rounded-full border-2 shadow-xl transition-transform hover:scale-105 [&_svg]:size-16"
      />
      <span
        style={{ color: isDark ? "#a3a3a3" : "#525252" }}
        className="text-lg font-medium tracking-tight"
      >
        {isDark ? "Dark Mode" : "Light Mode"}
      </span>
    </div>
  )
}

function BacklightPreview() {
  return (
    <Backlight blur={38} className="w-full max-w-[540px]">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/20 bg-neutral-950 shadow-2xl">
        <motion.div
          className="absolute -inset-1/2"
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
          style={{
            background:
              "conic-gradient(from 0deg, #ff3d71, #ffb800, #00e5ff, #7c3aed, #ff3d71)",
          }}
        />
        <div className="relative z-10 flex size-full flex-col items-center justify-center bg-black/25 px-6 text-center backdrop-blur-[2px]">
          <span className="text-xs font-semibold tracking-[0.3em] text-white/85 uppercase">
            Dynamic Ambient Glow
          </span>
          <span className="mt-2 text-4xl font-bold tracking-tight text-white drop-shadow">
            Backlight
          </span>
        </div>
      </div>
    </Backlight>
  )
}

const BLUR_FADE_CARDS = [
  {
    id: "bf-1",
    title: "Aurora",
    tag: "Motion",
    gradient: "from-violet-600 via-fuchsia-500 to-pink-500",
    aspect: "h-44",
  },
  {
    id: "bf-2",
    title: "Ocean",
    tag: "Shaders",
    gradient: "from-cyan-500 via-blue-600 to-indigo-700",
    aspect: "h-32",
  },
  {
    id: "bf-3",
    title: "Sunset",
    tag: "Effects",
    gradient: "from-amber-400 via-orange-500 to-rose-600",
    aspect: "h-36",
  },
  {
    id: "bf-4",
    title: "Emerald",
    tag: "Canvas",
    gradient: "from-emerald-400 via-teal-500 to-cyan-600",
    aspect: "h-44",
  },
  {
    id: "bf-5",
    title: "Prism",
    tag: "Layout",
    gradient: "from-indigo-500 via-purple-500 to-pink-500",
    aspect: "h-36",
  },
  {
    id: "bf-6",
    title: "Solar",
    tag: "UI",
    gradient: "from-rose-500 via-red-500 to-amber-500",
    aspect: "h-32",
  },
]

function BlurFadePreview() {
  return (
    <div className="grid w-full max-w-[740px] grid-cols-3 gap-4">
      {BLUR_FADE_CARDS.map((card, idx) => (
        <BlurFade key={card.id} delay={0.18 + idx * 0.24} duration={0.55}>
          <div
            className={cn(
              "relative flex w-full flex-col justify-end overflow-hidden rounded-xl bg-linear-to-br p-4 text-white shadow-md",
              card.gradient,
              card.aspect
            )}
          >
            <span className="text-[11px] font-medium tracking-wider text-white/80 uppercase">
              {card.tag}
            </span>
            <span className="text-lg font-bold tracking-tight">
              {card.title}
            </span>
          </div>
        </BlurFade>
      ))}
    </div>
  )
}

function BorderBeamPreview() {
  return (
    <Card className="relative w-[420px] overflow-hidden border-2">
      <CardHeader className="pb-3">
        <CardTitle className="text-2xl">Login</CardTitle>
        <CardDescription className="text-sm">
          Enter your credentials to access your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid w-full items-center gap-4">
          <div className="flex flex-col space-y-1.5">
            <Label htmlFor="preview-beam-email">Email</Label>
            <Input
              id="preview-beam-email"
              type="email"
              placeholder="you@magicui.design"
              readOnly
            />
          </div>
          <div className="flex flex-col space-y-1.5">
            <Label htmlFor="preview-beam-password">Password</Label>
            <Input
              id="preview-beam-password"
              type="password"
              value="••••••••••••"
              readOnly
            />
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button type="button" variant="outline">
          Register
        </Button>
        <Button type="button">Login</Button>
      </CardFooter>
      <BorderBeam
        duration={3.4}
        size={190}
        borderWidth={4}
        colorFrom="#ff7b00"
        colorTo="#9c40ff"
      />
    </Card>
  )
}

const COMPACT_BEFORE_CODE = `export async function auth(req: Request) {
  const token = req.headers.get("token")
  if (!token) {
    return Response.redirect("/login")
  }
  const user = await getUser(token) // [!code highlight]
  if (!user) return Response.redirect("/")
  return Response.json({ user })
}`

const COMPACT_AFTER_CODE = `import { createMiddleware } from "@/lib/auth" // [!code ++]

export const auth = createMiddleware({ // [!code focus]
  routes: ["/dashboard", "/settings"],
  redirectTo: "/login",
  verifySession: true,
}) // [!code focus]`

function CodeComparisonPreview() {
  return (
    <div className="w-full max-w-[840px]">
      <CodeComparison
        beforeCode={COMPACT_BEFORE_CODE}
        afterCode={COMPACT_AFTER_CODE}
        language="typescript"
        filename="middleware.ts"
        lightTheme="github-light"
        darkTheme="github-dark"
        highlightColor="rgba(99, 102, 241, 0.16)"
      />
    </div>
  )
}

function CoolModePreview() {
  return (
    <div className="relative flex items-center justify-center">
      <CoolMode options={{ particleCount: 45, size: 32 }}>
        <Button
          type="button"
          size="lg"
          className="h-28 rounded-2xl px-16 text-4xl font-semibold shadow-lg"
        >
          Click Me!
        </Button>
      </CoolMode>
    </div>
  )
}

function HeroVideoDialogPreview() {
  return (
    <div className="relative w-full max-w-[680px]">
      <HeroVideoDialog
        className="block dark:hidden"
        animationStyle="from-center"
        videoSrc={HERO_VIDEO_DATA_URI}
        thumbnailSrc="https://startup-template-sage.vercel.app/hero-light.png"
        thumbnailAlt="Hero Video"
      />
      <HeroVideoDialog
        className="hidden dark:block"
        animationStyle="from-center"
        videoSrc={HERO_VIDEO_DATA_URI}
        thumbnailSrc="https://startup-template-sage.vercel.app/hero-dark.png"
        thumbnailAlt="Hero Video"
      />
    </div>
  )
}

function HighlighterPreview({ theme }: { theme: PreviewTheme }) {
  return (
    <div className="max-w-[740px] px-6 text-center">
      <p className="text-foreground text-4xl leading-relaxed font-semibold tracking-tight">
        The{" "}
        <Highlighter
          action="underline"
          color="#f97316"
          strokeWidth={3}
          animationDuration={900}
        >
          Magic UI Highlighter
        </Highlighter>{" "}
        makes important{" "}
        <Highlighter
          action="highlight"
          color={theme === "dark" ? "#2563eb" : "#fde047"}
          animationDuration={900}
          padding={6}
        >
          text stand out
        </Highlighter>{" "}
        effortlessly.
      </p>
    </div>
  )
}

function LightRaysPreview({ theme }: { theme: PreviewTheme }) {
  return (
    <div
      className={cn(
        "relative h-[460px] w-full max-w-[820px] overflow-hidden rounded-xl border",
        theme === "light"
          ? "border-slate-200 bg-slate-100/90 [&_.mix-blend-screen]:mix-blend-normal"
          : "border-neutral-800 bg-neutral-950"
      )}
    >
      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
        <span className="text-xs font-semibold tracking-[0.35em] text-indigo-700/80 uppercase dark:text-sky-300/80">
          Ambient glow
        </span>
        <h1 className="text-foreground text-5xl font-bold tracking-tight">
          Light Rays
        </h1>
        <p className="text-muted-foreground max-w-md text-base">
          Softly animated volumetric light beams shining from above.
        </p>
      </div>
      <LightRays
        count={8}
        speed={4.5}
        blur={26}
        length="90%"
        color={
          theme === "dark"
            ? "rgba(96, 165, 250, 0.42)"
            : "rgba(37, 99, 235, 0.55)"
        }
      />
    </div>
  )
}

function LineShadowTextPreview({ theme }: { theme: PreviewTheme }) {
  const shadowColor = theme === "dark" ? "#ffffff" : "#111827"
  return (
    <h1 className="text-foreground text-[7.2rem] leading-none font-extrabold tracking-tighter text-balance">
      Ship{" "}
      <LineShadowText
        className="italic after:top-[0.06em] after:left-[0.06em] after:bg-size-[0.09em_0.09em] after:[animation-duration:4s]"
        shadowColor={shadowColor}
      >
        Fast
      </LineShadowText>
    </h1>
  )
}

function MagicCardPreview({ theme }: { theme: PreviewTheme }) {
  return (
    <Card className="w-[410px] border-none p-0 shadow-none">
      <MagicCard
        gradientSize={240}
        gradientColor={theme === "dark" ? "#3b2f63" : "#7c3aed45"}
        gradientFrom={theme === "dark" ? "#a855f7" : "#4f46e5"}
        gradientTo={theme === "dark" ? "#ec4899" : "#ec4899"}
        gradientOpacity={theme === "dark" ? 0.9 : 0.95}
        className="p-0"
      >
        <CardHeader className="border-border border-b p-5 [.border-b]:pb-4">
          <CardTitle className="text-xl">Login</CardTitle>
          <CardDescription>
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="preview-magic-email">Email</Label>
              <Input
                id="preview-magic-email"
                type="email"
                placeholder="name@example.com"
                readOnly
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="preview-magic-password">Password</Label>
              <Input
                id="preview-magic-password"
                type="password"
                value="••••••••"
                readOnly
              />
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-border border-t p-5 [.border-t]:pt-4">
          <Button type="button" className="w-full">
            Sign In
          </Button>
        </CardFooter>
      </MagicCard>
    </Card>
  )
}

const PROGRESSIVE_ITEMS = [
  {
    id: "pb-1",
    title: "Motion Primitives",
    badge: "01",
    accent: "bg-indigo-500",
  },
  {
    id: "pb-2",
    title: "Glassmorphic Cards",
    badge: "02",
    accent: "bg-pink-500",
  },
  {
    id: "pb-3",
    title: "Interactive Grids",
    badge: "03",
    accent: "bg-cyan-500",
  },
  { id: "pb-4", title: "Text Animations", badge: "04", accent: "bg-amber-500" },
  {
    id: "pb-5",
    title: "Shader Backgrounds",
    badge: "05",
    accent: "bg-emerald-500",
  },
  { id: "pb-6", title: "Device Mockups", badge: "06", accent: "bg-violet-500" },
  {
    id: "pb-7",
    title: "Micro-Interactions",
    badge: "07",
    accent: "bg-rose-500",
  },
  { id: "pb-8", title: "Scroll Reveals", badge: "08", accent: "bg-blue-500" },
  { id: "pb-9", title: "Ambient Lighting", badge: "09", accent: "bg-teal-500" },
  {
    id: "pb-10",
    title: "Button Effects",
    badge: "10",
    accent: "bg-orange-500",
  },
]

function ProgressiveBlurPreview() {
  return (
    <div className="border-border relative w-full max-w-[680px] overflow-hidden rounded-2xl border shadow-sm">
      <ScrollArea className="relative h-[430px] overflow-hidden">
        <div className="flex flex-col gap-3 p-5">
          {PROGRESSIVE_ITEMS.map((item) => (
            <div
              key={item.id}
              className="border-border bg-card flex h-20 w-full items-center justify-between rounded-xl border px-5 shadow-xs"
            >
              <div className="flex items-center gap-4">
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-lg text-sm font-bold text-white",
                    item.accent
                  )}
                >
                  {item.badge}
                </span>
                <div className="flex flex-col">
                  <span className="text-foreground text-lg font-semibold">
                    {item.title}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    Smooth progressive edge depth blur
                  </span>
                </div>
              </div>
              <span className="bg-muted text-foreground rounded-full px-3 py-1 text-xs font-medium">
                Ready
              </span>
            </div>
          ))}
        </div>
        <ProgressiveBlur position="bottom" height="48%" />
      </ScrollArea>
    </div>
  )
}

const SCROLL_PROGRESS_CARDS = [
  {
    id: "sp-1",
    title: "Built with Motion",
    body: "Uses spring-smoothed scroll progress for crisp 60fps feedback across long-form documentation, blog posts, and product tours.",
  },
  {
    id: "sp-2",
    title: "Drop-in Header Integration",
    body: "Attach directly to any sticky navigation bar with custom thickness and brand gradient colors.",
  },
  {
    id: "sp-3",
    title: "Zero Layout Shift",
    body: "Animates exclusively via GPU-accelerated horizontal scale transforms so page rendering stays fast.",
  },
  {
    id: "sp-4",
    title: "Accessible by Default",
    body: "Respects reduced motion preferences and remains purely decorative without interfering with keyboard navigation.",
  },
  {
    id: "sp-5",
    title: "Tailwind CSS Native",
    body: "Customize gradients, height, z-index, and sticky offset directly with utility classes.",
  },
  {
    id: "sp-6",
    title: "Composable Primitives",
    body: "Pairs seamlessly with sticky headers, floating table of contents, and section anchors.",
  },
]

function ScrollProgressPreview() {
  return (
    <div className="bg-background relative w-full">
      <div className="bg-background/95 border-border sticky top-0 z-20 flex h-14 w-full items-center justify-between border-b px-8 backdrop-blur">
        <span className="text-foreground text-base font-bold tracking-tight">
          Magic UI Docs
        </span>
        <div className="text-muted-foreground flex items-center gap-4 text-xs font-medium">
          <span>Components</span>
          <span>Templates</span>
          <span>Showcase</span>
        </div>
      </div>
      <ScrollProgress className="top-14 h-2" />
      <div className="mx-auto flex max-w-2xl flex-col gap-5 px-8 pt-8 pb-16">
        <span className="text-xs font-semibold tracking-[0.25em] text-indigo-600 uppercase dark:text-indigo-400">
          Scroll Progress Indicator
        </span>
        <h1 className="text-foreground text-4xl font-bold tracking-tight">
          Track reading progress effortlessly
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed">
          As you scroll down through the article, the gradient progress bar
          pinned beneath the header fills smoothly in sync with the viewport
          position.
        </p>
        {SCROLL_PROGRESS_CARDS.map((card) => (
          <div
            key={card.id}
            className="border-border bg-card rounded-xl border p-5"
          >
            <h2 className="text-foreground text-lg font-semibold">
              {card.title}
            </h2>
            <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
              {card.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

const TEXT_REVEAL_WORDS = "Magic UI will change the way you design.".split(" ")

function TextRevealPreview() {
  const [progress, setProgress] = React.useState(0)

  React.useEffect(() => {
    const updateProgress = () => {
      const maxY = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      )
      setProgress(Math.min(1, Math.max(0, window.scrollY / maxY)))
    }
    updateProgress()
    window.addEventListener("scroll", updateProgress, { passive: true })
    return () => window.removeEventListener("scroll", updateProgress)
  }, [])

  return (
    <div className="relative z-0 h-[200vh] w-full">
      <div className="sticky top-0 mx-auto flex h-screen max-w-4xl items-center justify-center px-10">
        <span className="flex flex-wrap justify-center text-center text-5xl leading-tight font-bold tracking-tight">
          {TEXT_REVEAL_WORDS.map((word, idx) => {
            const start = idx / TEXT_REVEAL_WORDS.length
            const end = (idx + 1) / TEXT_REVEAL_WORDS.length
            const wordOpacity = Math.min(
              1,
              Math.max(0, (progress - start) / (end - start))
            )
            return (
              <span key={`${word}-${idx}`} className="relative mx-2 my-1">
                <span className="text-foreground/15">{word}</span>
                <span
                  className="text-foreground absolute inset-0"
                  style={{ opacity: wordOpacity }}
                >
                  {word}
                </span>
              </span>
            )
          })}
        </span>
      </div>
    </div>
  )
}

function GlareHoverPreview({ theme }: { theme: PreviewTheme }) {
  return (
    <GlareHover
      className="rounded-xl"
      duration={700}
      color={theme === "dark" ? "#ffffff" : "#6366f1"}
      opacity={0.65}
    >
      <Card className="w-[380px]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl">Pro</CardTitle>
            <Badge>Popular</Badge>
          </div>
          <CardDescription>For teams that need more.</CardDescription>
          <div className="flex items-baseline gap-1 pt-2">
            <span className="text-4xl font-semibold tracking-tight">$49</span>
            <span className="text-muted-foreground text-sm">/mo</span>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2.5 text-sm">
          <div>✓ Unlimited projects</div>
          <div>✓ Team collaboration</div>
          <div>✓ Advanced analytics</div>
        </CardContent>
        <CardFooter>
          <Button type="button" className="w-full">
            Get started
          </Button>
        </CardFooter>
      </Card>
    </GlareHover>
  )
}

function Floating3DParticlesPreview({ theme }: { theme: PreviewTheme }) {
  return (
    <div className="bg-background relative flex h-[480px] w-full items-center justify-center overflow-hidden rounded-xl border">
      <Floating3DParticles
        size={8}
        quantity={260}
        drift={2.4}
        opacity={0.6}
        className="[mask-image:radial-gradient(ellipse,transparent_18%,black_68%)]"
        color={theme === "dark" ? "#ffffff" : "#111827"}
      />
      <div className="relative z-10 flex flex-col items-center gap-5 px-6 text-center">
        <h2 className="text-foreground text-5xl font-bold tracking-tight">
          Build something magical
        </h2>
        <p className="text-muted-foreground max-w-lg text-base">
          A pseudo-3D particle background with continuous rotation and buoyant
          drift.
        </p>
      </div>
    </div>
  )
}

function SmoothCursorPreview({ theme }: { theme: PreviewTheme }) {
  return (
    <div className="relative flex size-full flex-col items-center justify-center gap-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="border-border bg-card flex h-32 w-56 flex-col items-center justify-center rounded-2xl border p-4 shadow-sm">
          <span className="text-foreground text-lg font-semibold">
            Spring Physics
          </span>
          <span className="text-muted-foreground text-xs">
            Velocity rotation
          </span>
        </div>
        <div className="border-border bg-card flex h-32 w-56 flex-col items-center justify-center rounded-2xl border p-4 shadow-sm">
          <span className="text-foreground text-lg font-semibold">
            Fluid Tracking
          </span>
          <span className="text-muted-foreground text-xs">
            60fps interpolation
          </span>
        </div>
      </div>
      <span className="text-muted-foreground text-lg font-medium">
        Move your mouse around
      </span>
      <SmoothCursor
        cursor={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={52}
            height={56}
            viewBox="0 0 50 54"
            fill="none"
          >
            <title>Smooth cursor</title>
            <path
              d="M42.6817 41.1495L27.5103 6.79925C26.7269 5.02557 24.2082 5.02558 23.3927 6.79925L7.59814 41.1495C6.75833 42.9759 8.52712 44.8902 10.4125 44.1954L24.3757 39.0496C24.8829 38.8627 25.4385 38.8627 25.9422 39.0496L39.8121 44.1954C41.6849 44.8902 43.4884 42.9759 42.6817 41.1495Z"
              fill={theme === "dark" ? "#ffffff" : "#111827"}
              stroke={theme === "dark" ? "#6366f1" : "#ffffff"}
              strokeWidth={3}
            />
          </svg>
        }
      />
    </div>
  )
}

function TerminalPreview() {
  return (
    <Terminal className="max-h-none max-w-[660px] text-base shadow-lg">
      <TerminalTyping duration={24} className="text-base font-medium">
        &gt; pnpm dlx shadcn@latest init
      </TerminalTyping>
      <AnimatedSpan className="text-base text-green-500">
        ✔ Preflight checks passed.
      </AnimatedSpan>
      <AnimatedSpan className="text-base text-green-500">
        ✔ Found Next.js + Tailwind CSS.
      </AnimatedSpan>
      <AnimatedSpan className="text-base text-green-500">
        ✔ Writing components.json.
      </AnimatedSpan>
      <AnimatedSpan className="text-base text-blue-500">
        ℹ Updated lib/utils.ts
      </AnimatedSpan>
      <TerminalTyping
        duration={18}
        className="text-foreground text-base font-semibold"
      >
        Success! Project initialization completed.
      </TerminalTyping>
    </Terminal>
  )
}

const ANIMATED_LIST_ITEMS = [
  {
    id: "al-1",
    name: "Payment received",
    description: "Magic UI Pro · $199",
    time: "2m ago",
    icon: "💸",
    color: "#00C9A7",
  },
  {
    id: "al-2",
    name: "User signed up",
    description: "New workspace member",
    time: "5m ago",
    icon: "👤",
    color: "#FFB800",
  },
  {
    id: "al-3",
    name: "New message",
    description: "Design review approved",
    time: "10m ago",
    icon: "💬",
    color: "#FF3D71",
  },
  {
    id: "al-4",
    name: "Deployment live",
    description: "Production v2.0 ready",
    time: "15m ago",
    icon: "🚀",
    color: "#1E86FF",
  },
  {
    id: "al-5",
    name: "Starred Magic UI",
    description: "GitHub milestone reached",
    time: "18m ago",
    icon: "⭐",
    color: "#8B5CF6",
  },
]

function AnimatedListPreview() {
  return (
    <div className="relative flex h-[450px] w-full max-w-[520px] flex-col justify-start overflow-hidden p-4">
      <AnimatedList delay={680}>
        {ANIMATED_LIST_ITEMS.map((item) => (
          <figure
            key={item.id}
            className={cn(
              "relative mx-auto min-h-fit w-full max-w-[460px] overflow-hidden rounded-2xl p-4",
              "bg-white [box-shadow:0_0_0_1px_rgba(0,0,0,.06),0_4px_12px_rgba(0,0,0,.06)]",
              "dark:bg-neutral-900/90 dark:[border:1px_solid_rgba(255,255,255,.12)]"
            )}
          >
            <div className="flex flex-row items-center gap-4">
              <div
                className="flex size-12 items-center justify-center rounded-2xl"
                style={{ backgroundColor: item.color }}
              >
                <span className="text-xl">{item.icon}</span>
              </div>
              <div className="flex flex-col overflow-hidden">
                <figcaption className="text-foreground flex flex-row items-center text-lg font-semibold whitespace-pre">
                  <span>{item.name}</span>
                  <span className="mx-1.5">·</span>
                  <span className="text-muted-foreground text-xs font-normal">
                    {item.time}
                  </span>
                </figcaption>
                <p className="text-muted-foreground text-sm">
                  {item.description}
                </p>
              </div>
            </div>
          </figure>
        ))}
      </AnimatedList>
      <div className="from-background pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t" />
    </div>
  )
}

function PointerPreview() {
  return (
    <div className="grid w-full max-w-[780px] grid-cols-2 grid-rows-2 gap-5">
      <div
        data-pointer-panel="0"
        className="border-border bg-card rounded-xl border p-5"
      >
        <div className="relative flex h-44 flex-col items-center justify-center">
          <h3 className="text-xl font-semibold">Animated Pointer</h3>
          <p className="text-muted-foreground text-sm">Pulsing heart</p>
        </div>
        <Pointer>
          <motion.div
            animate={{ scale: [0.95, 1.2, 0.95], rotate: [0, 8, -8, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
          >
            <svg
              width="52"
              height="52"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-pink-600"
            >
              <title>Heart pointer</title>
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill="currentColor"
              />
            </svg>
          </motion.div>
        </Pointer>
      </div>

      <div
        data-pointer-panel="1"
        className="border-border bg-card rounded-xl border p-5"
      >
        <div className="relative flex h-44 flex-col items-center justify-center">
          <h3 className="text-xl font-semibold">Colored Pointer</h3>
          <p className="text-muted-foreground text-sm">Custom blue arrow</p>
        </div>
        <Pointer className="scale-150 fill-blue-500" />
      </div>

      <div
        data-pointer-panel="2"
        className="border-border bg-card rounded-xl border p-5"
      >
        <div className="relative flex h-44 flex-col items-center justify-center">
          <h3 className="text-xl font-semibold">Custom Shape</h3>
          <p className="text-muted-foreground text-sm">Target ring SVG</p>
        </div>
        <Pointer>
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <title>Target pointer</title>
            <circle cx="12" cy="12" r="10" className="fill-purple-500" />
            <circle cx="12" cy="12" r="5" className="fill-white" />
          </svg>
        </Pointer>
      </div>

      <div
        data-pointer-panel="3"
        className="border-border bg-card rounded-xl border p-5"
      >
        <div className="relative flex h-44 flex-col items-center justify-center">
          <h3 className="text-xl font-semibold">Emoji Pointer</h3>
          <p className="text-muted-foreground text-sm">Expressive cursor</p>
        </div>
        <Pointer>
          <div className="text-4xl">👆</div>
        </Pointer>
      </div>
    </div>
  )
}

function VideoTextPreview() {
  const containerRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const node = containerRef.current
    if (!node) {
      return
    }
    const video = node.querySelector("video")
    if (video) {
      const seekBright = () => {
        if (video.currentTime < 0.8 || video.currentTime > 5.0) {
          video.currentTime = 1.0
        }
      }
      video.addEventListener("loadedmetadata", seekBright, { once: true })
      video.addEventListener("timeupdate", () => {
        if (video.currentTime > 5.2) {
          video.currentTime = 1.0
        }
      })
      if (video.readyState >= 1) {
        seekBright()
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative h-[300px] w-full overflow-hidden"
    >
      <VideoText
        src={`${OCEAN_VIDEO_URL}#t=1.0`}
        fontSize={22}
        fontWeight="900"
      >
        OCEAN
      </VideoText>
    </div>
  )
}

function ShineBorderPreview() {
  return (
    <Card className="relative w-[420px] overflow-hidden">
      <ShineBorder
        borderWidth={4}
        duration={4}
        shineColor={["#7c3aed", "#ec4899", "#f59e0b"]}
      />
      <CardHeader>
        <CardTitle className="text-2xl">Login</CardTitle>
        <CardDescription>
          Enter your credentials to access your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="preview-shine-email">Email</Label>
            <Input
              id="preview-shine-email"
              type="email"
              placeholder="name@example.com"
              readOnly
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="preview-shine-password">Password</Label>
            <Input
              id="preview-shine-password"
              type="password"
              value="••••••••"
              readOnly
            />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button type="button" className="w-full">
          Sign In
        </Button>
      </CardFooter>
    </Card>
  )
}

export interface PreviewOverrideConfig {
  render: (theme: PreviewTheme) => React.ReactNode
}

export const PREVIEW_OVERRIDES: Record<string, PreviewOverrideConfig> = {
  "animated-beam-demo": {
    render: () => <AnimatedBeamPreview />,
  },
  "animated-shiny-text-demo": {
    render: () => <AnimatedShinyTextPreview />,
  },
  "animated-theme-toggler-demo": {
    render: (theme) => <AnimatedThemeTogglerPreview initialTheme={theme} />,
  },
  "backlight-video-demo": {
    render: () => <BacklightPreview />,
  },
  "backlight-image-demo": {
    render: () => <BacklightPreview />,
  },
  "cool-mode-demo": {
    render: () => <CoolModePreview />,
  },
  "dia-text-reveal-demo": {
    render: () => (
      <div className="flex min-h-64 items-center justify-center p-8">
        <DiaTextReveal
          className="text-8xl font-bold tracking-tight"
          text="Magic UI"
          colors={["#A97CF8", "#F38CB8", "#FDCC92"]}
        />
      </div>
    ),
  },
  "hero-video-dialog-demo": {
    render: () => <HeroVideoDialogPreview />,
  },
  "kinetic-text-demo": {
    render: () => (
      <div className="relative flex justify-center">
        <KineticText
          text="Nostalgia"
          className="text-[7.5rem] tracking-[-0.04em] [font-optical-sizing:auto]"
        />
      </div>
    ),
  },
  "text-animate-demo": {
    render: () => (
      <TextAnimate
        animation="blurInUp"
        by="character"
        duration={1.9}
        once
        className="text-foreground text-6xl font-bold tracking-tight"
      >
        Blur in by character
      </TextAnimate>
    ),
  },
  "text-reveal-demo": {
    render: () => <TextRevealPreview />,
  },
  "glare-hover-demo": {
    render: (theme) => <GlareHoverPreview theme={theme} />,
  },
  "floating-3d-particles-demo": {
    render: (theme) => <Floating3DParticlesPreview theme={theme} />,
  },
  "android-demo": {
    render: () => (
      <div className="relative h-[520px] w-[260px]">
        <Android className="size-full" videoSrc={`${OCEAN_VIDEO_URL}#t=1.0`} />
      </div>
    ),
  },
  "android-demo-3": {
    render: () => (
      <div className="relative h-[520px] w-[260px]">
        <Android className="size-full" videoSrc={`${OCEAN_VIDEO_URL}#t=1.0`} />
      </div>
    ),
  },
  "animated-circular-progress-bar-demo": {
    render: (theme) => <AnimatedCircularProgressPreview theme={theme} />,
  },
  "animated-gradient-text-demo": {
    render: () => (
      <AnimatedGradientText
        speed={2.2}
        colorFrom="#4ade80"
        colorTo="#06b6d4"
        className="text-7xl font-bold tracking-tight"
      >
        Fast Gradient
      </AnimatedGradientText>
    ),
  },
  "animated-gradient-text-demo-2": {
    render: () => (
      <AnimatedGradientText
        speed={2.2}
        colorFrom="#4ade80"
        colorTo="#06b6d4"
        className="text-7xl font-bold tracking-tight"
      >
        Fast Gradient
      </AnimatedGradientText>
    ),
  },
  "animated-grid-pattern-demo": {
    render: () => (
      <div className="bg-background relative flex h-[480px] w-full items-center justify-center overflow-hidden rounded-xl border p-12">
        <AnimatedGridPattern
          numSquares={48}
          maxOpacity={0.45}
          duration={1.3}
          repeatDelay={0.2}
          className={cn(
            "stroke-neutral-400/50 dark:stroke-neutral-500/45",
            "mask-[radial-gradient(480px_circle_at_center,white,transparent)]",
            "inset-x-0 inset-y-[-30%] h-[200%] skew-y-12"
          )}
        />
      </div>
    ),
  },
  "blur-fade-demo": {
    render: () => <BlurFadePreview />,
  },
  "border-beam-demo": {
    render: () => <BorderBeamPreview />,
  },
  "code-comparison-demo": {
    render: () => <CodeComparisonPreview />,
  },
  "dot-pattern-demo": {
    render: () => (
      <div className="bg-background relative flex h-[480px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border">
        <DotPattern
          glow={true}
          width={22}
          height={22}
          cr={2.1}
          className="[mask-image:radial-gradient(380px_circle_at_center,white,transparent)] text-neutral-600/80 dark:text-neutral-300/80"
        />
      </div>
    ),
  },
  "dot-pattern-with-glow-effect": {
    render: () => (
      <div className="bg-background relative flex h-[480px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border">
        <DotPattern
          glow={true}
          width={22}
          height={22}
          cr={2.1}
          className="[mask-image:radial-gradient(380px_circle_at_center,white,transparent)] text-neutral-600/80 dark:text-neutral-300/80"
        />
      </div>
    ),
  },
  "flickering-grid-demo": {
    render: (theme) => (
      <div className="bg-background relative h-[480px] w-full overflow-hidden rounded-xl border">
        <FlickeringGrid
          className="absolute inset-0 z-0 size-full"
          squareSize={6}
          gridGap={6}
          color={theme === "dark" ? "#9CA3AF" : "#4B5563"}
          maxOpacity={0.7}
          flickerChance={0.28}
        />
      </div>
    ),
  },
  "highlighter-demo": {
    render: (theme) => <HighlighterPreview theme={theme} />,
  },
  "hyper-text-demo": {
    render: () => (
      <HyperText
        className="text-foreground text-7xl font-bold tracking-tight"
        duration={750}
        animateOnHover
      >
        Hover Me!
      </HyperText>
    ),
  },
  "interactive-grid-pattern-demo": {
    render: () => (
      <div className="bg-background relative flex h-[480px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border">
        <InteractiveGridPattern
          className="[mask-image:radial-gradient(420px_circle_at_center,white,transparent)]"
          width={32}
          height={32}
          squares={[32, 20]}
          squaresClassName="hover:fill-blue-500"
        />
      </div>
    ),
  },
  "interactive-grid-pattern-demo-2": {
    render: () => (
      <div className="bg-background relative flex h-[480px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border">
        <InteractiveGridPattern
          className="[mask-image:radial-gradient(420px_circle_at_center,white,transparent)]"
          width={32}
          height={32}
          squares={[32, 20]}
          squaresClassName="hover:fill-blue-500"
        />
      </div>
    ),
  },
  "iphone-demo": {
    render: () => (
      <div className="w-[265px]">
        <Iphone videoSrc={`${OCEAN_VIDEO_URL}#t=1.0`} />
      </div>
    ),
  },
  "iphone-demo-3": {
    render: () => (
      <div className="w-[265px]">
        <Iphone videoSrc={`${OCEAN_VIDEO_URL}#t=1.0`} />
      </div>
    ),
  },
  "light-rays-demo": {
    render: (theme) => <LightRaysPreview theme={theme} />,
  },
  "line-shadow-text-demo": {
    render: (theme) => <LineShadowTextPreview theme={theme} />,
  },
  "morphing-text-demo": {
    render: () => (
      <MorphingText
        texts={["Magic", "Morph", "Fluid", "Smooth"]}
        className="text-foreground h-28 text-[5.5rem]"
      />
    ),
  },
  "progressive-blur-demo": {
    render: () => <ProgressiveBlurPreview />,
  },
  "ripple-demo": {
    render: () => (
      <div className="bg-background relative flex h-[480px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border">
        <p className="text-foreground z-10 text-center text-6xl font-semibold tracking-tighter whitespace-pre-wrap">
          Ripple
        </p>
        <Ripple mainCircleOpacity={0.32} />
      </div>
    ),
  },
  "safari-demo": {
    render: () => (
      <div className="w-[820px]">
        <Safari url="magicui.design" videoSrc={`${OCEAN_VIDEO_URL}#t=1.0`} />
      </div>
    ),
  },
  "safari-demo-3": {
    render: () => (
      <div className="w-[820px]">
        <Safari url="magicui.design" videoSrc={`${OCEAN_VIDEO_URL}#t=1.0`} />
      </div>
    ),
  },
  "scroll-progress-demo": {
    render: () => <ScrollProgressPreview />,
  },
  "shimmer-button-demo": {
    render: () => (
      <ShimmerButton
        shimmerSize="0.12em"
        shimmerDuration="2.2s"
        shimmerColor="#ffffff"
        className="px-9 py-4 shadow-2xl"
      >
        <span className="text-center text-xl leading-none font-semibold tracking-tight whitespace-pre-wrap text-white">
          Shimmer Button
        </span>
      </ShimmerButton>
    ),
  },
  "shiny-button-demo": {
    render: () => (
      <ShinyButton className="border-foreground/25 px-9 py-4 text-lg font-semibold">
        Shiny Button
      </ShinyButton>
    ),
  },
  "smooth-cursor-demo": {
    render: (theme) => <SmoothCursorPreview theme={theme} />,
  },
  "terminal-demo": {
    render: () => <TerminalPreview />,
  },
  "text-3d-flip-demo": {
    render: () => (
      <Text3DFlip
        className="bg-background font-serif text-6xl font-medium tracking-tight"
        textClassName="bg-background text-foreground"
        flipTextClassName="bg-background text-foreground"
        rotateDirection="top"
        staggerDuration={0.025}
        staggerFrom="first"
        transition={{ type: "spring", damping: 24, stiffness: 180 }}
      >
        Stay hungry, stay foolish
      </Text3DFlip>
    ),
  },
  "typing-animation-demo": {
    render: () => (
      <TypingAnimation
        duration={80}
        startOnView={false}
        className="text-foreground text-6xl font-bold tracking-tight"
      >
        Hello World! 👋
      </TypingAnimation>
    ),
  },
  "animated-list-demo": {
    render: () => <AnimatedListPreview />,
  },
  "aurora-text-demo": {
    render: () => (
      <h1 className="text-foreground text-7xl font-bold tracking-tighter">
        Ship <AuroraText speed={2.4}>beautiful</AuroraText>
      </h1>
    ),
  },
  "glyph-matrix-demo": {
    render: (theme) => (
      <div className="border-border bg-background relative h-[460px] w-full overflow-hidden rounded-xl border">
        <GlyphMatrix
          glyphs="01·•+*/\<>="
          cellSize={22}
          mutationRate={0.08}
          interval={75}
          fadeBottom={0.5}
          color={theme === "dark" ? "#ffffff" : "#111827"}
        />
      </div>
    ),
  },
  "grid-pattern-demo": {
    render: () => (
      <div className="bg-background relative flex h-[480px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border">
        <GridPattern
          squares={[
            [5, 3],
            [6, 4],
            [7, 2],
            [8, 5],
            [9, 3],
            [10, 6],
            [11, 4],
            [12, 5],
            [8, 7],
            [6, 6],
          ]}
          className={cn(
            "stroke-neutral-400/65 dark:stroke-neutral-500/55",
            "[mask-image:radial-gradient(420px_circle_at_center,white,transparent)]",
            "inset-x-0 inset-y-[-30%] h-[200%] skew-y-12"
          )}
        />
      </div>
    ),
  },
  "magic-card-demo": {
    render: (theme) => <MagicCardPreview theme={theme} />,
  },
  "neon-gradient-card-demo": {
    render: (theme) => (
      <NeonGradientCard className="max-w-md items-center justify-center text-center">
        <span
          className={cn(
            "pointer-events-none z-10 h-full bg-clip-text text-center text-6xl leading-none font-bold tracking-tighter text-balance whitespace-pre-wrap text-transparent",
            theme === "dark"
              ? "bg-linear-to-br from-[#ff2975] from-35% to-[#00FFF1] drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)]"
              : "bg-linear-to-br from-[#e11d48] from-35% to-[#0284c7]"
          )}
        >
          Neon Gradient Card
        </span>
      </NeonGradientCard>
    ),
  },
  "particles-demo": {
    render: (theme) => (
      <div className="bg-background relative flex h-[480px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border">
        <span className="text-foreground pointer-events-none z-10 text-center text-7xl leading-none font-semibold whitespace-pre-wrap">
          Particles
        </span>
        <Particles
          className="absolute inset-0 z-0"
          quantity={140}
          size={1.6}
          staticity={28}
          ease={40}
          color={theme === "dark" ? "#ffffff" : "#111827"}
          refresh
        />
      </div>
    ),
  },
  "pointer-demo-1": {
    render: () => <PointerPreview />,
  },
  "pulsating-button-demo": {
    render: () => (
      <PulsatingButton
        duration="1.3s"
        distance="14px"
        className="px-7 py-3.5 text-lg font-semibold"
      >
        Join Affiliate Program
      </PulsatingButton>
    ),
  },
  "ripple-button-demo": {
    render: (theme) => (
      <RippleButton
        rippleColor={theme === "dark" ? "#60a5fa" : "#2563eb"}
        className="h-28 w-80 rounded-2xl text-4xl font-semibold"
      >
        Click me
      </RippleButton>
    ),
  },
  "shine-border-demo": {
    render: () => <ShineBorderPreview />,
  },
  "sparkles-text-demo": {
    render: () => (
      <SparklesText
        sparklesCount={14}
        className="text-foreground text-8xl font-bold tracking-tight"
      >
        Magic UI
      </SparklesText>
    ),
  },
  "spinning-text-demo": {
    render: () => (
      <SpinningText
        radius={5.5}
        duration={6.5}
        className="text-foreground text-3xl font-semibold tracking-wider uppercase"
      >
        learn more • earn more • grow more •
      </SpinningText>
    ),
  },
  "video-text-demo": {
    render: () => <VideoTextPreview />,
  },
  "word-rotate-demo": {
    render: () => (
      <WordRotate
        duration={1400}
        className="text-foreground text-7xl font-bold tracking-tight"
        words={["Word", "Rotate"]}
      />
    ),
  },
}
