import { Iphone } from "@/registry/magicui/iphone"

export default function IphoneVideoDemo() {
  return (
    <Iphone
      className="max-w-[260px] drop-shadow-xl"
      videoSrc="https://videos.pexels.com/video-files/8946986/8946986-sd_506_960_25fps.mp4"
      aria-label="Sample screen recording"
    />
  )
}
