import { Backlight } from "@/registry/magicui/backlight"

export default function BacklightVideoDemo() {
  return (
    <Backlight blur={32} saturation={3} className="mx-auto w-full max-w-lg">
      <video
        className="aspect-video w-full rounded-xl object-cover"
        src="https://videos.pexels.com/video-files/3163534/3163534-sd_960_540_30fps.mp4"
        aria-label="Purple and blue particles that move in waves"
        autoPlay
        controls
        loop
        muted
        playsInline
      />
    </Backlight>
  )
}
