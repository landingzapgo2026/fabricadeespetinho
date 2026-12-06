import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const insumos = await prisma.insumo.findMany({
      where: {
        OR: [
          { estoqueAtual: { lt: 0 } },
          {
            estoqueAtual: { lt: prisma.insumo.fields.estoqueMinimoAlerta },
            estoqueMinimoAlerta: { gt: 0 },
          },
        ],
      },
      include: {
        fornecedor: true,
      },
      orderBy: { estoqueAtual: 'asc' },
    })

    const alertas = insumos.map((insumo: any) => {
      const quantidadeMinimaCompra = Math.abs(insumo.estoqueAtual) + (insumo.estoqueMinimoAlerta || 0)
      return {
        id: insumo.id,
        nome: insumo.nome,
        unidadeCompra: insumo.unidadeCompra,
        estoqueAtual: insumo.estoqueAtual,
        estoqueMinimoAlerta: insumo.estoqueMinimoAlerta,
        quantidadeMinimaCompra,
        gerouDeficit: insumo.estoqueAtual < 0,
        fornecedor: insumo.fornecedor
          ? {
              id: insumo.fornecedor.id,
              nomeFantasia: insumo.fornecedor.nomeFantasia,
              nomeContato: insumo.fornecedor.nomeContato,
              telefoneWhatsapp: insumo.fornecedor.telefoneWhatsapp,
              cidade: insumo.fornecedor.cidade,
              estado: insumo.fornecedor.estado,
            }
          : null,
      }
    })

    return NextResponse.json(alertas)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}