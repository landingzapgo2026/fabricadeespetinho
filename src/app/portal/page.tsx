'use client'

import { useState } from 'react'
import {
  Flame,
  QrCode,
  Bike,
  UserCog,
  ChefHat,
  ShieldCheck,
  Beef,
  ArrowRight,
  Phone,
  MapPin,
  Clock,
} from 'lucide-react'

const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/\D/g, '')
const wa = (texto: string) =>
  WHATSAPP
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`
    : '/#cardapio'

const NAV = [
  { label: 'Cardápio', href: '/#cardapio', icon: Beef },
  { label: 'Delivery WhatsApp', href: wa('Olá! Quero fazer um pedido na Fábrica de Espetos.'), icon: Bike },
  { label: 'Salão', href: '/pdv', icon: UserCog },
  { label: 'Cozinha / Churrasqueira', href: '/setor/producao', icon: ChefHat },
  { label: 'Admin & PDV', href: '/admin', icon: ShieldCheck },
]

const ENTRIES = [
  {
    title: 'Cardápio & Delivery',
    desc: 'Cortes bovinos, suínos e espetinhos crus para levar.',
    href: '/#cardapio',
    icon: Beef,
    accent: 'text-brand-red',
    bg: 'bg-brand-red/10',
  },
  {
    title: 'Delivery WhatsApp',
    desc: 'Peça pelo WhatsApp com atendimento por IA.',
    href: wa('Olá! Quero fazer um pedido na Fábrica de Espetos.'),
    icon: Bike,
    accent: 'text-brand-emerald',
    bg: 'bg-brand-emerald/10',
    external: true,
  },
  {
    title: 'Salão & Atendimento',
    desc: 'Comandas, mesas e pedidos no salão.',
    href: '/pdv',
    icon: UserCog,
    accent: 'text-brand-amber',
    bg: 'bg-brand-amber/10',
  },
  {
    title: 'Açougue & Cortes',
    desc: 'Fila de cortes, desossa e pesagem.',
    href: '/setor/acougue',
    icon: Beef,
    accent: 'text-brand-red',
    bg: 'bg-brand-red/10',
  },
  {
    title: 'Cozinha / Churrasqueira',
    desc: 'Produção dos espetinhos e pão de alho.',
    href: '/setor/producao',
    icon: ChefHat,
    accent: 'text-brand-amber',
    bg: 'bg-brand-amber/10',
  },
  {
    title: 'Admin & PDV',
    desc: 'Caixa, estoque, pedidos e financeiro.',
    href: '/admin',
    icon: ShieldCheck,
    accent: 'text-slate-700',
    bg: 'bg-slate-900/10',
  },
]

export default function PortalPage() {
  const [mesa, setMesa] = useState('')

  const entrarNaMesa = () => {
    const t = mesa.trim().padStart(2, '0')
    if (t) window.location.href = `/?mesa=${t}`
  }

  return (
    <div className="min-h-screen bg-client-bg font-body">
      {/* Faixa de perfis — igual ao layout de referência */}
      <div className="bg-ops-bg text-white">
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 py-1.5">
          {NAV.map((p) => {
            const Icon = p.icon
            return (
              <a
                key={p.label}
                href={p.href}
                target={p.href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold text-slate-300 transition-all hover:bg-ops-surface hover:text-white"
              >
                <Icon size={12} />
                {p.label}
              </a>
            )
          })}
        </div>
      </div>

      {/* Header claro com blur — igual ao layout de referência */}
      <header className="sticky top-0 z-40 border-b border-client-border bg-client-bg/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-red to-brand-amber shadow-lg shadow-brand-red/30"
              aria-label="Fábrica de Espetos"
            >
              <Flame className="h-6 w-6 text-white" />
            </a>
            <div>
              <p className="text-base font-extrabold tracking-tight text-slate-900">
                Açougue & Fábrica de Espetos
              </p>
              <p className="text-sm font-semibold text-brand-amber">
                Carnes Nobres · Espetinhos Crus · Delivery
              </p>
            </div>
            <a
              href={wa('Olá! Vim pelo portal e quero fazer um pedido.')}
              target={WHATSAPP ? '_blank' : undefined}
              rel="noreferrer"
              className="ml-auto hidden items-center gap-2 rounded-full bg-brand-emerald px-4 py-2 text-sm font-bold text-white shadow-lg shadow-brand-emerald/25 transition hover:brightness-110 sm:flex"
            >
              <Phone className="h-4 w-4" /> WhatsApp
            </a>
          </div>
        </div>
      </header>

      <main className="animate-fade-in">
        {/* Boas-vindas + número da mesa */}
        <section className="px-4 pt-10">
          <div className="mx-auto w-full max-w-sm rounded-3xl border border-client-border bg-white p-6 text-center shadow-xl animate-slide-up">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-red/10">
              <QrCode className="h-7 w-7 text-brand-red" />
            </div>
            <h1 className="mt-3 text-lg font-extrabold text-slate-900">
              Bem-vindo à Fábrica de Espetos
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Escaneie o QR Code da mesa ou informe o número para começar
            </p>

            <label className="mt-4 block text-xs font-bold uppercase tracking-wider text-slate-400">
              Número da mesa
            </label>
            <input
              value={mesa}
              onChange={(e) => setMesa(e.target.value.replace(/\D/g, '').slice(0, 2))}
              placeholder="ex: 04"
              inputMode="numeric"
              className="mt-1 w-full rounded-xl border border-client-border bg-slate-50 px-4 py-3 text-center text-lg font-extrabold tracking-widest text-slate-900 outline-none focus:border-brand-red"
            />
            <button
              onClick={entrarNaMesa}
              disabled={!mesa}
              className="mt-3 w-full rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition hover:bg-brand-redDark active:scale-95 disabled:opacity-40"
            >
              Entrar na Mesa
            </button>

            <div className="mt-3 grid gap-2">
              <a
                href="/#cardapio"
                className="flex items-center justify-center gap-2 rounded-xl border border-client-border bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Ver cardápio e pedir <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={wa('Olá! Quero atendimento pelo WhatsApp da Fábrica de Espetos.')}
                target={WHATSAPP ? '_blank' : undefined}
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-brand-emerald px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-emerald/25 transition hover:brightness-110"
              >
                <Phone className="h-4 w-4" /> Pedir no WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* Entradas do sistema */}
        <section className="mx-auto max-w-7xl px-4 py-10">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ENTRIES.map((e) => {
              const Icon = e.icon
              return (
                <a
                  key={e.title}
                  href={e.href}
                  target={e.external ? '_blank' : undefined}
                  rel={e.external ? 'noreferrer' : undefined}
                  className="group flex items-start gap-3 rounded-2xl border border-client-border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-red/30 hover:shadow-md"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${e.bg} ${e.accent}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-extrabold text-slate-900">{e.title}</p>
                    <p className="mt-0.5 text-sm text-slate-500">{e.desc}</p>
                  </div>
                  <ArrowRight className="ml-auto mt-1 h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-brand-red" />
                </a>
              )
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> Pentecoste - CE
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Entrega e retirada conforme o dia
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Bike className="h-3.5 w-3.5" /> Delivery na cidade e região
            </span>
          </div>
        </section>
      </main>

      <footer className="py-6 text-center text-sm text-slate-400">
        Fábrica de Espetos · Carnes Nobres · Espetinhos Crus · Delivery · Pentecoste - CE
      </footer>
    </div>
  )
}
