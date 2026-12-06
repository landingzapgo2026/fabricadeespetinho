'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MapPin, CreditCard, Phone, Wallet, Loader2, Truck, Package, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, whatsappLink } from '@/lib/utils'

export default function CheckoutPage() {
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<'form' | 'logistica' | 'pagamento' | 'confirmation'>('form')
  const [order, setOrder] = useState<any>(null)

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    neighborhoodId: 0,
    deliveryType: 'RETIRADA' as const,
    deliveryOption: 'RETIRADA_COMPLETA' as const,
    paymentMethod: 'PIX' as const,
    changeFor: '',
    notes: '',
  })

  const [neighborhoods, setNeighborhoods] = useState<any[]>([
    { id: 1, name: 'Centro', deliveryFee: '4.00', estimatedTime: 20 },
    { id: 2, name: 'Pedreiras', deliveryFee: '5.00', estimatedTime: 25 },
    { id: 3, name: 'Santa Inês', deliveryFee: '5.00', estimatedTime: 25 },
    { id: 4, name: 'Vila Nova', deliveryFee: '6.00', estimatedTime: 30 },
    { id: 5, name: 'São Francisco', deliveryFee: '6.00', estimatedTime: 30 },
    { id: 6, name: 'Zona Rural', deliveryFee: '8.00', estimatedTime: 40 },
    { id: 7, name: 'Junco', deliveryFee: '7.00', estimatedTime: 35 },
    { id: 8, name: 'Mocotó', deliveryFee: '7.00', estimatedTime: 35 },
  ])
  const [deliveryFee, setDeliveryFee] = useState(0)

  const [cart, setCart] = useState<any[]>([])
  useEffect(() => {
    const c = localStorage.getItem('fabrica_espetos_cart')
    if (c) setCart(JSON.parse(c))
  }, [])

  const subtotal = cart.reduce((acc: number, item: any) => acc + item.total, 0)
  const total = subtotal + deliveryFee
  const isClienteCadastrado = cart.some((i) => i.economia > 0)

  const handleDeliveryTypeChange = (val: string) => {
    setForm({ ...form, deliveryType: val as any, deliveryOption: 'RETIRADA_COMPLETA' })
    setDeliveryFee(0)
  }

  const handleDeliveryOptionChange = (val: string) => {
    setForm({ ...form, deliveryOption: val as any })
  }

  const handleNeighborhoodChange = (val: string) => {
    const nb = neighborhoods.find((n) => n.id === Number(val))
    setForm({ ...form, neighborhoodId: nb ? nb.id : 0 })
    if (form.deliveryType === 'DELIVERY') {
      setDeliveryFee(nb ? Number(nb.deliveryFee) : 0)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          deliveryFee,
          subtotal,
          total,
          items: cart.map((item: any) => ({
            productId: item.id,
            quantity: item.quantity,
            unitPrice: item.precoAplicado,
            isClienteCadastrado: item.economia > 0,
            descontoEconomia: item.economia * item.quantity,
          })),
        }),
      })
      const data = await response.json()
      setOrder(data.order)
      setStep('confirmation')
    } catch (err) {
      console.error(err)
      alert('Erro ao finalizar pedido')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'confirmation' && order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-10 px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-2">Pedido Confirmado!</h2>
          <p className="text-muted-foreground mb-6">
            Seu pedido <span className="font-mono font-bold">#{order.orderNumber}</span> foi recebido.
          </p>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Resumo do Pedido</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                {order.deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span>Taxa de entrega</span>
                    <span>{formatCurrency(order.deliveryFee)}</span>
                  </div>
                )}
                {order.pesoPerdaTotal && order.pesoPerdaTotal > 0 && (
                  <div className="flex justify-between text-sm text-orange-600">
                    <span>Perda/osso estimado</span>
                    <span>{order.pesoPerdaTotal.toFixed(3)} kg</span>
                  </div>
                )}
                <div className="flex justify-between font-bold border-t pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status</span>
                  <span className="font-medium capitalize">{order.status.replace(/_/g, ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pagamento</span>
                  <span className="font-medium capitalize">{order.paymentMethod}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <Button
              onClick={() => {
                const message = `Olá! Gostaria de acompanhar meu pedido #{order.orderNumber} na Fábrica de Espetos - Pentecoste/CE.`
                window.open(whatsappLink(order.customerPhone, message), '_blank')
              }}
              className="w-full"
            >
              <Phone className="h-4 w-4 mr-2" /> Enviar pelo WhatsApp
            </Button>
            <Link href="/">
              <Button variant="outline" className="w-full">
                Fazer Novo Pedido
              </Button>
            </Link>
          </div>

          <p className="text-xs text-muted-foreground mt-6">
            Salve o número do seu pedido para acompanhar o status.
          </p>
        </div>
      </div>
    )
  }

  function cn(...classes: (string | boolean | undefined)[]) {
    return classes.filter(Boolean).join(' ')
  }

  const isDelivery = form.deliveryType === 'DELIVERY'
  const temProducao = cart.some((i) => i.type === 'ESPETO') // simplificado

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <nav className="mb-6 flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary">
            ← Voltar ao Cardápio
          </Link>
          <span>/</span>
          <span className="text-primary font-medium">Checkout</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Formulário */}
          <div className="lg:w-2/3 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Passo 1: Dados */}
              {step === 'form' && (
                <Card>
                  <CardHeader>
                    <CardTitle>1. Dados do Cliente</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Nome completo</Label>
                        <Input
                          value={form.customerName}
                          onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>WhatsApp</Label>
                        <Input
                          type="tel"
                          placeholder="(85) 9xxxx-xxxx"
                          value={form.customerPhone}
                          onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Passo 2: Logística */}
              {(step === 'form' || step === 'logistica') && (
                <Card>
                  <CardHeader>
                    <CardTitle>2. Logística de Entrega</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Tipo de atendimento</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => {
                            setForm({ ...form, deliveryType: 'RETIRADA', deliveryOption: 'RETIRADA_COMPLETA' })
                            setDeliveryFee(0)
                          }}
                          className={cn(
                            'flex items-center justify-center py-3 rounded-lg border text-sm font-medium transition-colors',
                            form.deliveryType === 'RETIRADA'
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-input text-muted-foreground hover:bg-muted'
                          )}
                        >
                          <Package className="h-4 w-4 mr-2" />
                          <span>Retirada no Balcão</span>
                        </button>
                        <button
                          onClick={() => {
                            setForm({ ...form, deliveryType: 'DELIVERY', deliveryOption: 'ENTREGA_COMPLETA' })
                            const nb = neighborhoods.find((n) => n.id === form.neighborhoodId)
                            setDeliveryFee(nb ? Number(nb.deliveryFee) : 0)
                          }}
                          className={cn(
                            'flex items-center justify-center py-3 rounded-lg border text-sm font-medium transition-colors',
                            form.deliveryType === 'DELIVERY'
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-input text-muted-foreground hover:bg-muted'
                          )}
                        >
                          <Truck className="h-4 w-4 mr-2" />
                          <span>Delivery</span>
                        </button>
                      </div>
                    </div>

                    {isDelivery && (
                      <div className="space-y-2">
                        <Label>Opção de entrega</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => setForm({ ...form, deliveryOption: 'ENTREGA_COMPLETA' })}
                            className={cn(
                              'flex items-center justify-center py-3 rounded-lg border text-sm font-medium transition-colors',
                              form.deliveryOption === 'ENTREGA_COMPLETA'
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'border-input text-muted-foreground hover:bg-muted'
                            )}
                          >
                            <Truck className="h-3 w-3 mr-2" />
                            <span>Entrega Completa</span>
                          </button>
                          <button
                            onClick={() => setForm({ ...form, deliveryOption: 'ENTREGA_FRACIONADA' })}
                            className={cn(
                              'flex items-center justify-center py-3 rounded-lg border text-sm font-medium transition-colors',
                              form.deliveryOption === 'ENTREGA_FRACIONADA'
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'border-input text-muted-foreground hover:bg-muted'
                            )}
                          >
                            <RefreshCw className="h-3 w-3 mr-2" />
                            <span>Entrega Fracionada</span>
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Entrega fracionada = 2 viagens (frete dobrado). Agora o que tem em estoque + depois a produção.
                        </p>
                      </div>
                    )}

                    {isDelivery && (
                      <>
                        <div className="space-y-2">
                          <Label>Bairro / Localidade</Label>
                          <Select
                            value={String(form.neighborhoodId)}
                            onValueChange={handleNeighborhoodChange}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Selecione o bairro" />
                            </SelectTrigger>
                            <SelectContent>
                              {neighborhoods.map((nb) => (
                                <SelectItem key={nb.id} value={String(nb.id)}>
                                  {nb.name} - {formatCurrency(Number(nb.deliveryFee))} ({nb.estimatedTime} min)
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Endereço completo</Label>
                          <Input
                            value={form.customerAddress}
                            onChange={(e) => setForm({ ...form, customerAddress: e.target.value })}
                            required
                            placeholder="Rua, número, complemento..."
                          />
                        </div>
                      </>
                    )}

                    {!isDelivery && (
                      <div className="space-y-2">
                        <Label>Opção de retirada</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => setForm({ ...form, deliveryOption: 'RETIRADA_COMPLETA' })}
                            className={cn(
                              'flex items-center justify-center py-3 rounded-lg border text-sm font-medium transition-colors',
                              form.deliveryOption === 'RETIRADA_COMPLETA'
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'border-input text-muted-foreground hover:bg-muted'
                            )}
                          >
                            <Package className="h-3 w-3 mr-2" />
                            <span>Retirada Completa</span>
                          </button>
                          <button
                            onClick={() => setForm({ ...form, deliveryOption: 'RETIRADA_FRACIONADA' })}
                            className={cn(
                              'flex items-center justify-center py-3 rounded-lg border text-sm font-medium transition-colors',
                              form.deliveryOption === 'RETIRADA_FRACIONADA'
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'border-input text-muted-foreground hover:bg-muted'
                            )}
                          >
                            <RefreshCw className="h-3 w-3 mr-2" />
                            <span>Retirada Fracionada</span>
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Retirada fracionada = retira agora o que tem em estoque + busca o restante depois.
                        </p>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label>Observações</Label>
                      <textarea
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        className="w-full h-24 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        placeholder="Ex: ponto da carne, sem cebola..."
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Passo 3: Pagamento */}
              {(step === 'form' || step === 'logistica' || step === 'pagamento') && (
                <Card>
                  <CardHeader>
                    <CardTitle>3. Forma de Pagamento</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Método de pagamento</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          onClick={() => setForm({ ...form, paymentMethod: 'PIX' })}
                          className={cn(
                            'flex items-center justify-center py-3 rounded-lg border text-sm font-medium transition-colors',
                            form.paymentMethod === 'PIX'
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-input text-muted-foreground hover:bg-muted'
                          )}
                        >
                          <Wallet className="h-4 w-4 mr-2" />
                          PIX
                        </button>
                        <button
                          onClick={() => setForm({ ...form, paymentMethod: 'CARTAO' })}
                          className={cn(
                            'flex items-center justify-center py-3 rounded-lg border text-sm font-medium transition-colors',
                            form.paymentMethod === 'CARTAO'
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-input text-muted-foreground hover:bg-muted'
                          )}
                        >
                          <CreditCard className="h-4 w-4 mr-2" />
                          Cartão
                        </button>
                        <button
                          onClick={() => setForm({ ...form, paymentMethod: 'DINHEIRO' })}
                          className={cn(
                            'flex items-center justify-center py-3 rounded-lg border text-sm font-medium transition-colors',
                            form.paymentMethod === 'DINHEIRO'
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'border-input text-muted-foreground hover:bg-muted'
                          )}
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Dinheiro
                        </button>
                      </div>
                    </div>

                    {form.paymentMethod === 'DINHEIRO' && (
                      <div className="space-y-2">
                        <Label>Troco para</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={form.changeFor}
                          onChange={(e) => setForm({ ...form, changeFor: e.target.value })}
                          placeholder="Ex: 100,00"
                        />
                      </div>
                    )}

                    {isDelivery && form.paymentMethod !== 'PIX' && form.paymentMethod !== 'CARTAO' && (
                      <div className="bg-orange-50 border border-orange-100 rounded-lg p-3">
                        <p className="text-sm text-orange-800">
                          Para Delivery, o pagamento deve ser antecipado via PIX ou Cartão Online.
                        </p>
                      </div>
                    )}

                    {form.paymentMethod === 'PIX' && isDelivery && (
                      <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4">
                        <p className="text-sm text-blue-800">
                          Pagamento antecipado obrigatório para Delivery. Chave PIX será gerada após confirmação do pedido.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Resumo */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground">Subtotal</div>
                    <div className="font-bold">{formatCurrency(subtotal)}</div>
                  </div>
                  {deliveryFee > 0 && (
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Entrega</div>
                      <div className="font-bold">{formatCurrency(deliveryFee)}</div>
                    </div>
                  )}
                  <div className="text-right">
                    <div className="text-sm font-semibold">Total</div>
                    <div className="font-bold text-lg">{formatCurrency(total)}</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      if (step === 'form') setStep('logistica')
                      else if (step === 'logistica') setStep('pagamento')
                      else handleSubmit(new Event('submit') as React.FormEvent)
                    }}
                    className="flex-1 bg-primary text-primary-foreground py-3 text-lg font-bold"
                  >
                    {step === 'form' ? 'Próximo: Logística' : step === 'logistica' ? 'Próximo: Pagamento' : 'Finalizar Pedido'}
                  </Button>
                  <Button variant="outline" onClick={() => window.location.href = '/'} className="flex-1">
                    Voltar
                  </Button>
                </div>
              </div>
            </form>
          </div>

          {/* Resumo lateral */}
          <div className="lg:w-1/3 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Resumo do Carrinho</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <div className="font-medium truncate">{item.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.unit === 'KG' ? formatWeight(item.quantity) : item.quantity + ' ' + item.unit}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{formatCurrency(item.total)}</div>
                      {item.economia > 0 && (
                        <div className="text-xs text-green-600">- {formatCurrency(item.economia * item.quantity)}</div>
                      )}
                    </div>
                  </div>
                ))}
                <div className="border-t pt-2">
                  <div className="flex justify-between text-sm font-semibold">
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                </div>
                {isClienteCadastrado && (
                  <div className="bg-green-50 border border-green-100 rounded-lg p-3 mt-3">
                    <div className="text-xs text-green-800 font-medium">
                      💰 Preço exclusivo cliente cadastrado aplicado
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}