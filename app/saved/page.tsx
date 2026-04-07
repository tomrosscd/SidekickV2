import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Prompt, Skill } from '@/types'
import { SavedClient } from './SavedClient'

export const metadata = {
  title: 'Saved — Sidekick',
  description: 'Your saved prompts and skills.',
}

export default async function SavedPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?reason=auth-required')
  }

  // Fetch saved IDs per type
  const [{ data: savedPromptRows }, { data: savedSkillRows }] = await Promise.all([
    supabase
      .from('user_saves')
      .select('item_id')
      .eq('user_id', user.id)
      .eq('item_type', 'prompt'),
    supabase
      .from('user_saves')
      .select('item_id')
      .eq('user_id', user.id)
      .eq('item_type', 'skill'),
  ])

  const promptIds = (savedPromptRows ?? []).map(r => r.item_id as string)
  const skillIds  = (savedSkillRows  ?? []).map(r => r.item_id as string)

  // Fetch full records in parallel — only published items
  const [{ data: prompts }, { data: skills }] = await Promise.all([
    promptIds.length > 0
      ? supabase
          .from('prompts')
          .select('*')
          .in('id', promptIds)
          .eq('status', 'published')
          .order('title')
      : Promise.resolve({ data: [] }),
    skillIds.length > 0
      ? supabase
          .from('skills')
          .select('*')
          .in('id', skillIds)
          .eq('status', 'published')
          .order('title')
      : Promise.resolve({ data: [] }),
  ])

  return (
    <SavedClient
      initialPrompts={(prompts ?? []) as Prompt[]}
      initialSkills={(skills  ?? []) as Skill[]}
    />
  )
}
