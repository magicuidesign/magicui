import { Iphone } from "@/registry/magicui/iphone"

export default function IphoneImageDemo() {
  return (
    <Iphone
      className="max-w-[260px] drop-shadow-xl"
      src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?fit=crop&w=804&h=1748&q=85"
      role="img"
      aria-label="Waves on a beach at sunrise"
    />
  )
}
