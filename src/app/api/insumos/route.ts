import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { UnidadeCompra } from '@prisma/client'

function calcularCustoReal(precoCompra: number, fatorPerda: number): number {
  const perda = fatorPerda / 100
  const denom = 1 - perda
  if (denom <= 0) return precoCompra
  return precoCompra / denom
}

export async function GET() {
  try {
    const insumos = await prisma.insumo.findMany({
      orderBy: { nome: 'asc' },
    })
    return NextResponse.json(insumos)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { nome, unidadeCompra, precoCompra, fatorPerdaPercentual, produtoEstoqueId } = body

    const custoReal = calcularCustoReal(parseFloat(precoCompra), parseFloat(fatorPerdaPercentual || 0))

    const insumo = await prisma.insumo.create({
      data: {
        nome,
        unidadeCompra: unidadeCompra as UnidadeCompra,
        precoCompra: parseFloat(precoCompra),
        fatorPerdaPercentual: parseFloat(fatorPerdaPercentual || 0),
        custoRealPorUnidade: custoReal,
        produtoEstoqueId: produtoEstoqueId || null,
      },
    })

    return NextResponse.json(insumo, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao criar insumo' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json()
    const { id, nome, unidadeCompra, precoCompra, fatorPerdaPercentual, produtoEstoqueId } = body

    const custoReal = calcularCustoReal(parseFloat(precoCompra), parseFloat(fatorPerdaPercentual || 0))

    const insumo = await prisma.insumo.update({
      where: { id },
      data: {
        nome,
        unidadeCompra: unidadeCompra as UnidadeCompra,
        precoCompra: parseFloat(precoCompra),
        fatorPerdaPercentual: parseFloat(fatorPerdaPercentual || 0),
        custoRealPorUnidade: custoReal,
        produtoEstoqueId: produtoEstoqueId || null,
      },
    })

    return NextResponse.json(insumo)
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao atualizar insumo' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ message: 'ID é obrigatório' }, { status: 400 })
    }

    await prisma.insumo.delete({ where: { id: parseInt(id) } })
    return NextResponse.json({ ok: true })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao excluir insumo' }, { status: 500 })
  }
}