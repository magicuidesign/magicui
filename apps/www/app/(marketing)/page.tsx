import { constructMetadata } from "@/lib/utils"
import { Hero } from "@/components/sections/hero"
import { Showcase } from "@/components/sections/showcase"
import { Testimonials } from "@/components/sections/testimonials"
import { VideoTestimonials } from "@/components/sections/video-testimonials"

export const metadata = constructMetadata({
  title: "Magic UI | Animated React Components for Tailwind CSS",
  description:
    "Copy free, open-source React components into your Tailwind CSS project. Build animated buttons, text effects, and backgrounds with TypeScript and Motion.",
  alternates: { canonical: "/" },
})

export default function Home() {
  return (
    <>
      <Hero />
      <Showcase />
      <Testimonials />
      <VideoTestimonials />
    </>
  )
}
