import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ProductionStatus } from '@prisma/client'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const sector = searchParams.get('sector')
    const status = searchParams.get('status')

    const productions = await prisma.orderProduction.findMany({
      where: {
        ...(sector && { sector }),
        ...(status && { status: status as ProductionStatus }),
      },
      include: { product: true, order: true },
      orderBy: { createdAt: 'asc' },
    })
    return NextResponse.json(productions)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { orderId, productId, quantity, unit, sector, notes } = body

    const production = await prisma.orderProduction.create({
      data: {
        orderId,
        productId,
        quantity: parseFloat(quantity),
        unit: unit as any,
        sector,
        notes: notes || null,
        status: sector === 'ACOGUE' ? ProductionStatus.PENDENTE_ACOGUE : ProductionStatus.PENDENTE_PRODUCAO,
      },
    })
    return NextResponse.json(production, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro criar produção' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { id, status } = body
    const data: any = { status }
    if (status === 'CONCLUIDO') data.completedAt = new Date()

    const production = await prisma.orderProduction.update({
      where: { id },
      data,
    })
    return NextResponse.json(production)
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro atualizar produção' }, { status: 500 })
  }
}