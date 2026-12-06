import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const orderId = searchParams.get('orderId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const where: any = {}
    if (orderId) where.orderId = parseInt(orderId)
    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    const losses = await prisma.orderLoss.findMany({
      where,
      include: { product: true, order: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(losses)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { orderId, productId, pesoVendido, percentualPerda } = body

    const pesoPerda = (parseFloat(pesoVendido) * parseFloat(percentualPerda)) / 100

    const loss = await prisma.orderLoss.create({
      data: {
        orderId,
        productId,
        pesoVendido: parseFloat(pesoVendido),
        percentualPerda: parseFloat(percentualPerda),
        pesoPerda,
      },
    })

    // Atualizar perda total no pedido
    await prisma.order.update({
      where: { id: orderId },
      data: {
        pesoPerdaTotal: {
          increment: pesoPerda,
        },
      },
    })

    return NextResponse.json(loss, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro criar perda' }, { status: 500 })
  }
}