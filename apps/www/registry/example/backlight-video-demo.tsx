import { Backlight } from "@/registry/magicui/backlight"

const videoId = "9CJLtzzUphU"

export default function BacklightVideoDemo() {
  return (
    <Backlight
      blur={30}
      className="mx-auto w-full max-w-lg"
      poster={`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`}
    >
      <iframe
        className="block aspect-video w-full rounded-xl"
        src={`https://www.youtube.com/embed/${videoId}`}
        title="Snowy night walk through Tokyo"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </Backlight>
  )
}
