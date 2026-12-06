import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { UnidadeUso } from '@prisma/client'

function calcularCustoItem(insumo: any, quantidade: number, unidade: string): number {
  const perda = insumo.fatorPerdaPercentual / 100
  const custoReal = insumo.precoCompra / (1 - perda)
  if (unidade === 'KG') return custoReal * quantidade
  if (unidade === 'G') return (custoReal / 1000) * quantidade
  return custoReal * quantidade
}

function calcularPrecoSugerido(custoUnitario: number, margem: number, fixos: number): number {
  const m = margem / 100
  const f = fixos / 100
  const denom = 1 - m - f
  if (denom <= 0) return custoUnitario
  return custoUnitario / denom
}

export async function GET() {
  try {
    const fichas = await prisma.fichaTecnica.findMany({
      include: {
        produto: true,
        itens: { include: { insumo: true } },
      },
      orderBy: { updatedAt: 'desc' },
    })
    return NextResponse.json(fichas)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      produtoId,
      rendimentoQuantidade,
      margemLucroDesejada,
      custosFixosPercentual,
      itens,
    } = body

    // Calcular custos dos itens
    let custoTotal = 0
    const itensCriados = []

    for (const item of itens || []) {
      const insumo = await prisma.insumo.findUnique({ where: { id: item.insumoId } })
      if (!insumo) continue

      const custoItem = calcularCustoItem(insumo, parseFloat(item.quantidadeUsada), item.unidadeUso)
      custoTotal += custoItem

      itensCriados.push({
        fichaTecnicaId: 0, // será preenchido depois
        insumoId: item.insumoId,
        quantidadeUsada: parseFloat(item.quantidadeUsada),
        unidadeUso: item.unidadeUso as UnidadeUso,
        custoCalculadoItem: custoItem,
      })
    }

    const rendimento = parseFloat(rendimentoQuantidade) || 1
    const custoUnitario = custoTotal / rendimento
    const precoSugerido = calcularPrecoSugerido(
      custoUnitario,
      parseFloat(margemLucroDesejada || 0),
      parseFloat(custosFixosPercentual || 0)
    )

    // Criar ficha técnica
    const ficha = await prisma.fichaTecnica.create({
      data: {
        produtoId,
        rendimentoQuantidade: rendimento,
        margemLucroDesejada: parseFloat(margemLucroDesejada || 0),
        custosFixosPercentual: parseFloat(custosFixosPercentual || 0),
        custoTotalProducao: custoTotal,
        custoUnitario,
        precoVendaSugerido: precoSugerido,
      },
    })

    // Criar itens com o ID da ficha
    await prisma.itemFichaTecnica.createMany({
      data: itensCriados.map((i: any) => ({ ...i, fichaTecnicaId: ficha.id })),
    })

    // Atualizar preço do produto vinculado
    await prisma.product.update({
      where: { id: produtoId },
      data: {
        custoProducao: custoUnitario,
        price: precoSugerido,
      },
    })

    const fichaCompleta = await prisma.fichaTecnica.findUnique({
      where: { id: ficha.id },
      include: { produto: true, itens: { include: { insumo: true } } },
    })

    return NextResponse.json(fichaCompleta, { status: 201 })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ message: err.message || 'Erro ao criar ficha técnica' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json()
    const {
      id,
      produtoId,
      rendimentoQuantidade,
      margemLucroDesejada,
      custosFixosPercentual,
      itens,
    } = body

    // Atualizar ou criar ficha
    let ficha
    if (id) {
      ficha = await prisma.fichaTecnica.update({
        where: { id },
        data: {
          produtoId,
          rendimentoQuantidade: parseFloat(rendimentoQuantidade) || 1,
          margemLucroDesejada: parseFloat(margemLucroDesejada || 0),
          custosFixosPercentual: parseFloat(custosFixosPercentual || 0),
        },
      })
      // Remover itens antigos
      await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: id } })
    } else {
      ficha = await prisma.fichaTecnica.create({
        data: {
          produtoId,
          rendimentoQuantidade: parseFloat(rendimentoQuantidade) || 1,
          margemLucroDesejada: parseFloat(margemLucroDesejada || 0),
          custosFixosPercentual: parseFloat(custosFixosPercentual || 0),
          custoTotalProducao: 0,
          custoUnitario: 0,
          precoVendaSugerido: 0,
        },
      })
    }

    // Calcular custos dos itens
    let custoTotal = 0
    const itensCriados = []

    for (const item of itens || []) {
      const insumo = await prisma.insumo.findUnique({ where: { id: item.insumoId } })
      if (!insumo) continue

      const custoItem = calcularCustoItem(insumo, parseFloat(item.quantidadeUsada), item.unidadeUso)
      custoTotal += custoItem

      itensCriados.push({
        fichaTecnicaId: ficha.id,
        insumoId: item.insumoId,
        quantidadeUsada: parseFloat(item.quantidadeUsada),
        unidadeUso: item.unidadeUso as UnidadeUso,
        custoCalculadoItem: custoItem,
      })
    }

    const rendimento = parseFloat(rendimentoQuantidade) || 1
    const custoUnitario = custoTotal / rendimento
    const precoSugerido = calcularPrecoSugerido(
      custoUnitario,
      parseFloat(margemLucroDesejada || 0),
      parseFloat(custosFixosPercentual || 0)
    )

    // Criar itens
    await prisma.itemFichaTecnica.createMany({
      data: itensCriados,
    })

    // Atualizar ficha com custos
    await prisma.fichaTecnica.update({
      where: { id: ficha.id },
      data: {
        custoTotalProducao: custoTotal,
        custoUnitario,
        precoVendaSugerido: precoSugerido,
      },
    })

    // Atualizar preço do produto
    await prisma.product.update({
      where: { id: produtoId },
      data: {
        custoProducao: custoUnitario,
        price: precoSugerido,
      },
    })

    const fichaCompleta = await prisma.fichaTecnica.findUnique({
      where: { id: ficha.id },
      include: { produto: true, itens: { include: { insumo: true } } },
    })

    return NextResponse.json(fichaCompleta)
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ message: err.message || 'Erro ao salvar ficha técnica' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ message: 'ID é obrigatório' }, { status: 400 })
    }

    await prisma.itemFichaTecnica.deleteMany({ where: { fichaTecnicaId: parseInt(id) } })
    await prisma.fichaTecnica.delete({ where: { id: parseInt(id) } })
    return NextResponse.json({ ok: true })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao excluir ficha' }, { status: 500 })
  }
}