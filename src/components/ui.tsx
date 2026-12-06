'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

interface RefProps {
  ref?: React.Ref<any>
}

interface SlotProps {
  children?: React.ReactNode
  className?: string
}

export interface PropsOfSlot extends SlotProps, RefProps {}

export const SlotComponent = Slot

export { Slot }