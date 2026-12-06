export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ShoppingCart,
  Package,
  Truck,
  CreditCard,
  BarChart3,
  Users,
  Phone,
} from 'lucide-react'

export default async function AdminDashboardPage() {
  const [orders, products, neighborhoods, alertasEstoque] = await Promise.all([
    prisma.order.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.product.findMany(),
    prisma.neighborhood.findMany(),
    prisma.insumo.findMany({
      where: {
        OR: [
          { estoqueAtual: { lt: 0 } },
          {
            estoqueAtual: { lt: prisma.insumo.fields.estoqueMinimoAlerta },
            estoqueMinimoAlerta: { gt: 0 },
          },
        ],
      },
      include: {
        fornecedor: true,
      },
    }),
  ])

  const totalVendas = orders.reduce((acc, o) => acc + Number(o.total), 0)
  const vendasAçougue = orders.filter(
    (o) => o.items.some((i) => i.product.type === 'ACOGUE')
  ).reduce((acc, o) => acc + Number(o.total), 0)
  const vendasEspetos = orders.filter(
    (o) => o.items.some((i) => i.product.type === 'ESPETO')
  ).reduce((acc, o) => acc + Number(o.total), 0)
  const pedidosPendentes = orders.filter(
    (o) => o.status === 'AGUARDANDO_CONFIRMACAO'
  ).length
  const produtosBaixoEstoque = products.filter(
    (p) => p.type === 'ACOGUE' && Number(p.stock) <= Number(p.minStock)
  ).length

  const alertasNegativos = alertasEstoque.filter((a: any) => a.estoqueAtual < 0)

  return (
    <div className="space-y-6">
      {alertasNegativos.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 animate-pulse">
          <div className="flex items-start gap-3">
            <span className="text-red-500 text-xl">⚠️</span>
            <div>
              <h3 className="font-bold text-red-800 text-sm">
                ALERTA DE REPOSIÇÃO URGENTE
              </h3>
              <p className="text-red-700 text-sm mt-1">
                Você tem pedidos vendidos aguardando compra de{' '}
                {alertasNegativos.map((a: any) => `${Math.abs(a.estoqueAtual).toFixed(3)} kg de ${a.nome}`).join(', ')}!
              </p>
              {alertasNegativos[0]?.fornecedor && (
                <a
                  href={`https://wa.me/${alertasNegativos[0].fornecedor.telefoneWhatsapp?.replace(/\D/g, '') || ''}?text=Olá%20${alertasNegativos[0].fornecedor.nomeContato},%20preciso%20fazer%20um%20pedido%20urgente%20de%20reposição%20de%20insumos.${alertasNegativos.map((a: any) => `%0A- ${a.nome}: ${Math.abs(a.estoqueAtual).toFixed(3)} ${a.unidadeCompra}`).join('')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  Chamar Fornecedor no WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Visão geral do seu negócio — Fábrica de Espetos, Pentecoste - CE
        </p>
      </div>

      {/* Cards resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard
          title="Faturamento Total"
          value={formatCurrency(totalVendas)}
          icon={BarChart3}
          color="text-primary"
        />
        <StatCard
          title="Vendas Açougue"
          value={formatCurrency(vendasAçougue)}
          icon={Package}
          color="text-blue-600"
        />
        <StatCard
          title="Vendas Espetos"
          value={formatCurrency(vendasEspetos)}
          icon={ShoppingCart}
          color="text-indigo-600"
        />
        <StatCard
          title="Pedidos Pendentes"
          value={String(pedidosPendentes)}
          icon={Truck}
          color="text-yellow-600"
        />
        <StatCard
          title="Total de Produtos"
          value={products.length}
          icon={Users}
          color="text-green-600"
        />
        <StatCard
          title="Baixo Estoque"
          value={produtosBaixoEstoque}
          icon={CreditCard}
          color="text-red-600"
        />
      </div>

      {/* Vendas por tipo */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Pedidos Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2">Pedido</th>
                      <th className="pb-2">Cliente</th>
                      <th className="pb-2">Tipo</th>
                      <th className="pb-2 text-right">Total</th>
                      <th className="pb-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 10).map((o) => (
                      <tr key={o.id} className="border-b">
                        <td className="py-2 font-mono text-xs">{o.orderNumber}</td>
                        <td className="py-2">{o.customerName}</td>
                        <td className="py-2">{o.source === 'PDV' ? 'PDV' : 'Online'}</td>
                        <td className="py-2 text-right font-medium">
                          {formatCurrency(o.total)}
                        </td>
                        <td className="py-2">
                          <span className="text-xs capitalize">{o.status.replace(/_/g, ' ')}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/pdv" className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted">
                <CreditCard className="h-4 w-4" />
                <span>PDV Balcão</span>
              </Link>
              <Link href="/admin/orders" className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted">
                <ShoppingCart className="h-4 w-4" />
                <span>Gerenciar Pedidos</span>
              </Link>
              <Link href="/admin/stock" className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted">
                <Package className="h-4 w-4" />
                <span>Controle de Estoque</span>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Configurações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/admin/delivery" className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted">
                <Truck className="h-4 w-4" />
                <span>Bairros e Frete</span>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function StatCard({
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