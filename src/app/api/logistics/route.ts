import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { DeliveryOption, PaymentStatus } from '@prisma/client'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const orderId = searchParams.get('orderId')

    const logistics = await prisma.orderLogistics.findMany({
      where: orderId ? { orderId: parseInt(orderId) } : {},
      include: { order: true, neighborhood: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(logistics)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { orderId, option, neighborhoodId, deliveryFee, estimatedTime, notes } = body

    const logistics = await prisma.orderLogistics.create({
      data: {
        orderId,
        option: option as DeliveryOption,
        neighborhoodId: neighborhoodId || null,
        deliveryFee: parseFloat(deliveryFee || 0),
        estimatedTime: estimatedTime ? parseInt(estimatedTime) : null,
        notes: notes || null,
      },
    })
    return NextResponse.json(logistics, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro criar logística' }, { status: 500 })
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { id, paymentStatus, pixKey, pixQrCode, comprovanteUrl, delivery1Completed, delivery2Completed } = body

    const logistics = await prisma.orderLogistics.update({
      where: { id },
      data: {
        ...(paymentStatus && { paymentStatus: paymentStatus as PaymentStatus }),
        ...(pixKey && { pixKey }),
        ...(pixQrCode && { pixQrCode }),
        ...(comprovanteUrl && { comprovanteUrl }),
        ...(delivery1Completed !== undefined && { delivery1Completed }),
        ...(delivery2Completed !== undefined && { delivery2Completed }),
      },
    })
    return NextResponse.json(logistics)
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro atualizar logística' }, { status: 500 })
  }
}