'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCurrency } from '@/lib/utils'

interface CategoryItem {
  id: string
  name: string
  slug: string
  type: 'ACOGUE' | 'ESPETO'
  color?: string
}

interface CategoryTabsProps {
  categories: CategoryItem[]
  products: any[]
  activeCategory: string | null
  setActiveCategory: (slug: string | null) => void
}

export function CategoryTabs({
  categories,
  products,
  activeCategory,
  setActiveCategory,
}: CategoryTabsProps) {
  const [view, setView] = useState<'grid' | 'list'>('grid')

  return (
    <div className="space-y-6">
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
          <TabsTrigger
            value="all"
            onClick={() => setActiveCategory(null)}
            className={cn(
              'text-sm font-medium',
              !activeCategory ? 'bg-primary text-primary-foreground' : ''
            )}
          >
            Todos
          </TabsTrigger>
          {categories.map((cat) => (
            <TabsTrigger
              key={cat.id}
              value={cat.slug}
              onClick={() => setActiveCategory(cat.slug)}
              className={cn(
                'text-sm font-medium',
                activeCategory === cat.slug
                  ? 'bg-primary text-primary-foreground'
                  : ''
              )}
            >
              {cat.name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex justify-end gap-2 text-xs text-muted-foreground">
        <button
          onClick={() => setView('grid')}
          className={cn(
            'px-2 py-1 rounded hover:bg-muted',
            view === 'grid' ? 'font-medium text-primary' : ''
          )}
        >
          🔲
        </button>
        <button
          onClick={() => setView('list')}
          className={cn(
            'px-2 py-1 rounded hover:bg-muted',
            view === 'list' ? 'font-medium text-primary' : ''
          )}
        >
          ☰
        </button>
      </div>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p.id} className="animate-in fade-in zoom-in duration-300">
              {/* Produto será renderizado pelo pai */}
              <div
                className="hidden"
                data-product={JSON.stringify(p)}
              ></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between p-3 border rounded-lg bg-card">
              <div>
                <h4 className="font-semibold">{p.name}</h4>
                <p className="text-xs text-muted-foreground">
                  {p.description ?? ''}
                </p>
              </div>
              <div className="text-right">
                <div className="font-bold">{formatCurrency(p.price)}</div>
                <div className="text-xs text-muted-foreground">
                  {p.stock} {p.unit}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}