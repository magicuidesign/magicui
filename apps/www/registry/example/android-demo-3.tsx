import { Android } from "@/registry/magicui/android"

export default function AndroidVideoDemo() {
  return (
    <Android
      className="h-auto w-[260px] max-w-full drop-shadow-xl"
      videoSrc="https://videos.pexels.com/video-files/14993748/14993748-sd_360_640_30fps.mp4"
      aria-label="A walk through a misty forest"
    />
  )
}
