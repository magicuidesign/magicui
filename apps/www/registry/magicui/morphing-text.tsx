"use client"

import { useCallback, useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

const morphTime = 1.5
const cooldownTime = 0.5

const useMorphingText = (texts: string[]) => {
  const textsRef = useRef(texts)
  const textIndexRef = useRef(0)
  const morphRef = useRef(0)
  const cooldownRef = useRef(0)

  const text1Ref = useRef<HTMLSpanElement>(null)
  const text2Ref = useRef<HTMLSpanElement>(null)

  const updateTexts = useCallback(() => {
    const words = textsRef.current
    const index = textIndexRef.current
    const first = text1Ref.current
    const second = text2Ref.current
    if (!first || !second) return

    const current = words[index % words.length]
    const next = words[(index + 1) % words.length]
    if (first.textContent !== current) first.textContent = current
    if (second.textContent !== next) second.textContent = next
  }, [])

  useEffect(() => {
    textsRef.current = texts
    updateTexts()
  }, [texts, updateTexts])

  const setStyles = useCallback((fraction: number) => {
    const [current1, current2] = [text1Ref.current, text2Ref.current]
    if (!current1 || !current2) return

    current2.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`
    current2.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`

    const invertedFraction = 1 - fraction
    current1.style.filter = `blur(${Math.min(8 / invertedFraction - 8, 100)}px)`
    current1.style.opacity = `${Math.pow(invertedFraction, 0.4) * 100}%`
  }, [])

  const doMorph = useCallback(() => {
    morphRef.current -= cooldownRef.current
    cooldownRef.current = 0

    let fraction = morphRef.current / morphTime

    if (fraction > 1) {
      cooldownRef.current = cooldownTime
      fraction = 1
    }

    setStyles(fraction)
  }, [setStyles])

  const doCooldown = useCallback(() => {
    morphRef.current = 0
    const [current1, current2] = [text1Ref.current, text2Ref.current]
    if (current1 && current2) {
      current2.style.filter = "none"
      current2.style.opacity = "100%"
      current1.style.filter = "none"
      current1.style.opacity = "0%"
    }
  }, [])

  useEffect(() => {
    const first = text1Ref.current
    const second = text2Ref.current
    if (!first || !second) return

    const visibleLayers = new Set<Element>()
    let animationFrameId: number | null = null
    let lastTime: number

    const update = (dt: number) => {
      if (cooldownRef.current > 0 && cooldownRef.current <= dt) {
        textIndexRef.current++
        updateTexts()
      }
      cooldownRef.current -= dt
      if (cooldownRef.current <= 0) doMorph()
      else doCooldown()
    }

    const animate = () => {
      const now = performance.now()
      update((now - lastTime) / 1000)
      lastTime = now
      animationFrameId = requestAnimationFrame(animate)
    }

    const syncAnimation = () => {
      if (visibleLayers.size > 0 && !document.hidden) {
        if (animationFrameId !== null) return
        lastTime = performance.now()
        animationFrameId = requestAnimationFrame(animate)
      } else if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId)
        animationFrameId = null
      }
    }

    update(0)
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visibleLayers.add(target)
        else visibleLayers.delete(target)
      }
      syncAnimation()
    })
    observer.observe(first)
    observer.observe(second)
    document.addEventListener("visibilitychange", syncAnimation)

    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", syncAnimation)
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId)
    }
  }, [doMorph, doCooldown, updateTexts])

  return { text1Ref, text2Ref }
}

interface MorphingTextProps {
  /** Additional classes for the container. */
  className?: string
  /** Array of texts to morph between. */
  texts: string[]
}

const Texts: React.FC<Pick<MorphingTextProps, "texts">> = ({ texts }) => {
  const { text1Ref, text2Ref } = useMorphingText(texts)
  return (
    <>
      <span
        className="absolute inset-x-0 top-0 m-auto inline-block w-full"
        ref={text1Ref}
      />
      <span
        className="absolute inset-x-0 top-0 m-auto inline-block w-full"
        ref={text2Ref}
      />
    </>
  )
}

const SvgFilters: React.FC = () => (
  <svg
    id="filters"
    className="fixed h-0 w-0"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <filter id="threshold">
        <feColorMatrix
          in="SourceGraphic"
          type="matrix"
          values="1 0 0 0 0
                  0 1 0 0 0
                  0 0 1 0 0
                  0 0 0 255 -140"
        />
      </filter>
    </defs>
  </svg>
)

export const MorphingText: React.FC<MorphingTextProps> = ({
  texts,
  className,
}) => (
  <div
    className={cn(
      "relative mx-auto h-16 w-full max-w-3xl text-center font-sans text-[40pt] leading-none font-bold filter-[url(#threshold)_blur(0.6px)] md:h-24 lg:text-[6rem]",
      className
    )}
  >
    <Texts texts={texts} />
    <SvgFilters />
  </div>
)
