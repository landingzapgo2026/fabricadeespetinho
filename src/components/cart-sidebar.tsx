'use client'

import { ShoppingCart, X } from 'lucide-react'
import { cn } from '@/components/ui'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatWeight } from '@/lib/utils'

interface CartItem {
  id: string
  name: string
  type: 'ACOGUE' | 'ESPETO'
  unit: 'KG' | 'UN' | 'PCT'
  price: number
  precoAplicado: number
  economia: number
  code?: string
  quantity: number
  total: number
  image?: string
  categoryName?: string
}

interface CartSidebarProps {
  items: CartItem[]
  subtotal: number
  deliveryFee: number
  total: number
  onCheckout: () => void
  onRemove: (id: string) => void
  onUpdateQuantity: (id: string, quantity: number) => void
  open: boolean
  onClose: () => void
  clienteLogado?: boolean
  temEspetoOuCarne?: boolean
  temPaoNoCarrinho?: boolean
  addPaoPremiumUpsell?: () => void
  precoUpsell?: number
  pedidoMinimo?: number // valor mínimo de pedido online (padrão R$ 25,00)
  onQuickAdd?: (code: string) => void
  quickAddItems?: Array<{ code: string; name: string; price: number; image?: string }>
}

export function CartSidebar({
  items,
  subtotal,
  deliveryFee,
  total,
  onCheckout,
  onRemove,
  onUpdateQuantity,
  open,
  onClose,
  clienteLogado = false,
  temEspetoOuCarne = false,
  temPaoNoCarrinho = false,
  addPaoPremiumUpsell,
  precoUpsell = 11.90,
  pedidoMinimo = 25.00,
  onQuickAdd,
  quickAddItems = [],
}: CartSidebarProps) {
  const isEmpty = items.length === 0
  const totalEconomia = items.reduce((acc, i) => acc + i.economia * i.quantity, 0)
  const pedidoMinimoAtingido = subtotal >= pedidoMinimo
  const faltamParaMinimo = Math.max(0, pedidoMinimo - subtotal)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Carrinho de compras"
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto p-4 bg-background border border-border rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <ShoppingCart className="h-5 w-5" /> Seu Carrinho
            {!isEmpty && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">
                {items.reduce((acc, i) => acc + i.quantity, 0)}
              </span>
            )}
          </h2>
          <Button variant="outline" size="sm" onClick={onClose} aria-label="Fechar carrinho">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto mb-6 space-y-3">
          {isEmpty ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center py-8 text-center">
              <span className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                <ShoppingCart className="h-8 w-8 text-muted-foreground" />
              </span>
              <p className="text-base font-bold text-foreground">Seu carrinho está vazio</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Favor adicionar item ao carrinho para continuar.
              </p>
              <Button onClick={onClose} className="mt-5">
                Ver itens no cardápio
              </Button>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 border-b pb-3">
                  <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center">
                    <span className="text-xs font-bold text-muted-foreground">{item.name.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between">
                      <h4 className="font-semibold truncate">{item.name}</h4>
                      <span className="text-sm font-medium">{formatCurrency(item.total)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                      <span>{item.unit === 'KG' ? formatWeight(item.quantity) : item.quantity + ' ' + item.unit}</span>
                      <span>× {formatCurrency(item.precoAplicado)}</span>
                    </div>
                    {item.economia > 0 && (
                      <div className="text-xs text-green-600 mt-1">
                        💰 Economia: {formatCurrency(item.economia * item.quantity)}
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Button variant="outline" size="sm" onClick={() => onUpdateQuantity(item.id, item.quantity - 0.001)} className="h-8 w-8 p-0" disabled={item.quantity <= 0.001}>
                        −
                      </Button>
                      <span className="text-xs font-medium w-8 text-center">{item.quantity.toFixed(3)}</span>
                      <Button variant="outline" size="sm" onClick={() => onUpdateQuantity(item.id, item.quantity + 0.001)} className="h-8 w-8 p-0">
                        +
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => onRemove(item.id)} className="h-8 w-8 p-0">
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {/* Sugestão rápida: Complete sua brasa */}
              {quickAddItems.length > 0 && onQuickAdd && (
                <div className="mb-3 rounded-lg border border-orange-200 bg-orange-50 p-3">
                  <p className="mb-2 text-sm font-bold text-orange-900">🔥 Complete sua brasa</p>
                  <p className="mb-3 text-xs text-orange-800">Sugestões que combinam com o seu pedido:</p>
                  <div className="space-y-2">
                    {quickAddItems.map((q) => (
                      <button
                        key={q.code}
                        type="button"
                        onClick={() => onQuickAdd(q.code)}
                        className="flex w-full items-center justify-between rounded-lg border border-orange-200 bg-white px-3 py-2 text-left transition hover:border-orange-400 hover:bg-orange-50"
                      >
                        <span className="min-w-0 pr-2">
                          <span className="block truncate text-sm font-semibold text-stone-800">{q.name}</span>
                          <span className="text-xs text-stone-500">{formatCurrency(q.price)}</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-orange-600 px-2.5 py-1 text-[11px] font-bold text-white">+ Adicionar</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!pedidoMinimoAtingido && (
                <div className="space-y-2 mb-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <div className="flex justify-between text-sm text-amber-800 mb-1">
                    <span className="font-medium">Pedido mínimo:</span>
                    <span className="font-bold">{formatCurrency(pedidoMinimo)}</span>
                  </div>
                  <div className="w-full bg-amber-200/50 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-amber-600 transition-all duration-500"
                      style={{ width: `${Math.min(100, (subtotal / pedidoMinimo) * 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-amber-700 mt-1">
                    <span>Faltam {formatCurrency(faltamParaMinimo)}</span>
                    <span>para fechar o pedido</span>
                  </div>
                </div>
              )}
              <div className="border-t p-4 space-y-2 mt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatCurrency(subtotal)}</span>
                </div>
                {deliveryFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Taxa de entrega</span>
                    <span className="font-medium">{formatCurrency(deliveryFee)}</span>
                  </div>
                )}
                {clienteLogado && totalEconomia > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span className="text-green-600">Sua economia (cliente cadastrado)</span>
                    <span className="font-medium text-green-600">-{formatCurrency(totalEconomia)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <Button
                  className="w-full"
                  onClick={onCheckout}
                  disabled={!pedidoMinimoAtingido}
                >
                  {pedidoMinimoAtingido ? 'Finalizar Pedido' : `Pedido mínimo: R$ ${pedidoMinimo.toFixed(2)}`}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}