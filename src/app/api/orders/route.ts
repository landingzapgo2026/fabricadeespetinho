import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateOrderNumber } from '@/lib/utils'
import { DeliveryOption, PaymentStatus, ProductionStatus, DeliveryType } from '@prisma/client'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      clientId,
      customerName,
      customerPhone,
      customerAddress,
      neighborhoodId,
      deliveryType,
      deliveryOption,
      paymentMethod,
      changeFor,
      subtotal,
      deliveryFee,
      total,
      notes,
      items,
      source = 'ONLINE',
    } = body

    // Buscar configurações do sistema
    const marketingConfigs = await prisma.marketingConfig.findMany()
    const configMap: Record<string, string> = {}
    marketingConfigs.forEach((c) => {
      configMap[c.chave] = c.valor
    })
    const taxaOperacionalItem = parseFloat(configMap['taxa-operacional-item'] || '1.99')
    const pedidoMinimoValor = parseFloat(configMap['pedido-minimo-valor'] || '25.00')

    // Validar pedido mínimo apenas para pedidos online (site/Delivery)
    // PDV Balcão (source = 'PDV') fica livre sem valor mínimo
    if (source === 'ONLINE') {
      const subtotalNumerico = parseFloat(subtotal || 0)
      if (subtotalNumerico < pedidoMinimoValor) {
        return NextResponse.json(
          {
            message: `Pedido mínimo de R$ ${pedidoMinimoValor.toFixed(2)} não atingido. Subtotal atual: R$ ${subtotalNumerico.toFixed(2)}`,
            codigo: 'PEDIDO_MINIMO_NAO_ATINGIDO',
            pedidoMinimo: pedidoMinimoValor,
            subtotal: subtotalNumerico,
            faltam: pedidoMinimoValor - subtotalNumerico,
          },
          { status: 400 }
        )
      }
    }

    // Calcular taxa operacional (R$ 1,99 por linha/item distinto do pedido)
    const quantidadeItens = items?.length || 0
    const taxaOperacionalTotal = quantidadeItens * taxaOperacionalItem

    // Calcular perda total do pedido
    let pesoPerdaTotal = 0

    // Criar pedido com taxa operacional incluída no total
    const totalComTaxa = parseFloat(total || 0) + taxaOperacionalTotal

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        clientId: clientId || null,
        customerName,
        customerPhone,
        customerAddress: customerAddress || null,
        neighborhoodId: neighborhoodId || null,
        deliveryFee: parseFloat(deliveryFee || 0),
        deliveryType: deliveryType as DeliveryType,
        deliveryOption: deliveryOption as DeliveryOption,
        paymentMethod,
        paymentStatus: 'PENDENTE',
        changeFor: changeFor ? parseFloat(changeFor) : null,
        subtotal: parseFloat(subtotal),
        total: totalComTaxa,
        status: 'AGUARDANDO_CONFIRMACAO',
        notes: notes || null,
        source,
        pesoPerdaTotal: 0,
        taxaOperacionalTotal,
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: parseFloat(item.quantity),
            unitPrice: item.unitPrice || 0,
            isClienteCadastrado: item.isClienteCadastrado || false,
            descontoEconomia: item.descontoEconomia || 0,
            total: item.total || 0,
            pesoVendido: item.pesoVendido || null,
            percentualPerda: item.percentualPerda || null,
            pesoPerda: item.pesoPerda || null,
          })),
        },
      },
      include: { items: true },
    })

    // Processar cada item: abater estoque (permitindo negativo), criar ordens de produção se necessário, registrar perdas
    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } })
      if (!product) continue

      const quantidadeSolicitada = parseFloat(item.quantity)
      const estoqueAtual = Number(product.stock)

      // Registrar perda de osso se for carne por kg
      if (product.unit === 'KG' && item.pesoVendido && item.percentualPerda) {
        const pesoPerdaItem = (item.pesoVendido * item.percentualPerda) / 100
        pesoPerdaTotal += pesoPerdaItem

        await prisma.orderLoss.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            pesoVendido: item.pesoVendido,
            percentualPerda: item.percentualPerda,
            pesoPerda: pesoPerdaItem,
          },
        })
      }

      // Regra: VENDA SEM BLOQUEIO - permitir estoque negativo
      const novoEstoque = estoqueAtual - quantidadeSolicitada
      const gerouDeficit = novoEstoque < 0

      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: novoEstoque },
      })

      // Registrar movimento de estoque com gerouDeficit
      await prisma.movimentacaoEstoque.create({
        data: {
          produtoId: item.productId,
          tipo: 'VENDA_DIRETA',
          quantidade: -quantidadeSolicitada,
          saldoAnterior: estoqueAtual,
          saldoPosterior: novoEstoque,
          referenciaId: order.orderNumber,
          referenciaTipo: 'PEDIDO',
          observacao: `Venda direta - ${quantidadeSolicitada} ${product.unit === 'KG' ? 'kg' : 'un'}`,
          gerouDeficit,
        },
      })

      // Se estoque ficou insuficiente, criar ordem de produção para o restante
      if (quantidadeSolicitada > estoqueAtual && estoqueAtual > 0) {
        const quantidadeProducao = quantidadeSolicitada - estoqueAtual
        const sector = product.type === 'ACOGUE' ? 'ACOGUE' : 'PRODUCAO'

        await prisma.orderProduction.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            quantity: quantidadeProducao,
            unit: product.unit,
            sector,
            status: sector === 'ACOGUE' ? ProductionStatus.PENDENTE_ACOGUE : ProductionStatus.PENDENTE_PRODUCAO,
          },
        })
      } else if (estoqueAtual <= 0) {
        // Estoque zerado ou negativo, criar produção total
        await prisma.orderProduction.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            quantity: quantidadeSolicitada,
            unit: product.unit,
            sector: product.type === 'ACOGUE' ? 'ACOGUE' : 'PRODUCAO',
            status: product.type === 'ACOGUE' ? ProductionStatus.PENDENTE_ACOGUE : ProductionStatus.PENDENTE_PRODUCAO,
          },
        })
      }
    }

    // Atualizar perda total no pedido
    if (pesoPerdaTotal > 0) {
      await prisma.order.update({
        where: { id: order.id },
        data: { pesoPerdaTotal },
      })
    }

    // Criar logística se delivery
    if (deliveryType === 'DELIVERY' && neighborhoodId) {
      const neighborhood = await prisma.neighborhood.findUnique({ where: { id: neighborhoodId } })
      await prisma.orderLogistics.create({
        data: {
          orderId: order.id,
          option: deliveryOption as DeliveryOption,
          neighborhoodId,
          deliveryFee: parseFloat(deliveryFee || 0),
          estimatedTime: neighborhood?.estimatedTime || null,
          paymentStatus: 'PENDENTE',
        },
      })
    }

    const orderCompleto = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        items: { include: { product: true } },
        productions: true,
        logistics: { include: { neighborhood: true } },
        losses: { include: { product: true } },
        neighborhood: true,
      },
    })

    return NextResponse.json({ order: orderCompleto }, { status: 201 })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ message: err.message || 'Erro ao criar pedido' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: { include: { product: true } },
        neighborhood: true,
        productions: true,
        logistics: { include: { neighborhood: true } },
        losses: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    return NextResponse.json(orders)
  } catch {
    return NextResponse.json([], { status: 500 })
  }
}