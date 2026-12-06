'use client'

import React from 'react'
import { prisma } from '@/lib/prisma'
import { formatCurrency, formatWeight } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Search, RefreshCw, Package } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

export default function AdminStockPage() {
  const [products, setProducts] = React.useState<any[]>([])
  const [search, setSearch] = React.useState('')
  const [typeFilter, setTypeFilter] = React.useState('all')
  const [openMovimento, setOpenMovimento] = React.useState(false)
  const [selectedProductId, setSelectedProductId] = React.useState<number | null>(null)

  React.useEffect(() => {
    carregar()
  }, [])

  async function carregar() {
    const ps = await prisma.product.findMany({
      include: { category: true },
      orderBy: { name: 'asc' },
    })
    setProducts(ps)
  }

  const filtrados = products.filter((p) => {
    const matchSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === 'all' || p.type === typeFilter
    return matchSearch && matchType
  })

  async function entrarEstoque() {
    if (!selectedProductId) return
    // Simplificado: apenas redireciona para edição
    setOpenMovimento(false)
  }

  const tipoLabel: Record<string, string> = {
    ACOGUE: 'Açougue',
    ESPETO: 'Espeto',
  }

  const unidadeLabel: Record<string, string> = {
    KG: 'kg',
    UN: 'un',
    PCT: 'pct',
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Controle de Estoque</h1>
          <p className="text-muted-foreground">
            Açougue e Fábrica de Espetos — Pentecoste - CE
          </p>
        </div>
        <Button onClick={() => setOpenMovimento(true)}>
          <Plus className="h-4 w-4 mr-2" /> Entrada de Estoque
        </Button>
      </div>

      {/* Busca e filtros */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <div className="relative col-span-2 md:col-span-2">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou código..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={typeFilter}
          onValueChange={setTypeFilter}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="ACOGUE">Açougue</SelectItem>
            <SelectItem value="ESPETO">Espeto</SelectItem>
          </SelectContent>
        </Select>
        <RefreshCw onClick={carregar} className="h-5 w-5 cursor-pointer" />
      </div>

      {/* Tabela de produtos */}
      <Card>
        <CardHeader>
          <CardTitle>Produtos em Estoque</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2">Produto</th>
                  <th className="pb-2">Tipo</th>
                  <th className="pb-2">Unidade</th>
                  <th className="pb-2 text-right">Preço</th>
                  <th className="pb-2 text-center">Estoque</th>
                  <th className="pb-2 text-center">Mínimo</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((p) => {
                  const estoqueBaixo = Number(p.stock) <= Number(p.minStock)
                  return (
                    <tr key={p.id} className="border-b">
                      <td className="py-3">
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-muted-foreground">{p.code}</div>
                      </td>
                      <td className="py-3 capitalize">{tipoLabel[p.type]}</td>
                      <td className="py-3 capitalize">{unidadeLabel[p.unit]}</td>
                      <td className="py-3 text-right font-medium">
                        {formatCurrency(p.price)}
                      </td>
                      <td className="py-3 text-center">
                        {p.unit === 'KG'
                          ? formatWeight(p.stock)
                          : `${p.stock} ${unidadeLabel[p.unit]}`}
                      </td>
                      <td className="py-3 text-center">
                        {p.unit === 'KG'
                          ? formatWeight(p.minStock)
                          : `${p.minStock} ${unidadeLabel[p.unit]}`}
                      </td>
                      <td className="py-3">
                        {!p.active && (
                          <Badge variant="outline">Inativo</Badge>
                        )}
                        {estoqueBaixo && p.active && (
                          <Badge variant="warning">Baixo Estoque</Badge>
                        )}
                        {Number(p.stock) === 0 && (
                          <Badge variant="destructive">Esgotado</Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog Entrada de Estoque */}
      <Dialog open={openMovimento} onOpenChange={setOpenMovimento}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Entrada Rápida de Estoque</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Produto</label>
              <select
                value={String(selectedProductId || '')}
                onChange={(e) => setSelectedProductId(Number(e.target.value))}
                className="w-full border border-input rounded-md px-3 py-2 bg-background"
              >
                <option value="">Selecione o produto</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.code})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Quantidade</label>
              <input
                type="number"
                step="0.001"
                className="w-full border border-input rounded-md px-3 py-2 bg-background"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Motivo</label>
              <input
                type="text"
                placeholder="Ex: Chegada de lote, Abate, Produção"
                className="w-full border border-input rounded-md px-3 py-2 bg-background"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setOpenMovimento(false)}>Cancelar</Button>
            <Button onClick={entrarEstoque} className="bg-primary">
              Confirmar Entrada
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}