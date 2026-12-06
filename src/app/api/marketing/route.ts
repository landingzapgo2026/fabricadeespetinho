import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const configs = await prisma.marketingConfig.findMany()
    const map: Record<string, string> = {}
    configs.forEach((c) => {
      map[c.chave] = c.valor
    })
    return NextResponse.json(map)
  } catch {
    return NextResponse.json({}, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json()
    const { chave, valor, descricao } = body

    const config = await prisma.marketingConfig.upsert({
      where: { chave },
      update: { valor, descricao },
      create: { chave, valor, descricao: descricao || chave },
    })

    return NextResponse.json(config, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao atualizar marketing' }, { status: 500 })
  }
}