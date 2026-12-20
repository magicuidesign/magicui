"use client"

import { cn } from "@/lib/utils"

interface Avatar {
  imageUrl: string
  profileUrl: string
  alt?: string
}
interface AvatarCirclesProps {
  /** The class name to be applied to the component. */
  className?: string
  /** Extra count shown in the trailing `+N` circle when greater than `0`. */
  numPeople?: number
  /** List of avatars with image URL, profile URL, and optional alt. */
  avatarUrls: Avatar[]
}

export const AvatarCircles = ({
  numPeople,
  className,
  avatarUrls,
}: AvatarCirclesProps) => {
  return (
    <div className={cn("z-10 flex -space-x-4 rtl:space-x-reverse", className)}>
      {avatarUrls.map((url, index) => (
        <a
          key={`${url.profileUrl}-${url.imageUrl}-${index}`}
          className="rounded-full"
          href={url.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            className="h-10 w-10 rounded-full border-2 border-white object-cover dark:border-gray-800"
            src={url.imageUrl}
            width={40}
            height={40}
            alt={url.alt ?? `Avatar ${index + 1}`}
          />
        </a>
      ))}
      {(numPeople ?? 0) > 0 && (
        <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-black text-center text-xs font-medium text-white dark:border-gray-800 dark:bg-white dark:text-black">
          +{numPeople}
        </span>
      )}
    </div>
  )
}
