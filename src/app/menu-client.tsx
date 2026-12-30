'use client'

import { useState } from 'react'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { CartSidebar } from '@/components/cart-sidebar'
import { Lock, UserPlus, Users, Home, MapPin, ShieldCheck, Search, Tag, Flame, ChevronDown } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  SiteHeader,
  Hero,
  TrustBar,
  CortesShowcase,
  ComoFunciona,
  Qualidade,
  ClienteVipBanner,
  SiteFooter,
  WhatsAppFloat,
} from '@/components/landing/sections'

export function MenuClient({
  categories,
  products,
  marketingConfigs = {},
  paoPremium = null,
  pedidoMinimo = 25,
  mesa = null,
}: {
  categories: any[]
  products: any[]
  marketingConfigs?: Record<string, string>
  paoPremium?: any
  pedidoMinimo?: number
  mesa?: string | null
}) {
  const [activePortalTab, setActivePortalTab] = useState<'equipe' | 'cliente'>('equipe')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<number | 'all'>('all')
  const [cartOpen, setCartOpen] = useState(false)
  const [cart, setCart] = useState<any[]>([])
  const [clienteLogado, setClienteLogado] = useState<boolean>(false)
  const [deliveryFee] = useState(0)
  const [bannerAtivo] = useState(marketingConfigs['pao-alho-premium-banner-ativo'] === 'true')
  const [paoFotoUrl] = useState(marketingConfigs['pao-alho-premium-foto-url'] || '')

  const filteredProducts = products.filter((p) => {
    const matchSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchCategory = activeCategory === 'all' || p.categoryId === activeCategory
    return matchSearch && matchCategory
  })

  // Usar preço de cliente cadastrado se logado, senão preço varejo
  const getPrice = (p: any) => (clienteLogado && p.precoClienteCadastrado ? p.precoClienteCadastrado : p.price)
  const getEconomia = (p: any) => (clienteLogado && p.precoClienteCadastrado ? p.price - p.precoClienteCadastrado : 0)

  const subtotal = cart.reduce((acc, item) => acc + item.total, 0)
  const total = subtotal + deliveryFee
  const totalItens = cart.reduce((acc, item) => acc + item.quantity, 0)

  const temEspetoOuCarne = cart.some((item) => item.type === 'ESPETO' || item.type === 'ACOGUE')
  const precoUpsell = parseFloat(marketingConfigs['pao-alho-premium-preco-upsell'] || '11.90')

  // Sugestão "Complete sua brasa" (pão de alho + queijo coalho defumado)
  const codigosSugestao = ['PA-001', 'QJ-002']
  const temPaoNoCarrinho = cart.some((item) => /p[ãa]o de alho/i.test(item.name) || item.code === 'PA-001' || item.code === 'PA-002')
  const temQueijoNoCarrinho = cart.some((item) => /queijo coalho defumado/i.test(item.name) || item.code === 'QJ-002')
  const quickAddItems = temEspetoOuCarne
    ? codigosSugestao
        .filter((code) => (code === 'PA-001' ? !temPaoNoCarrinho : !temQueijoNoCarrinho))
        .map((code) => products.find((p: any) => p.code === code))
        .filter(Boolean)
        .slice(0, 2)
        .map((p: any) => ({
          code: p.code,
          name: p.name,
          price: clienteLogado && p.precoClienteCadastrado ? p.precoClienteCadastrado : p.price,
          image: p.image,
        }))
    : []

  const handleQuickAdd = (code: string) => {
    const p = products.find((x: any) => x.code === code)
    if (!p) return
    addToCart({
      id: p.id,
      name: p.name,
      type: p.type,
      unit: p.unit,
      price: p.price,
      precoClienteCadastrado: p.precoClienteCadastrado,
      code: p.code,
    })
  }

  const addPaoPremiumUpsell = () => {
    if (!paoPremium) return
    const precoAplicado = clienteLogado && paoPremium.precoClienteCadastrado
      ? paoPremium.precoClienteCadastrado
      : precoUpsell
    setCart((prev) => [
      ...prev,
      {
        id: paoPremium.id,
        name: paoPremium.name,
        type: paoPremium.type,
        unit: paoPremium.unit,
        price: paoPremium.price,
        precoAplicado,
        economia: paoPremium.price - precoAplicado,
        code: paoPremium.code,
        quantity: 1,
        total: precoAplicado,
      },
    ])
    setCartOpen(true)
  }

  const addToCart = (product: {
    id: string
    name: string
    type: 'ACOGUE' | 'ESPETO'
    unit: 'KG' | 'UN' | 'PCT'
    price: number
    precoClienteCadastrado?: number | null
    code?: string
  }) => {
    const precoAplicado = clienteLogado && product.precoClienteCadastrado
      ? product.precoClienteCadastrado
      : product.price
    const economia = clienteLogado && product.precoClienteCadastrado
      ? product.price - product.precoClienteCadastrado
      : 0
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id)
      if (existing) {
        return prev.map((i) =>
          i.id === product.id
            ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.precoAplicado, precoAplicado, economia, code: product.code || i.code }
            : i
        )
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          type: product.type,
          unit: product.unit,
          price: product.price,
          precoAplicado,
          economia,
          code: product.code,
          quantity: 1,
          total: precoAplicado,
        },
      ]
    })
    setCartOpen(true)
  }

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id))
      return
    }
    setCart((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, quantity, total: quantity * i.precoAplicado }
          : i
      )
    )
  }

  const handleCheckout = () => {
    if (cart.length === 0) return
    localStorage.setItem('fabrica_espetos_cart', JSON.stringify(cart))
    window.location.href = '/checkout'
  }

  const handleLoginCliente = () => {
    setClienteLogado(true)
  }

  const handleLogoutCliente = () => {
    setClienteLogado(false)
  }

  const abrirCarrinho = () => setCartOpen(true)

  return (
    <div className="min-h-screen bg-[#faf7f2]">
      <SiteHeader cartCount={totalItens} onOpenCart={abrirCarrinho} />

      {mesa && (
        <div className="flex flex-wrap items-center justify-center gap-3 bg-amber-100 px-4 py-2 text-sm font-bold text-amber-900">
          <span className="inline-flex items-center gap-1.5"><Home className="h-4 w-4" /> Você está na mesa {mesa}</span>
          <a href="/" className="rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-900 shadow-sm">Sair da mesa</a>
        </div>
      )}

      <Hero />
      <TrustBar />
      <CortesShowcase />

      {/* CARDÁPIO */}
      <section id="cardapio" className="scroll-mt-20 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-amber-700">Cardápio digital</p>
              <h2 className="mt-2 text-3xl font-black text-stone-900 sm:text-4xl">Escolha seus espetinhos e defumados</h2>
              <p className="mt-2 text-stone-600">
                {products.length} produtos disponíveis · pedido mínimo {formatCurrency(pedidoMinimo)} · entrega ou retirada em Pentecoste
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-600">
              <Flame className="h-4 w-4 text-orange-600" /> Carne fresca, cortada no dia
            </div>
          </div>

          {/* Banner Premium - Pão de Alho */}
          {bannerAtivo && paoPremium && (
            <div className="mt-8 overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-[#1a1206] via-[#241708] to-[#120c04] text-white shadow-xl">
              <div className="flex flex-col gap-6 p-6 lg:flex-row lg:items-center">
                <div className="flex items-center justify-center lg:w-1/3">
                  <img
                    src={paoFotoUrl || '/landing/pao-alho.jpg'}
                    alt="Pão de Alho Premium"
                    className="h-48 w-full rounded-xl object-cover shadow-xl"
                  />
                </div>
                <div className="lg:w-2/3">
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-600 px-3 py-1 text-[11px] font-bold tracking-wide text-amber-50">
                    🔥 LANÇAMENTO PREMIUM • EMBALADO A VÁCUO
                  </span>
                  <h3 className="mt-3 text-2xl font-black text-amber-100">
                    Pão de Alho Artesanal da Fábrica — Pacote com 3 Unidades
                  </h3>
                  <p className="mt-2 text-sm text-stone-300">
                    Crocante por fora, absurdamente cremoso por dentro. Pronto em 7 min na brasa ou AirFryer!
                  </p>
                  <div className="mt-4 flex flex-wrap items-baseline gap-3">
                    <span className="text-3xl font-black text-white">
                      {clienteLogado && paoPremium.precoClienteCadastrado
                        ? formatCurrency(paoPremium.precoClienteCadastrado)
                        : formatCurrency(paoPremium.price)}
                    </span>
                    <span className="text-sm text-stone-400 line-through">{formatCurrency(paoPremium.price)}</span>
                    {clienteLogado && paoPremium.precoClienteCadastrado && (
                      <span className="rounded bg-green-500/20 px-2 py-1 text-xs text-green-400">
                        Economia {formatCurrency(paoPremium.price - paoPremium.precoClienteCadastrado)}
                      </span>
                    )}
                  </div>
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <Button
                      onClick={addPaoPremiumUpsell}
                      className="rounded-xl bg-amber-600 px-6 py-3 font-bold text-white shadow-lg shadow-amber-900/20 hover:bg-amber-500"
                    >
                      Adicionar ao Pedido
                    </Button>
                    {!clienteLogado && (
                      <a
                        href="#cliente"
                        className="inline-flex items-center justify-center rounded-xl border border-amber-500 px-6 py-3 font-bold text-amber-400 transition hover:bg-amber-500 hover:text-white"
                      >
                        Cadastre-se e pague {formatCurrency(precoUpsell)}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Busca e filtros */}
          <div className="mt-8 space-y-4">
            <div className="relative max-w-xl">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Buscar por espetinho, defumado, queijo, pão de alho..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <label htmlFor="filtro-categoria" className="text-xs font-black uppercase tracking-[0.18em] text-stone-500">
                Categoria
              </label>
              <div className="relative w-full sm:w-80">
                <select
                  id="filtro-categoria"
                  value={String(activeCategory)}
                  onChange={(e) => setActiveCategory(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                  className="w-full appearance-none rounded-xl border border-stone-200 bg-white py-3 pl-4 pr-10 text-sm font-semibold text-stone-700 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                >
                  <option value="all">Todos os produtos</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              </div>
            </div>
          </div>

          {/* Grid */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((p) => (
              <ProductCardItem
                key={p.id}
                product={p}
                onAdd={addToCart}
                clienteLogado={clienteLogado}
                getPrice={getPrice}
                getEconomia={getEconomia}
              />
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center">
              <p className="text-lg font-bold text-stone-700">Nenhum produto encontrado</p>
              <p className="mt-1 text-sm text-stone-500">Tente outra busca ou selecione outra categoria.</p>
            </div>
          )}
        </div>
      </section>

      <ComoFunciona />
      <ClienteVipBanner />

      {/* LOGIN / CADASTRO DE CLIENTE */}
      <section id="cliente" className="scroll-mt-20 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-amber-700">Clube do cliente</p>
              <h2 className="mt-2 text-3xl font-black text-stone-900">Preço exclusivo de cliente cadastrado</h2>
              <p className="mt-3 text-stone-600">
                Cadastre-se gratuitamente e pague menos em carnes, espetinhos, kits e pão de alho. O desconto aparece
                automaticamente em toda a vitrine.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-stone-700">
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-green-600" /> Tabela de preço exclusiva</li>
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-green-600" /> Ofertas de atacado e revenda</li>
                <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-green-600" /> Atendimento prioritário no delivery</li>
              </ul>
            </div>

            <Card className="border-stone-200 shadow-lg">
              <CardContent className="p-6 sm:p-8">
                {clienteLogado ? (
                  <div className="rounded-xl border border-green-200 bg-green-50 p-5">
                    <h3 className="font-bold text-green-900">✅ Você está logado como cliente cadastrado</h3>
                    <p className="mt-2 text-sm text-green-800">
                      Toda a vitrine agora exibe o <strong>Preço Exclusivo Cliente Cadastrado</strong> com o quanto você
                      economiza em cada produto.
                    </p>
                    <Button variant="outline" onClick={handleLogoutCliente} className="mt-4 w-full">
                      Sair da conta de cliente
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleLoginCliente} className="space-y-4">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700">
                        <UserPlus className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-bold text-stone-900">Cadastrar / Entrar</h3>
                        <p className="text-sm text-stone-500">Leva menos de 1 minuto e o desconto é imediato.</p>
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wide text-stone-500">Nome completo</label>
                        <Input placeholder="Ex: João Silva" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wide text-stone-500">CPF ou CNPJ</label>
                        <Input placeholder="000.000.000-00" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wide text-stone-500">E-mail</label>
                        <Input type="email" placeholder="joao@email.com" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wide text-stone-500">WhatsApp</label>
                        <Input placeholder="(85) 9xxxx-xxxx" />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-wide text-stone-500">Endereço / Bairro em Pentecoste</label>
                        <Input placeholder="Ex: Centro, Rua X, 123" />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-wide text-stone-500">Senha</label>
                        <Input type="password" placeholder="••••••••" />
                      </div>
                    </div>
                    <Button type="submit" className="w-full rounded-xl bg-brand-red py-3 font-bold text-white shadow-lg shadow-brand-red/25 hover:bg-brand-redDark">
                      Cadastrar e ver meu preço exclusivo
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Qualidade />

      {/* ÁREA DA EQUIPE */}
      <section id="equipe" className="scroll-mt-20 bg-[#0b0b0c] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-amber-500">Operação</p>
              <h2 className="mt-2 text-2xl font-black sm:text-3xl">Acesso da equipe</h2>
              <p className="mt-2 text-sm text-white/60">Açougue, produção, salão, PDV e administração.</p>
            </div>
            <a href="/portal" className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 px-5 py-2.5 text-sm font-bold text-amber-300 transition hover:bg-amber-500/10">
              Abrir portal de operação
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <a href="/setor/acougue" className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-5 py-4 font-bold text-white transition hover:border-amber-500/50 hover:bg-white/10">
              <Tag className="h-5 w-5 text-amber-400" /> Açougue
            </a>
            <a href="/setor/producao" className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-5 py-4 font-bold text-white transition hover:border-amber-500/50 hover:bg-white/10">
              <ShieldCheck className="h-5 w-5 text-amber-400" /> Produção
            </a>
            <a href="/pdv" className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-5 py-4 font-bold text-white transition hover:border-amber-500/50 hover:bg-white/10">
              <Lock className="h-5 w-5 text-amber-400" /> Caixa / PDV
            </a>
            <a href="/admin" className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-5 py-4 font-bold text-white transition hover:border-amber-500/50 hover:bg-white/10">
              <Users className="h-5 w-5 text-amber-400" /> Administrativo
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-white/50">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> Pentecoste - CE</span>
            <span>·</span>
            <span>Salão, mesas com QR Code e delivery integrados</span>
          </div>
        </div>
      </section>

      <SiteFooter />
      <WhatsAppFloat />

      <CartSidebar
        items={cart}
        subtotal={subtotal}
        deliveryFee={deliveryFee}
        total={total}
        onCheckout={handleCheckout}
        onRemove={removeFromCart}
        onUpdateQuantity={updateQuantity}
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        clienteLogado={clienteLogado}
        temEspetoOuCarne={temEspetoOuCarne}
        temPaoNoCarrinho={temPaoNoCarrinho}
        onQuickAdd={handleQuickAdd}
        quickAddItems={quickAddItems}
      />
    </div>
  )
}

function ProductCardItem({
  product,
  onAdd,
  clienteLogado,
  getPrice,
  getEconomia,
}: {
  product: any
  onAdd: any
  clienteLogado: boolean
  getPrice: (p: any) => number
  getEconomia: (p: any) => number
}) {
  const preco = getPrice(product)
  const economia = getEconomia(product)
  const outOfStock = product.stock <= (product.minStock || 0)

  return (
    <Card className="group flex flex-col overflow-hidden rounded-2xl border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative h-40 overflow-hidden bg-stone-100">
        <img
          src={product.image || '/landing/bovinos.jpg'}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-stone-700 backdrop-blur">
          {product.category?.name || (product.type === 'ESPETO' ? 'Espetinho' : 'Açougue')}
        </span>
        {outOfStock && (
          <span className="absolute right-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-black text-white">
            Esgotado
          </span>
        )}
      </div>
      <CardContent className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base font-bold leading-snug text-stone-900">{product.name}</CardTitle>
        </div>
        {product.description && (
          <p className="mt-1 line-clamp-2 text-xs text-stone-500">{product.description}</p>
        )}

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-brand-red">{formatCurrency(preco)}</span>
            {clienteLogado && economia > 0 && (
              <>
                <span className="text-xs text-stone-400 line-through">{formatCurrency(product.price)}</span>
                <Badge variant="outline" className="border-green-200 bg-green-50 text-[10px] text-green-700">
                  -{formatCurrency(economia)}
                </Badge>
              </>
            )}
            <span className="text-xs text-stone-400">
              {product.unit === 'KG' ? '/kg' : product.unit === 'PCT' ? '/pct' : '/un'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-stone-400">
            {product.unit === 'KG' ? 'Preço por kg' : product.unit === 'PCT' ? 'Pacote' : 'Unidade'} · pronto para a brasa
          </p>
          <Button
            onClick={() =>
              onAdd({
                id: product.id,
                name: product.name,
                type: product.type,
                unit: product.unit,
                price: product.price,
                precoClienteCadastrado: product.precoClienteCadastrado,
                code: product.code,
              })
            }
            className="mt-3 w-full rounded-xl bg-brand-red font-bold text-white shadow-md shadow-brand-red/20 hover:bg-brand-redDark"
            disabled={outOfStock || !product.active}
          >
            Adicionar ao carrinho
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
