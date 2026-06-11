'use client'

import { User } from 'lucide-react'

export default function CharacterPortrait() {
  return (
    <div className="flex justify-center mb-4">
      <div className="hexagon-portrait">
        <User size={48} className="text-[#8B6914]" strokeWidth={1.5} />
      </div>
    </div>
  )
}
