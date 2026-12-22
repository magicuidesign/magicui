import { Backlight } from "@/registry/magicui/backlight"

export default function BacklightImageDemo() {
  return (
    <Backlight blur={32} className="mx-auto w-full max-w-lg">
      <img
        className="h-auto w-full rounded-xl"
        src={
          "https://plus.unsplash.com/premium_photo-1672201106204-58e9af7a2888?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
        }
        alt="Blue, orange and pink gradient"
      />
    </Backlight>
  )
}
