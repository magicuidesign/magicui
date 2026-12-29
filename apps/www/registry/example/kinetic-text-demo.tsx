import { KineticText } from "@/registry/magicui/kinetic-text"

export default function KineticTextDemo() {
  return (
    <div className="relative justify-center">
      <KineticText
        as="h2"
        text="Nostalgia"
        className="text-[6rem] tracking-[-5%] [font-optical-sizing:auto]"
      />
    </div>
  )
}
