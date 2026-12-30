import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const variants = cva(
  'press inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-b-4 border-foreground px-5 font-bold disabled:pointer-events-none disabled:opacity-60',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-action',
        outline: 'bg-card hover:bg-accent',
        icon: 'size-11 min-h-11 border-0 px-0 hover:bg-accent',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)
export function Button({
  className,
  variant,
  type = 'button',
  ...props
}: ComponentProps<'button'> & VariantProps<typeof variants>) {
  return <button type={type} className={cn(variants({ variant }), className)} {...props} />
}
