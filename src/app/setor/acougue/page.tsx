'use client'

import React, { useState, useEffect } from 'react'
import { prisma } from '@/lib/prisma'
import { formatCurrency, formatWeight } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, CheckCircle2, Clock, Package, Truck, AlertTriangle } from 'lucide-react'

export default function SetorAcouguePage() {
  const [producoes, setProducoes] = useState<any[]>([])
  const [produtos, setProdutos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    carregarDados()
  }, [])

  async function carregarDados() {
    try {
      const [prods, prodsOrder] = await Promise.all([
        prisma.product.findMany({
          where: { type: 'ACOGUE', active: true },
          orderBy: { name: 'asc' },
        }),
        prisma.orderProduction.findMany({
          where: { sector: 'ACOGUE', status: 'PENDENTE_ACOGUE' },
          include: { product: true, order: true },
          orderBy: { createdAt: 'asc' },
        }),
      ])
      setProdutos(prods)
      setProducoes(prodsOrder)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function concluirProducao(id: number) {
    await prisma.orderProduction.update({
      where: { id },
      data: {
        status: 'CONCLUIDO',
        completedAt: new Date(),
      },
    })
    // Adicionar ao estoque do produto
    const producao = producoes.find((p) => p.id === id)
    if (producao) {
      await prisma.product.update({
        where: { id: producao.productId },
        data: {
          stock: {
            increment: producao.quantity,
          },
        },
      })
      await prisma.stockMovement.create({
        data: {
          productId: producao.productId,
          type: 'ENTRADA',
          quantity: producao.quantity,
          reason: 'Produção concluída - setor açougue',
          reference: producao.order.orderNumber,
        },
      })
    }
    carregarDados()
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Setor - Açougue</h1>
        <p className="text-muted-foreground">Fila de cortes, kits e controle de quebra/osso — Pentecoste - CE</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fila de produção */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Ordens de Produção Pendentes</CardTitle>
              <Button size="sm" onClick={carregarDados}>
                <AlertTriangle className="h-3 w-3 mr-1" /> Atualizar
              </Button>
            </CardHeader>
            <CardContent>
              {producoes.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-400" />
                  <p>Nenhuma ordem de produção pendente</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {producoes.map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-3 border rounded-lg bg-card">
                      <div>
                        <h4 className="font-semibold">{p.product.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          Pedido #{p.order.orderNumber} • {p.order.customerName}
                        </p>
                        <p className="text-sm font-medium">
                          {p.unit === 'KG' ? formatWeight(p.quantity) : p.quantity + ' ' + p.unit}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant="warning" className="text-xs">Pendente</Badge>
                        <Button
                          size="sm"
                          onClick={() => concluirProducao(p.id)}
                          className="bg-green-600 text-white py-1.5 px-3"
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Concluir
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Estoque rápido */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Estoque Rápido (Açougue)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {produtos.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2 border rounded-md">
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatCurrency(p.price)}/kg • Perda: {p.percentualPerda}%
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={cn(
                        'font-bold',
                        p.stock <= p.minStock ? 'text-red-600' : 'text-green-600'
                      )}>
                        {formatWeight(p.stock)}
                      </div>
                      {p.stock <= p.minStock && (
                        <Badge variant="destructive" className="text-xs">Baixo</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Registro de Quebra / Perda</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Registre perdas de osso, sebo e aparas para controle de rendimento da desossa.
              </p>
              <div className="space-y-2">
                <select className="w-full border border-input rounded-md px-3 py-2 bg-background text-sm">
                  <option>Selecionar produto...</option>
                  {produtos.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.001"
                  placeholder="Kg de perda"
                  className="w-full border border-input rounded-md px-3 py-2 bg-background text-sm"
                />
                <Button size="sm" className="w-full">
                  Registrar Perda
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}