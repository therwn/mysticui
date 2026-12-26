"use client"

import { LikeButton } from "@/components/mystic/like-button"

async function save(liked: boolean) {
  // Your request. If it throws, the heart goes empty again
  await new Promise((resolve) => setTimeout(resolve, 400))
  return liked
}

/** 128 others like it already. */
export default function LikeButtonDemo() {
  return (
    <LikeButton label="Like this recipe" count={128} onLikedChange={save} />
  )
}
