'use client'

/**
 * SaveButton
 * A ribbon-style bookmark that sits in the top-right corner of a card.
 * Only renders for logged-in users (isLoggedIn from SavesContext).
 *
 * The card it lives in must have:
 *   - position: relative  (add `relative` to the card wrapper)
 *   - overflow: hidden    (already present on surface-card via both card components)
 *
 * The ribbon hangs flush from the top-right edge and is clipped by the card.
 */

import { Bookmark } from 'lucide-react'
import { useSaves, type SaveItemType } from './SavesContext'

interface SaveButtonProps {
  type: SaveItemType
  id: string
}

export function SaveButton({ type, id }: SaveButtonProps) {
  const { isSaved, toggle, isLoaded, isLoggedIn } = useSaves()

  // Don't render for guests or before the initial fetch resolves
  if (!isLoaded || !isLoggedIn) return null

  const saved = isSaved(type, id)

  return (
    <button
      onClick={e => {
        e.preventDefault()
        e.stopPropagation()
        toggle(type, id)
      }}
      aria-label={saved ? 'Remove from saved' : 'Save'}
      title={saved ? 'Remove from saved' : 'Save'}
      className="absolute top-0 right-4 z-10 focus:outline-none group"
      style={{ lineHeight: 0 }}
    >
      {/* Ribbon body — hangs from the top, pointed at the bottom */}
      <span
        aria-hidden
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 26,
          height: 38,
          paddingTop: 8,
          clipPath: 'polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)',
          background: saved
            ? 'var(--library-accent)'
            : 'var(--card-border)',
          transition: 'background 0.15s ease, transform 0.1s ease',
          transform: 'scale(1)',
        }}
        className="group-hover:opacity-90"
      >
        <Bookmark
          size={11}
          fill={saved ? 'rgba(255,255,255,0.95)' : 'transparent'}
          stroke={saved ? 'rgba(255,255,255,0.95)' : 'rgba(80,80,80,0.55)'}
          strokeWidth={2}
        />
      </span>
    </button>
  )
}
