export const dynamic = 'force-dynamic'

import React from 'react'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Filter } from 'lucide-react'
import { OrderCard } from '@/components/admin/order-card'

export default async function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = React.useState<string>('all')
  const [sourceFilter, setSourceFilter] = React.useState<string>('all')

  const orders = await prisma.order.findMany({
    include: { items: true, neighborhood: true },
    orderBy: { createdAt: 'desc' },
  })

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter
    const matchSource = sourceFilter === 'all' || o.source === sourceFilter
    return matchStatus && matchSource
  })

  const statusOptions = [
    { label: 'Todos', value: 'all' },
    { label: 'Aguardando Confirmação', value: 'AGUARDANDO_CONFIRMACAO' },
    { label: 'Confirmado', value: 'CONFIRMADO' },
    { label: 'Em Preparo', value: 'EM_PREPARO' },
    { label: 'Pronto para Retirada', value: 'PRONTO_RETIRADA' },
    { label: 'Saiu para Entrega', value: 'SAIU_ENTREGA' },
    { label: 'Concluído', value: 'CONCLUIDO' },
    { label: 'Cancelado', value: 'CANCELADO' },
  ]

  const sourceOptions = [
    { label: 'Todos', value: 'all' },
    { label: 'Online', value: 'ONLINE' },
    { label: 'PDV', value: 'PDV' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Gestão de Pedidos</h1>
        <p className="text-muted-foreground">
          Acompanhe e confirme pedidos do Açougue e Fábrica de Espetos
        </p>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          <span className="text-sm font-medium">Filtrar por:</span>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-input rounded-md px-3 py-2 text-sm bg-background"
        >
          {statusOptions.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="border border-input rounded-md px-3 py-2 text-sm bg-background ml-2"
        >
          {sourceOptions.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Cards de pedidos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((o) => (
          <OrderCard
            key={o.id}
            id={o.id}
            orderNumber={o.orderNumber}
            customerName={o.customerName}
            customerPhone={o.customerPhone}
            customerAddress={o.customerAddress}
            neighborhoodName={o.neighborhood?.name}
            deliveryFee={Number(o.deliveryFee)}
            deliveryType={o.deliveryType}
            paymentMethod={o.paymentMethod}
            subtotal={Number(o.subtotal)}
            total={Number(o.total)}
            status={o.status}
            source={o.source}
            createdAt={o.createdAt.toISOString()}
            itemCount={o.items.length}
            onConfirm={async () => {
              const novoStatus =
                o.status === 'AGUARDANDO_CONFIRMACAO' ? 'CONFIRMADO' : o.status
              await prisma.order.update({
                where: { id: o.id },
                data: { status: novoStatus },
              })
              window.location.reload()
            }}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-10">
          <p className="text-muted-foreground">Nenhum pedido encontrado</p>
        </div>
      )}
    </div>
  )
}