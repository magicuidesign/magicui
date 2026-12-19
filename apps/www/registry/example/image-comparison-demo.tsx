import {
  ImageComparison,
  ImageComparisonImage,
  ImageComparisonLabel,
  ImageComparisonSlider,
} from "@/registry/magicui/image-comparison"

export default function ImageComparisonDemo() {
  return (
    <div className="w-full max-w-3xl">
      <ImageComparison
        className="border-border aspect-video w-full rounded-xl border shadow-sm"
        ariaLabel="Compare light and dark theme previews"
      >
        <ImageComparisonImage
          src="https://startup-template-sage.vercel.app/hero-light.png"
          alt="Magic UI Startup Template in light mode"
          position="before"
        />
        <ImageComparisonImage
          src="https://startup-template-sage.vercel.app/hero-dark.png"
          alt="Magic UI Startup Template in dark mode"
          position="after"
        />
        <ImageComparisonLabel position="before">Light</ImageComparisonLabel>
        <ImageComparisonLabel position="after">Dark</ImageComparisonLabel>
        <ImageComparisonSlider />
      </ImageComparison>
    </div>
  )
}
