'use client'

import { Beef, Flame, Truck, ShieldCheck, Clock, MapPin, Phone, ShoppingCart, Star, ChefHat, PackageCheck, CreditCard, ArrowRight, Instagram } from 'lucide-react'

const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/\D/g, '')

export function waLink(texto = 'Olá! Vim pelo site da Fábrica de Espetos e quero fazer um pedido.') {
  return WHATSAPP
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`
    : `/checkout`
}

export function SiteHeader({ cartCount, onOpenCart, onGoMenu }: { cartCount: number; onOpenCart: () => void; onGoMenu?: () => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0b0c]/90 text-white backdrop-blur supports-[backdrop-filter]:bg-[#0b0b0c]/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <a href="#topo" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-red-700 shadow-lg shadow-amber-900/40">
            <Flame className="h-5 w-5 text-white" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-black uppercase tracking-[0.18em] text-amber-400">Fábrica</span>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.28em] text-white/80">de Espetos</span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 text-sm font-medium text-white/80 lg:flex">
          <a className="transition hover:text-amber-400" href="#cardapio">Cardápio</a>
          <a className="transition hover:text-amber-400" href="#cortes">Cortes</a>
          <a className="transition hover:text-amber-400" href="#como-funciona">Como funciona</a>
          <a className="transition hover:text-amber-400" href="#cliente">Cliente VIP</a>
          <a className="transition hover:text-amber-400" href="#contato">Contato</a>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={waLink()}
            target={WHATSAPP ? '_blank' : undefined}
            rel="noreferrer"
            className="hidden items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-[#053b1c] shadow-md transition hover:brightness-110 sm:flex"
          >
            <Phone className="h-4 w-4" /> WhatsApp
          </a>
          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-bold text-amber-300 transition hover:bg-amber-500/20"
            aria-label="Abrir carrinho"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Carrinho</span>
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-black text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}

export function Hero() {
  return (
    <section id="topo" className="relative overflow-hidden bg-[#0b0b0c] text-white">
      <img src="/landing/hero-espetinho.jpg" alt="Espetinhos da Fábrica de Espetos" className="absolute inset-0 h-full w-full object-cover opacity-55" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0b0b0c] via-[#0b0b0c]/85 to-[#0b0b0c]/20" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0b0b0c] to-transparent" />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-400">
            <MapPin className="h-3.5 w-3.5" /> Pentecoste · Ceará
          </span>
          <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Carne de verdade.
            <span className="block bg-gradient-to-r from-amber-400 via-orange-400 to-red-500 bg-clip-text text-transparent">
              Espeto na brasa.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
            Açougue e fábrica de espetinhos em Pentecoste. Cortes bovinos e suínos selecionados,
            espetinhos do mercado nacional e tudo para o seu churrasco — com entrega ou retirada no balcão.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#cardapio"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-7 py-3.5 text-sm font-black uppercase tracking-wide text-[#1a0d00] shadow-xl shadow-orange-900/30 transition hover:brightness-110"
            >
              Ver cardápio e pedir <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={waLink()}
              target={WHATSAPP ? '_blank' : undefined}
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10"
            >
              <Phone className="h-4 w-4 text-[#25D366]" /> Pedir no WhatsApp
            </a>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div>
              <dt className="text-2xl font-black text-amber-400">+100</dt>
              <dd className="text-xs text-white/60">cortes e espetinhos</dd>
            </div>
            <div>
              <dt className="text-2xl font-black text-amber-400">20–40<span className="text-sm"> min</span></dt>
              <dd className="text-xs text-white/60">entrega em Pentecoste</dd>
            </div>
            <div>
              <dt className="text-2xl font-black text-amber-400">-15%</dt>
              <dd className="text-xs text-white/60">para cliente cadastrado</dd>
            </div>
          </dl>
        </div>

        <div className="relative hidden lg:block">
          <div className="absolute -right-6 top-8 w-[420px] rotate-2 overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/60">
            <img src="/landing/espetos.jpg" alt="Espetinhos variados na grelha" className="h-[300px] w-full object-cover" />
          </div>
          <div className="absolute right-24 top-56 w-[300px] -rotate-3 overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/60">
            <img src="/landing/picanha.jpg" alt="Picanha bovina" className="h-[230px] w-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  )
}

export function TrustBar() {
  const itens = [
    { icon: Beef, titulo: 'Carnes frescas e selecionadas', texto: '' },
    { icon: Flame, titulo: 'Espetos artesanais', texto: 'Tempero da casa, na brasa' },
    { icon: Truck, titulo: 'Delivery rápido', texto: 'Pentecoste e região' },
    { icon: ShieldCheck, titulo: 'Preço de clube', texto: 'Cliente cadastrado paga menos' },
  ]
  return (
    <section className="border-y border-black/5 bg-[#faf7f2]">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 lg:grid-cols-4">
        {itens.map((i) => (
          <div key={i.titulo} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700">
              <i.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-stone-900">{i.titulo}</p>
              {i.texto && <p className="text-xs text-stone-500">{i.texto}</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function CortesShowcase() {
  const cards = [
    {
      img: '/landing/bovinos.jpg',
      titulo: 'Bovinos',
      texto: 'Picanha, filé mignon, maminha, fraldinha, ancho, cupim, costela e miúdos.',
      tags: ['Nobres', 'Churrasco', 'Panela'],
    },
    {
      img: '/landing/suinos.jpg',
      titulo: 'Suínos',
      texto: 'Lombo, pernil, copa, costelinha, leitão, bacon, pancetta, calabresa e torresmo.',
      tags: ['Cortes', 'Defumados', 'Embutidos'],
    },
    {
      img: '/landing/espetos.jpg',
      titulo: 'Espetinhos',
      texto: 'Picanha, kafta, costela, cupim, camarão, legumes, queijo coalho e muito mais.',
      tags: ['Tradicionais', 'Premium', 'Frango', 'Porco'],
    },
  ]
  return (
    <section id="cortes" className="scroll-mt-20 bg-[#0b0b0c] py-16 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-amber-500">Açougue completo</p>
            <h2 className="mt-2 text-3xl font-black sm:text-4xl">Do açougue para a sua brasa</h2>
            <p className="mt-3 max-w-2xl text-white/60">
              Mais de 100 opções entre cortes, miúdos, embutidos, espetinhos e acessórios. Tudo com preço de varejo e
              preço exclusivo para cliente cadastrado.
            </p>
          </div>
          <a href="#cardapio" className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 px-5 py-2.5 text-sm font-bold text-amber-300 transition hover:bg-amber-500/10">
            Ver catálogo completo <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {cards.map((c) => (
            <a key={c.titulo} href="#cardapio" className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5">
              <img src={c.img} alt={c.titulo} className="h-56 w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="text-xl font-black">{c.titulo}</h3>
                <p className="mt-1 text-sm text-white/70">{c.texto}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.tags.map((t) => (
                    <span key={t} className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ComoFunciona() {
  const passos = [
    { icon: ChefHat, titulo: '1. Escolha no cardápio', texto: 'Navegue por bovinos, suínos, espetinhos e acessórios e adicione ao carrinho.' },
    { icon: CreditCard, titulo: '2. Finalize o pedido', texto: 'Informe seus dados, escolha entrega ou retirada e pague na entrega ou no balcão.' },
    { icon: PackageCheck, titulo: '3. Receba e prepare', texto: 'Carne fresca e espetos temperados. Na brasa, na AirFryer ou na chapa, fica pronto rápido.' },
  ]
  return (
    <section id="como-funciona" className="scroll-mt-20 bg-[#faf7f2] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-amber-700">Simples assim</p>
          <h2 className="mt-2 text-3xl font-black text-stone-900 sm:text-4xl">Como funciona</h2>
          <p className="mt-3 text-stone-600">Do site para a sua mesa em três passos.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {passos.map((p) => (
            <div key={p.titulo} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-orange-200">
                <p.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-stone-900">{p.titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{p.texto}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Qualidade() {
  const itens = [
    { icon: Beef, titulo: 'Procedência garantida', texto: 'Carnes de frigoríficos fiscalizados, com controle de validade e rastreio por lote.' },
    { icon: ChefHat, titulo: 'Tempero da casa', texto: 'Espetinhos montados e temperados artesanalmente, sem conservantes.' },
    { icon: Clock, titulo: 'Frescor do dia', texto: 'Cortes feitos na hora e produção diária de espetos, pão de alho e kits.' },
    { icon: Star, titulo: 'Preço justo', texto: 'Tabela de varejo transparente e desconto real para cliente cadastrado.' },
  ]
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="relative">
            <img src="/landing/acougue.jpg" alt="Açougue da Fábrica de Espetos" className="h-[340px] w-full rounded-3xl object-cover shadow-xl sm:h-[420px]" />
            <div className="absolute -bottom-6 left-6 rounded-2xl bg-[#0b0b0c] px-5 py-4 text-white shadow-xl">
              <p className="text-2xl font-black text-amber-400">Qualidade</p>
              <p className="text-xs text-white/70">do açougue à brasa</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-amber-700">Nossa promessa</p>
            <h2 className="mt-2 text-3xl font-black text-stone-900 sm:text-4xl">Qualidade em cada detalhe</h2>
            <p className="mt-3 text-stone-600">
              A Fábrica de Espetos nasceu em Pentecoste para levar carne boa e espeto bem temperado para a mesa da
              família cearense. Do corte à embalagem, cuidamos de tudo.
            </p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {itens.map((i) => (
                <div key={i.titulo} className="flex gap-3">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700">
                    <i.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-bold text-stone-900">{i.titulo}</p>
                    <p className="text-sm text-stone-600">{i.texto}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function ClienteVipBanner() {
  return (
    <section className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-700 py-12 text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-white/80">Clube Fábrica de Espetos</p>
          <h2 className="mt-2 text-2xl font-black sm:text-3xl">Cliente cadastrado paga menos em tudo</h2>
          <p className="mt-2 max-w-2xl text-white/85">
            Cadastre-se gratuitamente e desbloqueie a tabela de preço exclusiva, com economia de até 15% em cortes,
            espetinhos e combos.
          </p>
        </div>
        <a href="#cliente" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-orange-700 shadow-lg transition hover:bg-amber-50">
          Quero meu preço exclusivo <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer id="contato" className="scroll-mt-20 bg-[#0b0b0c] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-red-700">
              <Flame className="h-5 w-5" />
            </span>
            <span className="text-sm font-black uppercase tracking-[0.2em] text-amber-400">Fábrica de Espetos</span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
            Açougue, fábrica de espetinhos e delivery em Pentecoste - CE. Cortes bovinos e suínos, espetinhos
            artesanais, pão de alho e kits para churrasco.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-white/70">Bovinos</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-white/70">Suínos</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-white/70">Espetinhos</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-white/70">Delivery</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-black uppercase tracking-[0.25em] text-amber-500">Navegar</p>
          <ul className="mt-4 space-y-2 text-sm text-white/65">
            <li><a className="hover:text-amber-400" href="#cardapio">Cardápio completo</a></li>
            <li><a className="hover:text-amber-400" href="#cortes">Cortes bovinos e suínos</a></li>
            <li><a className="hover:text-amber-400" href="#como-funciona">Como funciona</a></li>
            <li><a className="hover:text-amber-400" href="#cliente">Preço de cliente</a></li>
            <li><a className="hover:text-amber-400" href="#equipe">Área da equipe</a></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-black uppercase tracking-[0.25em] text-amber-500">Contato</p>
          <ul className="mt-4 space-y-3 text-sm text-white/65">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              Pentecoste - CE · retirada no balcão e delivery na cidade e região
            </li>
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              Atendimento e entregas conforme disponibilidade do dia
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <a className="hover:text-amber-400" href={waLink()} target={WHATSAPP ? '_blank' : undefined} rel="noreferrer">
                Falar no WhatsApp
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Instagram className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <a className="hover:text-amber-400" href="#contato">Instagram @fabricaespetos</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Fábrica de Espetos · Pentecoste - CE. Todos os direitos reservados.</p>
          <p>
            Acesso restrito:{' '}
            <a className="text-white/70 hover:text-amber-400" href="/admin">Administrativo</a> ·{' '}
            <a className="text-white/70 hover:text-amber-400" href="/pdv">PDV</a>
          </p>
        </div>
      </div>
    </footer>
  )
}

export function WhatsAppFloat() {
  return (
    <a
      href={waLink()}
      target={WHATSAPP ? '_blank' : undefined}
      rel="noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-24 right-4 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/30 transition hover:scale-105"
    >
      <Phone className="h-6 w-6" />
    </a>
  )
}
