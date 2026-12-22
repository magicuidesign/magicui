import { Backlight } from "@/registry/magicui/backlight"
import { Iphone } from "@/registry/magicui/iphone"

const PHOTO =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?fit=crop&w=804&h=1748&q=85"

export default function BacklightIphone() {
  return (
    <div className="relative w-full max-w-[230px]">
      <Backlight
        blur={30}
        opacity={0.8}
        aria-hidden="true"
        className="absolute inset-[3%]"
      >
        <img
          src={PHOTO}
          alt=""
          className="absolute inset-0 size-full rounded-[36px] object-cover"
        />
      </Backlight>
      <Iphone
        src={PHOTO}
        role="img"
        aria-label="Waves on a beach at sunrise"
        className="relative"
      />
    </div>
  )
}
