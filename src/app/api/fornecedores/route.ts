import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const categoria = searchParams.get('categoria') || ''
    const ativo = searchParams.get('ativo')

    const where: any = {
      ativo: ativo === 'true' || ativo === undefined,
    }

    if (search) {
      where.OR = [
        { razaoSocial: { contains: search, mode: 'insensitive' } },
        { nomeFantasia: { contains: search, mode: 'insensitive' } },
        { cnpjCpf: { contains: search } },
        { nomeContato: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (categoria) {
      where.categoriaFornecimento = categoria
    }

    const fornecedores = await prisma.fornecedor.findMany({
      where,
      include: {
        _count: {
          select: { notasFiscais: true, insumos: true },
        },
        notasFiscais: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { razaoSocial: 'asc' },
    })

    return NextResponse.json(fornecedores)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const fornecedor = await prisma.fornecedor.create({
      data: body,
    })
    return NextResponse.json(fornecedor, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao criar fornecedor' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ message: 'ID é obrigatório' }, { status: 400 })
    }

    const body = await req.json()
    const fornecedor = await prisma.fornecedor.update({
      where: { id },
      data: body,
    })
    return NextResponse.json(fornecedor)
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao atualizar fornecedor' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ message: 'ID é obrigatório' }, { status: 400 })
    }

    await prisma.fornecedor.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao excluir fornecedor' }, { status: 500 })
  }
}