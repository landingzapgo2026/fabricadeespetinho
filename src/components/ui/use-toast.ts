'use client'

import { toast as sonnerToast } from 'sonner'

export function toast(
  title: string,
  options?: { description?: string; variant?: 'default' | 'destructive' | 'success' }
) {
  const variant = options?.variant ?? 'default'
  return sonnerToast(title, {
    description: options?.description,
    className: variant === 'destructive' ? 'bg-destructive text-destructive-foreground' : '',
  })
}