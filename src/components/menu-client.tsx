'use client'

import { Search, ShoppingCart, MapPin, Phone } from 'lucide-react'
import { useState, useCallback } from 'react'
import Link from 'next/link'
import { formatCurrency, formatWeight } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { CartSidebar } from '@/components/cart-sidebar'

interface MenuClientProps {
  categories: any[]
  products: any[]
  pedidoMinimo?: number
}

export function MenuClient({ categories, products, pedidoMinimo = 25.00 }: MenuClientProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [cart, setCart] = useState<any[]>([])
  const [deliveryFee, setDeliveryFee] = useState(0)

  const filteredProducts = products.filter((p) => {
    const matchCategory =
      !activeCategory || p.categoryId === getCategoryIdBySlug(activeCategory)
    const matchSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchCategory && matchSearch
  })

  const subtotal = cart.reduce((acc, item) => acc + item.total, 0)
  const total = subtotal + deliveryFee

  const getCategoryIdBySlug = (slug: string): number | null => {
    const cat = categories.find((c) => c.slug === slug)
    return cat ? cat.id : null
  }

  const addToCart = useCallback(
    (product: {
      id: string
      name: string
      type: 'ACOGUE' | 'ESPETO'
      unit: 'KG' | 'UN' | 'PCT'
      price: number
    }) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.id === product.id)
        if (existing) {
          return prev.map((i) =>
            i.id === product.id
              ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.price }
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
            quantity: 1,
            total: product.price,
          },
        ]
      })
      setCartOpen(true)
    },
    []
  )

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id))
      return
    }
    setCart((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, quantity, total: quantity * i.price }
          : i
      )
    )
  }, [])

  const isAçougue = (type: string) => type === 'ACOGUE'

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
              FE
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Fábrica de Espetos</h1>
              <p className="text-xs text-muted-foreground">Pentecoste - CE • Delivery e Retirada</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="hidden md:flex items-center gap-2 px-3">
              <MapPin className="h-4 w-4" />
              <span>Pentecoste - CE</span>
            </Button>
            <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-2 px-3">
              <Phone className="h-4 w-4" />
              <span>WhatsApp</span>
            </Button>
            <Button
              onClick={() => setCartOpen(true)}
              className="relative"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Carrinho ({cart.length})</span>
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-[10px] text-destructive-foreground flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row h-[calc(100vh-72px)]">
        {/* Sidebar categorias + busca (desktop) */}
        <aside className="lg:w-72 lg:flex-shrink-0 border-r border-border p-4 overflow-y-auto hidden lg:block">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar produtos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Categorias</p>
              <Button
                variant={!activeCategory ? 'default' : 'outline'}
                onClick={() => setActiveCategory(null)}
                className="w-full justify-start text-left px-3"
              >
                Todos os Produtos
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.id}
                  variant={activeCategory === cat.slug ? 'default' : 'outline'}
                  onClick={() => setActiveCategory(cat.slug)}
                  className="w-full justify-start text-left px-3"
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          </div>
        </aside>

        {/* Conteúdo principal */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {/* Busca mobile */}
          <div className="lg:hidden mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar produtos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Abas de categoria mobile */}
          <div className="lg:hidden mb-4 overflow-x-auto pb-2">
            <div className="flex gap-2">
              <Button
                variant={!activeCategory ? 'default' : 'outline'}
                onClick={() => setActiveCategory(null)}
                className="whitespace-nowrap"
              >
                Todos
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.id}
                  variant={activeCategory === cat.slug ? 'default' : 'outline'}
                  onClick={() => setActiveCategory(cat.slug)}
                  className="whitespace-nowrap"
                >
                  {cat.name}
                </Button>
              ))}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">Nenhum produto encontrado</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((p) => (
                <div key={p.id} className="animate-in fade-in zoom-in duration-300">
                  <ProductCardItem
                    product={p}
                    onAdd={addToCart}
                    isAçougue={isAçougue(p.type)}
                  />
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Carrinho flutuante */}
      <div className="fixed bottom-0 left-0 right-0 z-50">
        <CartSidebar
          items={cart}
          subtotal={subtotal}
          deliveryFee={deliveryFee}
          total={total}
          onCheckout={() => {
            localStorage.setItem('fabrica_espetos_cart', JSON.stringify(cart))
            window.location.href = '/checkout'
          }}
          onRemove={removeFromCart}
          onUpdateQuantity={updateQuantity}
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          pedidoMinimo={pedidoMinimo}
        />
      </div>
    </div>
  )
}

function ProductCardItem({
  product,
  onAdd,
  isAçougue,
}: {
  product: any
  onAdd: any
  isAçougue: boolean
}) {
  const estoqueDisponivel = Number(product.stock) > (Number(product.minStock) || 0)
  const textoEstoque = estoqueDisponivel
    ? 'Disponível para entrega/retirada imediata'
    : 'Produção fresca sob encomenda para o seu pedido'

  return (
    <Card className="overflow-hidden">
      {product.image ? (
        <div className="h-32 bg-muted">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="h-32 bg-muted flex items-center justify-center">
          <span className="text-xs font-bold text-muted-foreground">{product.name.charAt(0)}</span>
        </div>
      )}
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-1">
          <CardTitle className="text-base">{product.name}</CardTitle>
          {!estoqueDisponivel && (
            <Badge variant="secondary" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
              Sob Encomenda
            </Badge>
          )}
        </div>
        {product.description && (
          <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{product.description}</p>
        )}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-xl font-bold text-primary">
            {formatCurrency(product.price)}
          </span>
          <span className="text-xs text-muted-foreground">
            {product.unit === 'KG' ? '/kg' : product.unit === 'PCT' ? '/pct' : '/un'}
          </span>
        </div>
        <div className="flex items-center gap-1 mb-3">
          <span className={`text-xs font-medium ${estoqueDisponivel ? 'text-green-600' : 'text-amber-600'}`}>
            {estoqueDisponível ? '●' : '○'} {textoEstoque}
          </span>
        </div>
        <div className="text-xs text-muted-foreground mb-3">
          {isAçougue
            ? `Estoque: ${formatWeight(product.stock)}`
            : `${product.stock} ${product.unit === 'UN' ? 'un' : 'pct'}`}
        </div>
        <Button
          onClick={() =>
            onAdd({
              id: product.id,
              name: product.name,
              type: product.type,
              unit: product.unit,
              price: product.price,
            })
          }
          className="w-full"
          disabled={!product.active}
        >
          {isAçougue ? 'Adicionar (kg)' : 'Adicionar'}
        </Button>
      </CardContent>
    </Card>
  )
}