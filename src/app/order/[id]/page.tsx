export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { Clock, CheckCircle2, Package, Truck, MapPin, Phone } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { prisma } from '@/lib/prisma'

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const orderId = parseInt(id, 10)

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { product: true } },
      neighborhood: true,
    },
  })

  if (!order) return notFound()

  const statusSteps: Array<{
    key: string
    label: string
    icon: React.ElementType
  }> = [
    { key: 'AGUARDANDO_CONFIRMACAO', label: 'Aguardando Confirmação', icon: Clock },
    { key: 'CONFIRMADO', label: 'Confirmado', icon: CheckCircle2 },
    { key: 'EM_PREPARO', label: 'Em Preparo', icon: Package },
    { key: 'PRONTO_RETIRADA', label: 'Pronto para Retirada', icon: Package },
    { key: 'SAIU_ENTREGA', label: 'Saiu para Entrega', icon: Truck },
    { key: 'CONCLUIDO', label: 'Concluído', icon: CheckCircle2 },
  ]

  const currentIndex = statusSteps.findIndex((s) => s.key === order.status)

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Acompanhamento do Pedido</h1>
          <p className="text-muted-foreground">#{order.orderNumber}</p>
        </div>

        {/* Status atual */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold">Status Atual</span>
            <span className={`text-sm font-medium capitalize ${statusColor(order.status)}`}>
              {statusLabel(order.status)}
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className={`h-2 rounded-full bg-primary transition-all duration-500`}
              style={{ width: `${((currentIndex + 1) / statusSteps.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Linha do tempo */}
        <div className="space-y-4 mb-8">
          {statusSteps.map((step, idx) => {
            const isActive = idx === currentIndex
            const isCompleted = idx < currentIndex
            return (
              <div key={step.key} className="flex items-center gap-3">
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors',
                    isCompleted
                      ? 'bg-green-100 text-green-600'
                      : isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : isActive ? (
                    <step.icon className="h-4 w-4" />
                  ) : (
                    <Clock className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <p className={cn('text-sm font-medium', isActive ? 'text-primary' : 'text-foreground')}>
                    {step.label}
                  </p>
                  {idx === statusSteps.length - 1 ? null : (
                    <div className={cn('h-3 w-0.5 mx-3', isCompleted ? 'bg-green-200' : 'bg-muted')} />
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Detalhes do pedido */}
        <div className="bg-card p-6 rounded-xl border border-border">
          <h3 className="font-semibold mb-4">Resumo do Pedido</h3>

          <div className="space-y-4">
            <div className="flex justify-between text-sm border-b pb-2">
              <span className="text-muted-foreground">Itens</span>
              <span className="font-medium">{order.items.length}</span>
            </div>

            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{item.product.name}</span>
                <span className="font-medium">
                  {formatCurrency(item.total)}
                </span>
              </div>
            ))}

            <div className="flex justify-between text-sm font-semibold border-t pt-2 mt-2">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>

          <div className="mt-6 space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>
                {order.deliveryType === 'RETIRADA'
                  ? 'Retirada no Balcão'
                  : `Delivery - ${order.neighborhood?.name ?? 'Bairro'}`}
              </span>
            </div>
            {order.customerAddress && (
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <span className="text-muted-foreground">{order.customerAddress}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">{order.customerPhone}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Pagamento:</span>
              <span className="font-medium capitalize">{order.paymentMethod}</span>
            </div>
          </div>
        </div>

        {/* Botão WhatsApp */}
        <div className="mt-6">
          <Button className="w-full" onClick={sendWhatsApp}>
            <Phone className="h-4 w-4 mr-2" />
            Falar pelo WhatsApp
          </Button>
        </div>
      </div>
    </div>
  )

  function sendWhatsApp() {
    if (typeof window === 'undefined') return
    const message = `Olá! Gostaria de acompanhar meu pedido #{order.orderNumber} na Fábrica de Espetos - Pentecoste/CE.`
    const url = `https://wa.me/${order.customerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  function cn(...classes: (string | boolean | undefined)[]) {
    return classes.filter(Boolean).join(' ')
  }

  function statusLabel(status: string): string {
    const labels: Record<string, string> = {
      AGUARDANDO_CONFIRMACAO: 'Aguardando Confirmação',
      CONFIRMADO: 'Confirmado',
      EM_PREPARO: 'Em Preparo',
      PRONTO_RETIRADA: 'Pronto para Retirada',
      SAIU_ENTREGA: 'Saiu para Entrega',
      CONCLUIDO: 'Concluído',
      CANCELADO: 'Cancelado',
    }
    return labels[status] || status
  }

  function statusColor(status: string): string {
    const colors: Record<string, string> = {
      AGUARDANDO_CONFIRMACAO: 'text-yellow-600',
      CONFIRMADO: 'text-blue-600',
      EM_PREPARO: 'text-blue-600',
      PRONTO_RETIRADA: 'text-green-600',
      SAIU_ENTREGA: 'text-indigo-600',
      CONCLUIDO: 'text-green-600',
      CANCELADO: 'text-red-600',
    }
    return colors[status] || 'text-muted-foreground'
  }
}