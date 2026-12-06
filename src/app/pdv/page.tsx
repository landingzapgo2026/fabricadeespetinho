'use client'

import React, { useState, useEffect } from 'react'
import { Search, CreditCard, Printer, Plus, Minus, Truck, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatCurrency, formatWeight } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface PDVItem {
  id: string
  name: string
  type: 'ACOGUE' | 'ESPETO'
  unit: 'KG' | 'UN' | 'PCT'
  price: number
  quantity: number
  total: number
}

export default function PDVPage() {
  const [produtos, setProdutos] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [carrinho, setCarrinho] = useState<PDVItem[]>([])
  const [cliente, setCliente] = useState('')
  const [pagamento, setPagamento] = useState<'DINHEIRO' | 'CARTAO' | 'PIX'>('DINHEIRO')
  const [trocoPara, setTrocoPara] = useState('')
  const [openPagamento, setOpenPagamento] = useState(false)

  useEffect(() => {
    carregarProdutos()
  }, [])

  async function carregarProdutos() {
    // Em um app real, isso viria de uma API server
    // Aqui simulamos com dados locais para o PDV funcionar imediatamente
    const p = [
      { id: '1', name: 'Picanha Bovina', type: 'ACOGUE' as const, unit: 'KG' as const, price: 74.90, stock: 25 },
      { id: '2', name: 'Alcatra', type: 'ACOGUE' as const, unit: 'KG' as const, price: 54.90, stock: 30 },
      { id: '3', name: 'Espeto de Carne', type: 'ESPETO' as const, unit: 'UN' as const, price: 6.50, stock: 200 },
      { id: '4', name: 'Espeto de Frango', type: 'ESPETO' as const, unit: 'UN' as const, price: 5.50, stock: 200 },
      { id: '5', name: 'Espeto de Linguiça Toscana', type: 'ESPETO' as const, unit: 'UN' as const, price: 7.00, stock: 150 },
      { id: '6', name: 'Espeto de Queijo Coalho', type: 'ESPETO' as const, unit: 'UN' as const, price: 7.50, stock: 100 },
    ]
    setProdutos(p)
  }

  const filtrados = produtos.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  const subtotal = carrinho.reduce((acc, i) => acc + i.total, 0)

  function adicionar(p: any) {
    setCarrinho((prev) => {
      const existe = prev.find((i) => i.id === p.id)
      if (existe) {
        return prev.map((i) =>
          i.id === p.id
            ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.price }
            : i
        )
      }
      return [...prev, { id: p.id, name: p.name, type: p.type, unit: p.unit, price: p.price, quantity: 1, total: p.price }]
    })
  }

  function remover(id: string) {
    setCarrinho((prev) => prev.filter((i) => i.id !== id))
  }

  function alterarQtd(id: string, delta: number) {
    setCarrinho((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              quantity: Math.max(0, i.quantity + delta),
              total: Math.max(0, i.quantity + delta) * i.price,
            }
          : i
      )
    )
    setCarrinho((prev) => prev.filter((i) => i.quantity > 0))
  }

  function finalizarVenda() {
    if (carrinho.length === 0) return
    setOpenPagamento(true)
  }

  return (
    <div className="flex h-[calc(100vh-72px)] overflow-hidden">
      {/* Busca */}
      <div className="p-4 border-b bg-background">
        <div className="relative max-w-md mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar produto por nome ou código..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 text-lg"
          />
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Produtos (esquerda) */}
        <div className="flex-1 overflow-y-auto p-4 bg-muted/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtrados.map((p) => (
              <div
                key={p.id}
                className="flex flex-col bg-white rounded-xl border p-3 text-center shadow-sm"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2 text-primary font-bold text-lg">
                  {p.name.charAt(0)}
                </div>
                <h4 className="font-semibold text-sm mb-1">{p.name}</h4>
                <div className="text-lg font-bold text-primary mb-2">
                  {formatCurrency(p.price)}/{p.unit === 'KG' ? 'kg' : p.unit}
                </div>
                <div className="text-xs text-muted-foreground mb-3">
                  {p.stock} {p.unit === 'KG' ? 'kg' : p.unit} disponível
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    flex="1"
                    onClick={() => adicionar(p)}
                    disabled={p.stock <= 0 && p.type === 'ACOGUE'}
                  >
                    Adicionar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carrinho (direita) */}
        <div className="w-80 border-l bg-background flex flex-col">
          <div className="p-4 border-b">
            <CardHeader>
              <CardTitle className="text-lg">Carrinho PDV</CardTitle>
            </CardHeader>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {carrinho.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground text-sm">
                Adicione produtos para iniciar a venda
              </div>
            ) : (
              <>
                {carrinho.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-2 bg-white rounded-lg border">
                    <div className="flex-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium truncate">{item.name}</span>
                        <span className="font-bold">{formatCurrency(item.total)}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {item.quantity} {item.unit === 'KG' ? 'kg' : item.unit} × {formatCurrency(item.price)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="outline" size="sm" onClick={() => alterarQtd(item.id, -1)} className="h-7 w-7 p-0">
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-xs font-mono w-6 text-center">{item.quantity}</span>
                      <Button variant="outline" size="sm" onClick={() => alterarQtd(item.id, 1)} className="h-7 w-7 p-0">
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => remover(item.id)} className="h-7 w-7 p-0">
                        <Package className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          <div className="p-4 border-t bg-muted/50">
            <div className="flex justify-between text-sm mb-2">
              <span>Subtotal</span>
              <span className="font-bold">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center gap-2 mb-3">
              <label className="text-xs text-muted-foreground">Pagamento</label>
              <select
                value={pagamento}
                onChange={(e) => setPagamento(e.target.value as any)}
                className="text-xs border border-input rounded px-2 py-1 bg-background"
              >
                <option value="DINHEIRO">Dinheiro</option>
                <option value="CARTAO">Cartão</option>
                <option value="PIX">PIX</option>
              </select>
            </div>
            {pagamento === 'DINHEIRO' && (
              <div className="space-y-2 mb-4">
                <label className="text-xs text-muted-foreground">Troco para</label>
                <Input
                  type="number"
                  step="0.01"
                  value={trocoPara}
                  onChange={(e) => setTrocoPara(e.target.value)}
                  className="text-xs h-8"
                  placeholder="0,00"
                />
              </div>
            )}
            <Button onClick={finalizarVenda} className="w-full py-2 text-lg font-bold bg-primary text-primary-foreground">
              Finalizar Venda
            </Button>
          </div>
        </div>
      </div>

      {/* Dialog pagamento */}
      <div className="fixed inset-0 z-50 hidden">
        {openPagamento && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center" onClick={() => setOpenPagamento(false)}>
            <div className="bg-white p-6 rounded-xl w-80 shadow-2xl">
              <h3 className="text-lg font-bold mb-4">Finalizar Venda</h3>
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Total</span>
                  <span className="font-bold text-lg">{formatCurrency(subtotal)}</span>
                </div>
                {pagamento === 'DINHEIRO' && trocoPara && (
                  <div className="flex justify-between text-sm">
                    <span>Troco</span>
                    <span className="font-bold">
                      {formatCurrency(Math.max(0, parseFloat(trocoPara) - subtotal))}
                    </span>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <Button onClick={() => {
                  // Salvar venda no banco (simplificado)
                  console.log('Venda finalizada:', { carrinho, pagamento, cliente, trocoPara })
                  setCarrinho([])
                  setOpenPagamento(false)
                  alert('Venda concluída com sucesso!')
                }} className="w-full bg-green-600 text-white py-2">
                  Confirmar Venda
                </Button>
                <Button variant="outline" onClick={() => setOpenPagamento(false)} className="w-full">Cancelar</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}