import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { NotaStatus, VinculoTipo, UnidadeNota } from '@prisma/client'

export async function GET() {
  try {
    const notas = await prisma.notaFiscalEntrada.findMany({
      include: {
        itens: {
          include: {
            produto: true,
            insumo: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(notas)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      numeroNota,
      chaveAcesso,
      fornecedorNome,
      fornecedorCnpj,
      dataEmissao,
      valorTotal,
      itens,
    } = body

    const nota = await prisma.notaFiscalEntrada.create({
      data: {
        numeroNota,
        chaveAcesso: chaveAcesso || null,
        fornecedorNome,
        fornecedorCnpj: fornecedorCnpj || null,
        dataEmissao: new Date(dataEmissao),
        valorTotal: parseFloat(valorTotal || 0),
        status: 'RASCUNHO_CONFERENCIA',
        itens: {
          create: itens.map((item: any) => ({
            codigoBarras: item.codigoBarras || null,
            descricaoNota: item.descricaoNota,
            unidade: item.unidade as UnidadeNota,
            quantidade: parseFloat(item.quantidade || 0),
            valorUnitario: parseFloat(item.valorUnitario || 0),
            valorTotal: parseFloat(item.valorTotal || 0),
            dataValidade: item.dataValidade ? new Date(item.dataValidade) : null,
            vinculoTipo: item.vinculoTipo as VinculoTipo,
            produtoId: item.produtoId || null,
            insumoId: item.insumoId || null,
          })),
        },
      },
      include: { itens: true },
    })

    return NextResponse.json(nota, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Erro ao criar nota' }, { status: 500 })
  }
}