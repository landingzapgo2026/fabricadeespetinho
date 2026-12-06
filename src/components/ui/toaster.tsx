'use client'

import { Toaster as SonnerToaster } from 'sonner'

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      richColors
      className="top-[unset] bottom-2/4 sm:bottom-[unset] sm:top-0"
    />
  )
}