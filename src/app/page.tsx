'use client'

import { useState } from 'react'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { CartSidebar } from '@/components/cart-sidebar'
import { Lock, UserPlus, Users, Home, MapPin, Phone, Tag, ShieldCheck, ArrowRight } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

export default async function MenuPage() {
  const [categories, products, marketingConfigs, paoPremium] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.product.findMany({
      where: { active: true },
      include: { category: true },
      orderBy: { name: 'asc' },
    }),
    prisma.marketingConfig.findMany(),
    prisma.product.findFirst({
      where: { code: 'PA-001', active: true },
    }),
  ])

  const marketingMap: Record<string, string> = {}
  marketingConfigs.forEach((c) => {
    marketingMap[c.chave] = c.valor
  })

  const pedidoMinimo = parseFloat(marketingMap['pedido-minimo-valor'] || '25.00')

  return (
    <MenuClient
      categories={categories}
      products={products}
      marketingConfigs={marketingMap}
      paoPremium={paoPremium}
      pedidoMinimo={pedidoMinimo}
    />
  )
}

function MenuClient({
  categories,
  products,
  marketingConfigs = {},
  paoPremium = null,
}: {
  categories: any[]
  products: any[]
  marketingConfigs?: Record<string, string>
  paoPremium?: any
}) {
  const [activeTab, setActiveTab] = useState<'menu' | 'portal'>('menu')
  const [activePortalTab, setActivePortalTab] = useState<'equipe' | 'cliente'>('equipe')
  const [searchQuery, setSearchQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [cart, setCart] = useState<any[]>([])
  const [clienteLogado, setClienteLogado] = useState<boolean>(false)
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [bannerAtivo, setBannerAtivo] = useState(marketingConfigs['pao-alho-premium-banner-ativo'] === 'true')
  const [paoFotoUrl, setPaoFotoUrl] = useState(marketingConfigs['pao-alho-premium-foto-url'] || '')

  const filteredProducts = products.filter((p) => {
    const matchSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchSearch
  })

  // Usar preço de cliente cadastrado se logado, senão preço varejo
  const getPrice = (p: any) => clienteLogado && p.precoClienteCadastrado ? p.precoClienteCadastrado : p.price
  const getEconomia = (p: any) => clienteLogado && p.precoClienteCadastrado ? p.price - p.precoClienteCadastrado : 0

  const subtotal = cart.reduce((acc, item) => acc + item.total, 0)
  const total = subtotal + deliveryFee

  // Verifica se já tem pão de alho no carrinho
  const temPaoNoCarrinho = cart.some((item) => item.code === 'PA-001' || item.code === 'PA-002')
  // Verifica se tem espeto ou carne no carrinho para disparar upsell
  const temEspetoOuCarne = cart.some((item) => item.type === 'ESPETO' || item.type === 'ACOGUE')
  const precoUpsell = parseFloat(marketingConfigs['pao-alho-premium-preco-upsell'] || '11.90')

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
            ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.precoAplicado, precoAplicado, economia }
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
    setActivePortalTab('cliente')
  }

  const handleLogoutCliente = () => {
    setClienteLogado(false)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Portal de Acesso no topo */}
      <section className="bg-primary/90 text-primary-foreground py-6 border-b border-border/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Home className="h-5 w-5" />
              <h1 className="text-xl font-bold">Fábrica de Espetos</h1>
            </div>
            <div className="flex items-center gap-2 text-xs text-primary-foreground/80">
              <MapPin className="h-3 w-3" />
              <span>Pentecoste - CE</span>
            </div>
          </div>

          <Tabs value={activePortalTab} onValueChange={setActivePortalTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-primary/30 rounded-lg p-1">
              <TabsTrigger
                value="equipe"
                onClick={() => setActivePortalTab('equipe')}
                className={cn(
                  'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                  activePortalTab === 'equipe'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-primary-foreground/70 hover:bg-primary/10'
                )}
              >
                <Users className="h-4 w-4 mr-2" />
                Acesso Equipe / Setores
              </TabsTrigger>
              <TabsTrigger
                value="cliente"
                onClick={() => setActivePortalTab('cliente')}
                className={cn(
                  'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                  activePortalTab === 'cliente'
                    ? 'bg-white text-primary shadow-sm'
                    : 'text-primary-foreground/70 hover:bg-primary/10'
                )}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Cadastro / Login Clientes
              </TabsTrigger>
            </TabsList>

            <TabsContent value="equipe" className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <Button
                onClick={() => window.location.href = '/setor/acougue'}
                className="w-full bg-white text-primary py-3 flex items-center justify-center gap-2 hover:bg-primary/50 transition-colors"
              >
                <Tag className="h-4 w-4" />
                <span>Açougue</span>
              </Button>
              <Button
                onClick={() => window.location.href = '/setor/producao'}
                className="w-full bg-white text-primary py-3 flex items-center justify-center gap-2 hover:bg-primary/50 transition-colors"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Produção</span>
              </Button>
              <Button
                onClick={() => window.location.href = '/pdv'}
                className="w-full bg-white text-primary py-3 flex items-center justify-center gap-2 hover:bg-primary/50 transition-colors"
              >
                <Lock className="h-4 w-4" />
                <span>Caixa / PDV</span>
              </Button>
              <Button
                onClick={() => window.location.href = '/admin'}
                className="w-full bg-white text-primary py-3 flex items-center justify-center gap-2 hover:bg-primary/50 transition-colors"
              >
                <Users className="h-4 w-4" />
                <span>Administrativo</span>
              </Button>
            </TabsContent>

            <TabsContent value="cliente" className="mt-4">
              <Card className="max-w-2xl">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3 mb-4">
                    <ShieldCheck className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-primary">Cliente Cadastrado = Preço Exclusivo</h3>
                      <p className="text-sm text-primary-foreground/80">
                        Clientes cadastrados pagam preço diferenciado (tabela exclusiva de atacado/clube) e têm acesso a benefícios e descontos exclusivos em carnes, kits e espetos!
                      </p>
                    </div>
                  </div>

                  {clienteLogado ? (
                    <div className="bg-green-50 border border-green-100 rounded-lg p-4 mb-6">
                      <h4 className="font-semibold text-green-900 mb-2">✅ Você está logado como cliente cadastrado</h4>
                      <p className="text-sm text-green-800">
                        Toda a vitrine agora exibe o <strong>Preço Exclusivo Cliente Cadastrado</strong> com o quanto você economiza em cada produto.
                      </p>
                      <Button variant="outline" onClick={handleLogoutCliente} className="w-full">
                        Sair da conta de cliente
                      </Button>
                    </div>
                  ) : (
                    <form onClick={handleLoginCliente} className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Nome Completo / Razão Social</label>
                        <Input placeholder="Ex: João Silva" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">CPF ou CNPJ</label>
                        <Input placeholder="Ex: 000.000.000-00" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">E-mail</label>
                        <Input type="email" placeholder="joao@email.com" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">WhatsApp / Telefone</label>
                        <Input placeholder="(85) 9xxxx-xxxx" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Endereço / Bairro em Pentecoste - CE</label>
                        <Input placeholder="Ex: Centro, Rua X, 123" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Senha</label>
                        <Input type="password" placeholder="••••••••" />
                      </div>
                      <Button type="submit" className="w-full bg-white text-primary py-2 font-bold">
                        Cadastrar e Entrar <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Banner Premium - Pão de Alho */}
      {bannerAtivo && paoPremium && (
        <section className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-b border-border/30 py-8">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-6 rounded-2xl border border-gold-500/30 bg-gray-800/50 p-6 relative overflow-hidden">
              {/* Selo lançamento */}
              <div className="absolute top-4 left-4">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-600 text-amber-50 text-xs font-bold tracking-wide border border-amber-400/30">
                  🔥 LANÇAMENTO PREMIUM • EMBALADO A VÁCUO
                </span>
              </div>

              {/* Foto */}
              <div className="lg:w-1/3 flex items-center justify-center">
                <img
                  src={paoFotoUrl || 'https://images.unsplash.com/photo-1559338352-14d3c790909b?w=600&q=80'}
                  alt="Pão de Alho Premium"
                  className="w-full h-48 object-cover rounded-lg shadow-xl"
                />
              </div>

              {/* Texto */}
              <div className="lg:w-2/3">
                <h2 className="text-2xl font-bold text-amber-100 mb-2">
                  Pão de Alho Artesanal da Fábrica — Pacote com 3 Unidades
                </h2>
                <p className="text-gray-300 mb-4">
                  Crocante por fora, absurdamente cremoso por dentro. Pronto em 7 min na brasa ou AirFryer!
                </p>
                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-3xl font-bold text-white">
                    {clienteLogado && paoPremium.precoClienteCadastrado
                      ? formatCurrency(paoPremium.precoClienteCadastrado)
                      : formatCurrency(paoPremium.price)}
                  </span>
                  <span className="text-sm text-gray-400 line-through">
                    {formatCurrency(paoPremium.price)}
                  </span>
                  {clienteLogado && paoPremium.precoClienteCadastrado && (
                    <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">
                      Economia {formatCurrency(paoPremium.price - paoPremium.precoClienteCadastrado)}
                    </span>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={addPaoPremiumUpsell}
                    className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 px-6 rounded-lg shadow-lg shadow-amber-900/20"
                  >
                    Adicionar ao Pedido
                  </Button>
                  {clienteLogado ? null : (
                    <Button
                      variant="outline"
                      className="w-full sm:w-auto border-amber-500 text-amber-400 hover:bg-amber-500 hover:text-white py-3 px-6 rounded-lg font-bold"
                    >
                      Cadastre-se e Pague {formatCurrency(precoUpsell)}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Cardápio */}
      <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)]">
        <aside className="lg:w-72 lg:flex-shrink-0 border-r border-border p-4 overflow-y-auto hidden lg:block">
          <div className="space-y-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar produtos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="absolute left-3 top-2 h-4 w-4 text-muted-foreground">🔍</div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Categorias</p>
              <Button
                variant={!clienteLogado ? 'default' : 'outline'}
                onClick={() => {}}
                className="w-full justify-start text-left px-3"
              >
                Todos os Produtos
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.id}
                  variant="outline"
                  className="w-full justify-start text-left px-3"
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="lg:hidden mb-4">
            <input
              type="text"
              placeholder="Buscar produtos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((p) => (
              <div key={p.id} className="animate-in fade-in zoom-in duration-300">
                <ProductCardItem
                  product={p}
                  onAdd={addToCart}
                  clienteLogado={clienteLogado}
                  getPrice={getPrice}
                  getEconomia={getEconomia}
                />
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* Carrinho flutuante */}
      <div className="fixed bottom-0 left-0 right-0 z-50">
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
        />
      </div>
    </div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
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
    <Card className="overflow-hidden">
      <div className="h-32 bg-muted flex items-center justify-center">
        <span className="text-xs font-bold text-muted-foreground">{product.name.charAt(0)}</span>
      </div>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-1">
          <CardTitle className="text-base">{product.name}</CardTitle>
          {outOfStock && <Badge variant="destructive" className="text-xs">Esgotado</Badge>}
        </div>
        {product.description && (
          <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{product.description}</p>
        )}
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-xl font-bold text-primary">{formatCurrency(preco)}</span>
          {clienteLogado && economia > 0 && (
            <>
              <span className="text-xs text-green-600 line-through">{formatCurrency(product.price)}</span>
              <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                Economia: {formatCurrency(economia)}
              </Badge>
            </>
          )}
          <span className="text-xs text-muted-foreground">
            {product.unit === 'KG' ? '/kg' : product.unit === 'PCT' ? '/pct' : '/un'}
          </span>
        </div>
        <div className="text-xs text-muted-foreground mb-3">
          {product.percentualPerda && product.percentualPerda > 0
            ? `Perda/limpeza: ${product.percentualPerda}%`
            : `Estoque: ${product.stock} ${product.unit === 'KG' ? 'kg' : product.unit}`}
          }
        </div>
        <Button
          onClick={() =>
            onAdd({
              id: product.id,
              name: product.name,
              type: product.type,
              unit: product.unit,
              price: product.price,
              precoClienteCadastrado: product.precoClienteCadastrado,
            })
          }
          className="w-full"
          disabled={outOfStock || !product.active}
        >
          Adicionar
        </Button>
      </CardContent>
    </Card>
  )
}