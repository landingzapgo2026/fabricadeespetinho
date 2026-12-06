import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ message: 'ID da nota é obrigatório' }, { status: 400 })
    }

    const notaId = parseInt(id)
    const nota = await prisma.notaFiscalEntrada.findUnique({
      where: { id: notaId },
      include: { itens: { include: { produto: true, insumo: true } } },
    })

    if (!nota) {
      return NextResponse.json({ message: 'Nota não encontrada' }, { status: 404 })
    }

    // Processar cada item em transação
    for (const item of nota.itens) {
      if (item.vinculoTipo === 'PRODUTO' && item.produtoId) {
        // Atualizar estoque do produto
        await prisma.product.update({
          where: { id: item.produtoId },
          data: {
            stock: {
              increment: item.quantidade,
            },
          },
        })

        // Registrar movimento de estoque
        await prisma.stockMovement.create({
          data: {
            productId: item.produtoId,
            type: 'ENTRADA',
            quantity: item.quantidade,
            reason: `Entrada Nota ${nota.numeroNota}`,
            reference: nota.numeroNota,
          },
        })

        // Atualizar validade próxima se fornecida
        if (item.dataValidade) {
          await prisma.product.update({
            where: { id: item.produtoId },
            data: {
              dataValidadeProxima: new Date(item.dataValidade),
            },
          })
        }
      }

      if (item.vinculoTipo === 'INSUMO' && item.insumoId) {
        // Atualizar preço de compra do insumo se fornecido
        await prisma.insumo.update({
          where: { id: item.insumoId },
          data: {
            precoCompra: item.valorUnitario,
            custoRealPorUnidade: item.valorUnitario / (1 - (item.insumo?.fatorPerdaPercentual || 0) / 100),
          },
        })

        // Registrar movimento de estoque para insumo (via produto vinculado se existir)
        if (item.insumo.produtoEstoqueId) {
          await prisma.product.update({
            where: { id: item.insumo.produtoEstoqueId },
            data: {
              stock: {
                increment: item.quantidade,
              },
            },
          })
          await prisma.stockMovement.create({
            data: {
              productId: item.insumo.produtoEstoqueId,
              type: 'ENTRADA',
              quantity: item.quantidade,
              reason: `Entrada Nota ${nota.numeroNota} - Insumo ${item.insumo.nome}`,
              reference: nota.numeroNota,
            },
          })
        }
      }
    }

    // Marcar nota como lançada
    await prisma.notaFiscalEntrada.update({
      where: { id: notaId },
      data: { status: 'LANCADA' },
    })

    return NextResponse.json({ ok: true, message: 'Nota lançada com sucesso' })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ message: err.message || 'Erro ao confirmar nota' }, { status: 500 })
  }
}