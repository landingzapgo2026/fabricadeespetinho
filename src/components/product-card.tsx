'use client'

import { Plus, ShoppingCart, Truck, Tag } from 'lucide-react'
import { cn } from '@/components/ui'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatWeight } from '@/lib/utils'

interface ProductCardProps {
  id: string
  name: string
  description?: string | null
  type: 'ACOGUE' | 'ESPETO'
  unit: 'KG' | 'UN' | 'PCT'
  price: number
  stock: number
  minStock?: number
  active?: boolean
  image?: string | null
  categoryName?: string
  onAdd: (product: {
    id: string
    name: string
    type: 'ACOGUE' | 'ESPETO'
    unit: 'KG' | 'UN' | 'PCT'
    price: number
  }) => void
  outOfStock?: boolean
}

export function ProductCard({
  id,
  name,
  description,
  type,
  unit,
  price,
  stock,
  minStock = 0,
  active = true,
  image,
  categoryName,
  onAdd,
  outOfStock = stock <= (minStock || 0),
}: ProductCardProps) {
  const isAçougue = type === 'ACOGUE'

  return (
    <div className="group relative flex flex-col rounded-xl border border-input bg-card p-4 hover:border-primary transition-colors">
      {image ? (
        <div className="h-32 rounded-lg bg-muted overflow-hidden mb-3">
          <img src={image} alt={name} className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="h-32 rounded-lg bg-muted flex items-center justify-center mb-3">
          <span className="text-xs font-bold text-muted-foreground">
            {name.charAt(0)}
          </span>
        </div>
      )}
      <div className="flex-1">
        {categoryName && (
          <Badge variant="outline" className="text-xs mb-1">
            {categoryName}
          </Badge>
        )}
        <h3 className="font-semibold text-lg">{name}</h3>
        {description && (
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {description}
          </p>
        )}
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-bold text-primary">
            {formatCurrency(price)}
          </span>
          <span className="text-sm text-muted-foreground">
            {unit === 'KG' ? '/kg' : unit === 'PCT' ? '/pct' : '/un'}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          {isAçougue && (
            <>
              <Tag className="h-3 w-3" />
              <span>Estoque: {formatWeight(stock)}</span>
            </>
          )}
          {!isAçougue && (
            <>
              <Tag className="h-3 w-3" />
              <span>{stock} {unit === 'UN' ? 'un' : 'pct'}</span>
            </>
          )}
        </div>
      </div>
      {outOfStock ? (
        <Badge variant="destructive" className="absolute top-3 left-3 z-10">
          Esgotado
        </Badge>
      ) : (
        <Button
          onClick={() => onAdd({ id, name, type, unit, price })}
          className="mt-4 w-full py-2"
          disabled={!active || outOfStock}
        >
          {isAçougue ? (
            <span className="flex items-center justify-between">
              <span>Adicionar (kg)</span>
              <Plus className="h-4 w-4" />
            </span>
          ) : (
            <span className="flex items-center justify-between">
              <span>Adicionar</span>
              <ShoppingCart className="h-4 w-4" />
            </span>
          )}
        </Button>
      )}
      {!active && (
        <Badge variant="outline" className="absolute top-3 right-3 z-10">
          Inativo
        </Badge>
      )}
    </div>
  )