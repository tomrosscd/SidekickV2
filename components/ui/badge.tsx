import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-1 text-label uppercase transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-dg text-white',
        secondary:
          'border-transparent bg-lg text-dg',
        outline:
          'border-brand-border text-brand-gray bg-transparent',
        // ── B. Curation badges — promoted/editorial status ──────────────────
        // Deliberately library-agnostic colours so they read as "status"
        // across Convert, Sidekick, and Claude contexts.
        featured:
          'bg-[rgba(92,77,230,0.08)] border-[rgba(92,77,230,0.30)] text-[#3629b5]',
        recommended:
          'bg-[rgba(217,119,6,0.08)] border-[rgba(217,119,6,0.28)] text-[#92640c]',
        // ── C. Source badges — quiet metadata ───────────────────────────────
        source:
          'bg-transparent border-brand-border text-brand-gray',
        // ── Status / admin variants ──────────────────────────────────────────
        new:
          'border-transparent bg-[rgba(255,163,102,0.15)] text-[#a84a00] border-[rgba(255,163,102,0.4)]',
        needsFilling:
          'border-transparent bg-[rgba(255,163,102,0.15)] text-[#a84a00] border-[rgba(255,163,102,0.4)]',
        draft:
          'border-transparent bg-[rgba(122,138,132,0.15)] text-brand-gray border-[rgba(122,138,132,0.3)]',
        internal:
          'border-transparent bg-[rgba(39,56,47,0.1)] text-dg border-[rgba(39,56,47,0.2)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
