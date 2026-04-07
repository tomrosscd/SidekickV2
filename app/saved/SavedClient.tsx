'use client'

/**
 * SavedClient
 * Renders the user's saved prompts and skills with a tab toggle.
 *
 * The initial data comes from SSR (app/saved/page.tsx).
 * Live filtering uses SavesContext — when a user unsaves an item via the
 * ribbon button on a card, it disappears immediately without a page reload.
 */

import { useState } from 'react'
import { Bookmark } from 'lucide-react'
import Link from 'next/link'
import { PromptCard } from '@/components/PromptCard'
import { SkillCard } from '@/components/SkillCard'
import { Header } from '@/components/Header'
import { TimeframeProvider } from '@/components/TimeframeContext'
import { useSaves } from '@/components/SavesContext'
import type { Prompt, Skill } from '@/types'

type Tab = 'prompts' | 'skills'

interface SavedClientProps {
  initialPrompts: Prompt[]
  initialSkills: Skill[]
}

export function SavedClient({ initialPrompts, initialSkills }: SavedClientProps) {
  const [tab, setTab] = useState<Tab>('prompts')
  const { isSaved } = useSaves()

  // Filter in real-time so unsaves take effect immediately
  const prompts = initialPrompts.filter(p => isSaved('prompt', p.id))
  const skills  = initialSkills.filter(s => isSaved('skill', s.id))

  const promptCount = prompts.length
  const skillCount  = skills.length

  return (
    <TimeframeProvider>
      <Header showTimeframe={false} />

      <main className="max-w-[1320px] mx-auto px-4 sm:px-5 py-8 pb-20"
            style={{ background: 'var(--shell-bg)' }}>

        {/* Page heading */}
        <div className="mb-8">
          <div className="flex items-center gap-2.5 mb-1.5">
            <Bookmark size={18} style={{ color: 'var(--library-accent)' }} />
            <h1 className="type-h1">Saved</h1>
          </div>
          <p className="type-body-sm" style={{ color: 'var(--shell-muted-fg)' }}>
            Your bookmarked prompts and skills.
          </p>
        </div>

        {/* Tab toggle */}
        <div className="flex items-center gap-1 mb-8 border-b" style={{ borderColor: 'var(--shell-border)' }}>
          {([['prompts', 'Prompts', promptCount], ['skills', 'Skills', skillCount]] as const).map(
            ([value, label, count]) => (
              <button
                key={value}
                onClick={() => setTab(value)}
                className="relative px-4 py-3 text-body-sm font-[700] flex items-center gap-2 transition-colors border-b-2 -mb-px"
                style={{
                  borderBottomColor: tab === value ? 'var(--library-accent)' : 'transparent',
                  color: tab === value ? 'var(--shell-fg)' : 'var(--shell-muted-fg)',
                  background: tab === value ? 'var(--filter-tab-active-bg)' : 'transparent',
                }}
              >
                {label}
                <span
                  className="text-[11px] font-[900] h-5 min-w-[20px] px-1.5 flex items-center justify-center rounded-full"
                  style={{ background: 'var(--library-chip-bg)', color: 'var(--library-chip-fg)' }}
                >
                  {count}
                </span>
              </button>
            )
          )}
        </div>

        {/* Content */}
        {tab === 'prompts' && (
          prompts.length > 0 ? (
            <div className="grid gap-5 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
              {prompts.map(prompt => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          ) : (
            <EmptyState
              type="prompts"
              href="/"
              linkLabel="Browse prompts"
            />
          )
        )}

        {tab === 'skills' && (
          skills.length > 0 ? (
            <div className="grid gap-5 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
              {skills.map(skill => (
                <SkillCard key={skill.id} skill={skill} />
              ))}
            </div>
          ) : (
            <EmptyState
              type="skills"
              href="/skills"
              linkLabel="Browse skills"
            />
          )
        )}

      </main>
    </TimeframeProvider>
  )
}

function EmptyState({
  type,
  href,
  linkLabel,
}: {
  type: 'prompts' | 'skills'
  href: string
  linkLabel: string
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: 'var(--library-chip-bg)' }}
      >
        <Bookmark size={20} style={{ color: 'var(--library-accent)' }} />
      </div>
      <p className="type-h3 mb-1" style={{ color: 'var(--shell-fg)' }}>
        No saved {type} yet
      </p>
      <p className="type-body-sm mb-6" style={{ color: 'var(--shell-muted-fg)' }}>
        Use the ribbon on any {type === 'prompts' ? 'prompt' : 'skill'} card to save it here.
      </p>
      <Link
        href={href}
        className="inline-flex h-10 items-center px-5 rounded-lg text-caption font-[700] text-white transition-opacity hover:opacity-90"
        style={{ background: 'var(--library-accent)' }}
      >
        {linkLabel}
      </Link>
    </div>
  )
}
