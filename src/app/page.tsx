export const dynamic = 'force-dynamic'

import { prisma } from '@/lib/prisma'
import { MenuClient } from './menu-client'

export default async function MenuPage({
  searchParams,
}: {
  searchParams?: Promise<{ mesa?: string }>
}) {
  let categories: any[] = []
  let products: any[] = []
  let marketingConfigs: any[] = []
  let paoPremium: any = null

  try {
    const result = await Promise.all([
      prisma.category.findMany({ orderBy: { name: 'asc' } }),
      prisma.product.findMany({
        where: { active: true },
        include: { category: true },
        orderBy: { name: 'asc' },
      }),
      prisma.marketingConfig.findMany(),
      prisma.product.findFirst({
        where: { code: 'PA-001', active: true },
      }),
    ])
    ;[categories, products, marketingConfigs, paoPremium] = result
  } catch (error) {
    console.error('Erro ao buscar dados iniciais da home:', error)
    // Fallback seguro: página carrega com dados vazios se o banco estiver fora
    categories = []
    products = []
    marketingConfigs = []
    paoPremium = null
  }

  const marketingMap: Record<string, string> = {}
  marketingConfigs.forEach((c) => {
    marketingMap[c.chave] = c.valor
  })

  const pedidoMinimo = parseFloat(marketingMap['pedido-minimo-valor'] || '25.00')
  const mesa = (await searchParams)?.mesa ?? null

  return (
    <MenuClient
      categories={categories}
      products={products}
      marketingConfigs={marketingMap}
      paoPremium={paoPremium}
      pedidoMinimo={pedidoMinimo}
      mesa={mesa}
    />
  )
}
