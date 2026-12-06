import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const order = await prisma.order.findUnique({
      where: { id: parseInt(id, 10) },
      include: { items: { include: { product: true } }, neighborhood: true },
    })
    if (!order) {
      return NextResponse.json({ message: 'Pedido não encontrado' }, { status: 404 })
    }
    return NextResponse.json(order)
  } catch {
    return NextResponse.json({ message: 'Erro interno' }, { status: 500 })
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { status } = await req.json()
    const order = await prisma.order.update({
      where: { id: parseInt(id, 10) },
      data: { status },
    })
    return NextResponse.json(order)
  } catch {
    return NextResponse.json({ message: 'Erro interno' }, { status: 500 })
  }
}