import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
})

export const metadata: Metadata = {
  title: 'Fábrica de Espetos — Açougue, Espetinhos e Delivery | Pentecoste - CE',
  description:
    'Açougue e fábrica de espetinhos em Pentecoste - CE. Cortes bovinos e suínos, espetinhos do mercado nacional, kits de churrasco, delivery e atendimento por IA no WhatsApp.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className={`${jakarta.className} ${jakarta.variable}`}>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
