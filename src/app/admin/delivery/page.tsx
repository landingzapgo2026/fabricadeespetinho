'use client'

import React from 'react'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Truck, Plus, Save, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AdminDeliveryPage() {
  const [bairros, setBairros] = React.useState<any[]>([])
  const [nome, setNome] = React.useState('')
  const [taxa, setTaxa] = React.useState('')
  const [tempo, setTempo] = React.useState('')

  React.useEffect(() => {
    carregar()
  }, [])

  async function carregar() {
    const b = await prisma.neighborhood.findMany({ orderBy: { name: 'asc' } })
    setBairros(b)
  }

  async function salvar() {
    if (!nome || !taxa || !tempo) return
    await prisma.neighborhood.create({
      data: {
        name: nome,
        deliveryFee: parseFloat(taxa),
        estimatedTime: parseInt(tempo, 10),
      },
    })
    setNome('')
    setTaxa('')
    setTempo('')
    carregar()
  }

  async function remover(id: number) {
    if (!confirm('Remover este bairro?')) return
    await prisma.neighborhood.delete({ where: { id } })
    carregar()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Configurações de Entrega</h1>
        <p className="text-muted-foreground">
          Bairros e localidades de Pentecoste - CE com taxas de frete
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Adicionar / Editar Bairro</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nome do Bairro</label>
            <Input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Centro"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Taxa de Frete (R$)</label>
            <Input
              type="number"
              step="0.01"
              value={taxa}
              onChange={(e) => setTaxa(e.target.value)}
              placeholder="4,00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tempo Estimado (min)</label>
            <Input
              type="number"
              value={tempo}
              onChange={(e) => setTempo(e.target.value)}
              placeholder="20"
            />
          </div>
          <div className="flex items-end">
            <Button onClick={salvar}>
              <Save className="h-4 w-4 mr-2" /> Salvar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tabela de Bairros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-3">Bairro / Localidade</th>
                  <th className="pb-3 text-right">Taxa de Frete</th>
                  <th className="pb-3 text-center">Tempo Estimado</th>
                  <th className="pb-3">Ação</th>
                </tr>
              </thead>
              <tbody>
                {bairros.map((b) => (
                  <tr key={b.id} className="border-b">
                    <td className="py-3 font-medium">{b.name}</td>
                    <td className="py-3 text-right font-medium">
                      {formatCurrency(b.deliveryFee)}
                    </td>
                    <td className="py-3 text-center">{b.estimatedTime} min</td>
                    <td className="py-3">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => remover(b.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}