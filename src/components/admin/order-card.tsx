'use client'

import { Link } from 'next/navigation'
import { Clock, CheckCircle, Package, Truck, MapPin, Phone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'

interface OrderCardProps {
  id: number
  orderNumber: string
  customerName: string
  customerPhone: string
  customerAddress?: string | null
  neighborhoodName?: string | null
  deliveryFee: number
  deliveryType: 'RETIRADA' | 'DELIVERY'
  paymentMethod: 'PIX' | 'CARTAO' | 'DINHEIRO'
  subtotal: number
  total: number
  status:
    | 'AGUARDANDO_CONFIRMACAO'
    | 'CONFIRMADO'
    | 'EM_PREPARO'
    | 'PRONTO_RETIRADA'
    | 'SAIU_ENTREGA'
    | 'CONCLUIDO'
    | 'CANCELADO'
  source: 'ONLINE' | 'PDV'
  createdAt: string
  itemCount: number
  onConfirm?: () => void
}

const statusConfig: Record<string, { label: string; color: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'stock' }> = {
  AGUARDANDO_CONFIRMACAO: { label: 'Aguardando Confirmação', color: 'warning' },
  CONFIRMADO: { label: 'Confirmado', color: 'default' },
  EM_PREPARO: { label: 'Em Preparo', color: 'stock' },
  PRONTO_RETIRADA: { label: 'Pronto para Retirada', color: 'default' },
  SAIU_ENTREGA: { label: 'Saiu para Entrega', color: 'stock' },
  CONCLUIDO: { label: 'Concluído', color: 'success' },
  CANCELADO: { label: 'Cancelado', color: 'destructive' },
}

export function OrderCard({
  id,
  orderNumber,
  customerName,
  customerPhone,
  customerAddress,
  neighborhoodName,
  deliveryFee,
  deliveryType,
  paymentMethod,
  subtotal,
  total,
  status,
  source,
  createdAt,
  itemCount,
  onConfirm,
}: OrderCardProps) {
  const config = statusConfig[status]
  const isAguardo = status === 'AGUARDANDO_CONFIRMACAO'

  return (
    <Link href={`/admin/orders/${id}`} className="block">
      <div className="flex flex-col gap-4 p-4 rounded-xl border border-input bg-card hover:shadow-sm transition-colors group">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold">{orderNumber}</span>
              {source === 'PDV' && (
                <Badge variant="outline" className="text-xs">
                  PDV
                </Badge>
              )}
            </div>
            <h3 className="font-semibold">{customerName}</h3>
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <Phone className="h-3 w-3" />
              <span>{customerPhone}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={config.color}>{config.label}</Badge>
          </div>
        </div>

        <Separator className="my-2" />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Package className="h-3 w-3" />
            <span>{itemCount} item(s)</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            {deliveryType === 'DELIVERY' ? (
              <>
                <MapPin className="h-3 w-3" />
                <span>{neighborhoodName ?? 'Bairro'}</span>
              </>
            ) : (
              <>
                <Package className="h-3 w-3" />
                <span>Retirada</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Truck className="h-3 w-3" />
            <span>{formatCurrency(deliveryFee)}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{new Date(createdAt).toLocaleDateString('pt-BR')}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="text-right">
            <div className="font-bold">{formatCurrency(total)}</div>
            <div className="text-xs text-muted-foreground">
              {paymentMethod === 'PIX' ? 'PIX' : paymentMethod === 'CARTAO' ? 'Cartão' : 'Dinheiro'}
            </div>
          </div>
          {isAguardo && onConfirm && (
            <Button
              size="sm"
              onClick={onConfirm}
              className="bg-primary text-primary-foreground"
            >
              Confirmar Pedido
            </Button>
          )}
        </div>
      </div>
    </Link>
  )
}

function Separator({ className }: { className?: string }) {
  return <div className={className} />
}