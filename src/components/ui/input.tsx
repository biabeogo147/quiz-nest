import type { ComponentProps } from 'react'
import { cn } from '@/utils/cn'
export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'min-h-12 w-full min-w-0 rounded-lg border-2 bg-card px-3 text-base placeholder:text-muted-foreground aria-invalid:border-destructive disabled:opacity-60',
        className,
      )}
      {...props}
    />
  )
}
