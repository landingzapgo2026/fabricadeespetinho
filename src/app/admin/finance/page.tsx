'use client'

import React from 'react'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart3, CreditCard, ShoppingCart, Truck } from 'lucide-react'

export default function AdminFinancePage() {
  const [periodo, setPeriodo] = React.useState<'dia' | 'mes'>('mes')

  React.useEffect(() => {}, [])

  // Buscar todos os pedidos concluídos
  const carregarDados = React.useCallback(async () => {
    const orders = await prisma.order.findMany({
      where: { status: 'CONCLUIDO' },
      include: { items: true },
    })
    return orders
  }, [])

  const [dados, setDados] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    carregarDados().then((d) => {
      setDados(d)
      setLoading(false)
    })
  }, [carregarDados])

  const totalVendas = dados.reduce((acc, o) => acc + Number(o.total), 0)
  const vendasAçougue = dados.filter((o: any) =>
    o.items.some((i: any) => i.product.type === 'ACOGUE')
  ).reduce((acc: number, o: any) => acc + Number(o.total), 0)
  const vendasEspetos = dados.filter((o: any) =>
    o.items.some((i: any) => i.product.type === 'ESPETO')
  ).reduce((acc: number, o: any) => acc + Number(o.total), 0)
  const vendasPDV = dados.filter((o) => o.source === 'PDV').reduce(
    (acc, o) => acc + Number(o.total),
    0
  )
  const vendasOnline = dados.filter((o) => o.source === 'ONLINE').reduce(
    (acc, o) => acc + Number(o.total),
    0
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard Financeiro</h1>
        <p className="text-muted-foreground">
          Resumo de vendas separando Açougue, Fábrica de Espetos, PDV e Delivery
        </p>
      </div>

      <div className="flex gap-2">
        <Button
          variant={periodo === 'dia' ? 'default' : 'outline'}
          onClick={() => setPeriodo('dia')}
        >
          Hoje
        </Button>
        <Button
          variant={periodo === 'mes' ? 'default' : 'outline'}
          onClick={() => setPeriodo('mes')}
        >
          Mês
        </Button>
      </div>

      {/* Cards resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCardFin
          title="Faturamento Total"
          value={formatCurrency(totalVendas)}
          icon={BarChart3}
          color="text-primary"
        />
        <StatCardFin
          title="Açougue"
          value={formatCurrency(vendasAçougue)}
          icon={ShoppingCart}
          color="text-blue-600"
        />
        <StatCardFin
          title="Fábrica de Espetos"
          value={formatCurrency(vendasEspetos)}
          icon={CreditCard}
          color="text-indigo-600"
        />
        <StatCardFin
          title="PDV / Delivery"
          value={formatCurrency(vendasPDV + vendasOnline)}
          icon={Truck}
          color="text-green-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Por Tipo de Negócio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Açougue</span>
                <span className="font-medium">{formatCurrency(vendasAçougue)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Fábrica de Espetos</span>
                <span className="font-medium">{formatCurrency(vendasEspetos)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 font-bold">
                <span>Total</span>
                <span>{formatCurrency(totalVendas)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Por Canal de Venda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">PDV (Balcão)</span>
                <span className="font-medium">{formatCurrency(vendasPDV)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Online / Delivery</span>
                <span className="font-medium">{formatCurrency(vendasOnline)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 font-bold">
                <span>Total</span>
                <span>{formatCurrency(vendasPDV + vendasOnline)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCardFin({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string
  value: string
  icon: any
  color: string
}) {
  return (
    <Card className="bg-card border border-border">
      <CardContent className="pb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-xl font-bold mt-1">{value}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-muted/50 flex items-center justify-center text-xs">
            <Icon className={color} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}