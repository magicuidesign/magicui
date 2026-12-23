import { Android } from "@/registry/magicui/android"

export default function AndroidImageDemo() {
  return (
    <Android
      className="h-auto w-[260px] max-w-full drop-shadow-xl"
      src="https://images.unsplash.com/photo-1736606355698-5efdb410fe93?fit=crop&w=720&h=1600&q=85"
      role="img"
      aria-label="A tent overlooking a mountain range at sunset"
    />
  )
}
