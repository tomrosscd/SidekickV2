'use client'

/**
 * SavesContext
 * Provides a single shared set of saved items for the session.
 * Wraps the whole app via layout.tsx — only activates for logged-in users.
 *
 * Usage:
 *   const { isSaved, toggle } = useSaves()
 *   toggle('prompt', prompt.id)   // saves or unsaves with optimistic update + toast
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

export type SaveItemType = 'prompt' | 'skill'

interface SavesContextValue {
  /** True once the initial fetch has completed (user may or may not be logged in). */
  isLoaded: boolean
  /** True only when a user is logged in. Determines whether to show save buttons. */
  isLoggedIn: boolean
  isSaved: (type: SaveItemType, id: string) => boolean
  toggle: (type: SaveItemType, id: string) => Promise<void>
}

const SavesContext = createContext<SavesContextValue>({
  isLoaded: false,
  isLoggedIn: false,
  isSaved: () => false,
  toggle: async () => {},
})

export function SavesProvider({ children }: { children: React.ReactNode }) {
  const supabase = createClient()

  // Set of composite keys "type:id" — O(1) lookups
  const [saved, setSaved] = useState<Set<string>>(new Set())
  const [userId, setUserId] = useState<string | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        setIsLoaded(true)
        return
      }

      setUserId(user.id)

      const { data } = await supabase
        .from('user_saves')
        .select('item_type, item_id')
        .eq('user_id', user.id)

      if (data) {
        setSaved(new Set(data.map(r => `${r.item_type}:${r.item_id}`)))
      }

      setIsLoaded(true)
    }

    load()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!session) {
          setUserId(null)
          setSaved(new Set())
        } else if (event === 'SIGNED_IN') {
          // Reload saves on sign-in
          load()
        }
      }
    )

    return () => subscription.unsubscribe()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const isSaved = useCallback(
    (type: SaveItemType, id: string) => saved.has(`${type}:${id}`),
    [saved]
  )

  const toggle = useCallback(
    async (type: SaveItemType, id: string) => {
      if (!userId) return

      const key = `${type}:${id}`
      const wasSaved = saved.has(key)

      // Optimistic update — flip immediately, revert on error
      setSaved(prev => {
        const next = new Set(prev)
        wasSaved ? next.delete(key) : next.add(key)
        return next
      })

      if (wasSaved) {
        const { error } = await supabase
          .from('user_saves')
          .delete()
          .eq('user_id', userId)
          .eq('item_type', type)
          .eq('item_id', id)

        if (error) {
          setSaved(prev => { const next = new Set(prev); next.add(key); return next })
          toast.error('Could not remove from saved')
        } else {
          toast.success('Removed from saved')
        }
      } else {
        const { error } = await supabase
          .from('user_saves')
          .insert({ user_id: userId, item_type: type, item_id: id })

        if (error) {
          setSaved(prev => { const next = new Set(prev); next.delete(key); return next })
          toast.error('Could not save item')
        } else {
          toast.success('Saved', {
            action: {
              label: 'View saved →',
              onClick: () => { window.location.href = '/saved' },
            },
          })
        }
      }
    },
    [userId, saved, supabase]
  )

  return (
    <SavesContext.Provider value={{ isLoaded, isLoggedIn: !!userId, isSaved, toggle }}>
      {children}
    </SavesContext.Provider>
  )
}

export function useSaves() {
  return useContext(SavesContext)
}
