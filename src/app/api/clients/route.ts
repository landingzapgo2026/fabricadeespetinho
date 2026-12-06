import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      include: {
        clientAddresses: true,
        orders: { take: 5, orderBy: { createdAt: 'desc' } },
      },
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(clients)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, documentType, document, email, phone, address, neighborhood, password } = body

    const senhaHash = await bcrypt.hash(password, 10)

    const client = await prisma.client.create({
      data: {
        name,
        documentType,
        document,
        email,
        phone,
        address,
        neighborhood,
        password: senhaHash,
      },
    })

    return NextResponse.json(client, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao criar cliente' }, { status: 500 })
  }
}