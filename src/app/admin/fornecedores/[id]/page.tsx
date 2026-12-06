export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'

export default async function FornecedorDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const fornecedor = await prisma.fornecedor.findUnique({
    where: { id },
    include: {
      notasFiscais: {
        include: { itens: { include: { produto: true, insumo: true } } },
        orderBy: { createdAt: 'desc' },
      },
      insumos: true,
    },
  })

  if (!fornecedor) return notFound()

  // Calcular resumo financeiro
  const notas = fornecedor.notasFiscais
  const totalGeral = notas.reduce((acc, n) => acc + Number(n.valorTotal), 0)
  const notasPendentes = notas.filter(
    (n) => n.statusPagamento === 'PENDENTE' || n.statusPagamento === 'VENCIDO'
  )
  const totalPendentes = notasPendentes.reduce((acc, n) => acc + Number(n.valorTotal), 0)
  const ticketMedio = notas.length > 0 ? totalGeral / notas.length : 0

  // Notas do mês atual
  const agora = new Date()
  const notasMes = notas.filter(
    (n) =>
      n.createdAt.getMonth() === agora.getMonth() &&
      n.createdAt.getFullYear() === agora.getFullYear()
  )
  const totalMes = notasMes.reduce((acc, n) => acc + Number(n.valorTotal), 0)

  // Raio-X de produtos/insumos comprados deste fornecedor
  const produtosComprados: Record<
    string,
    {
      nome: string
      tipo: 'PRODUTO' | 'INSUMO'
      menorPreco: number
      maiorPreco: number
      ultimoPreco: number
      quantidadeTotal: number
      unidade: string
      ultimaCompra: Date
    }
  > = {}

  notas.forEach((nota) => {
    nota.itens.forEach((item) => {
      const chave =
        item.vinculoTipo === 'PRODUTO' && item.produto
          ? `P-${item.produtoId}`
          : item.vinculoTipo === 'INSUMO' && item.insumo
            ? `I-${item.insumoId}`
            : null

      if (!chave) return

      const preco = Number(item.valorUnitario)
      const qtd = Number(item.quantidade)
      const unidade = item.unidade
      const data = new Date(nota.createdAt)

      if (!produtosComprados[chave]) {
        produtosComprados[chave] = {
          nome:
            item.vinculoTipo === 'PRODUTO' && item.produto
              ? item.produto.name
              : item.vinculoTipo === 'INSUMO' && item.insumo
                ? item.insumo.nome
                : item.descricaoNota,
          tipo: item.vinculoTipo === 'PRODUTO' ? 'PRODUTO' : 'INSUMO',
          menorPreco: preco,
          maiorPreco: preco,
          ultimoPreco: preco,
          quantidadeTotal: qtd,
          unidade,
          ultimaCompra: data,
        }
      } else {
        const p = produtosComprados[chave]
        p.menorPreco = Math.min(p.menorPreco, preco)
        p.maiorPreco = Math.max(p.maiorPreco, preco)
        p.ultimoPreco = preco
        p.quantidadeTotal += qtd
        if (data > p.ultimaCompra) p.ultimaCompra = data
      }
    })
  })

  return (
    <div className="space-y-6">
      {/* Cabeçalho com resumo financeiro */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold">{fornecedor.razaoSocial}</h1>
              {fornecedor.ativo ? (
                <Badge variant="success" className="text-xs">Ativo</Badge>
              ) : (
                <Badge variant="destructive" className="text-xs">Inativo</Badge>
              )}
            </div>
            {fornecedor.nomeFantasia && (
              <p className="text-sm text-muted-foreground">{fornecedor.nomeFantasia}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {fornecedor.categoriaFornecimento} • CNPJ: {fornecedor.cnpjCpf}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Card className="p-3 min-w-[150px]">
              <CardContent className="p-0">
                <div className="text-xs text-muted-foreground">Total Comprado no Mês</div>
                <div className="font-bold">{formatCurrency(totalMes)}</div>
              </CardContent>
            </Card>
            <Card className="p-3 min-w-[150px]">
              <CardContent className="p-0">
                <div className="text-xs text-muted-foreground">Total Geral Histórico</div>
                <div className="font-bold">{formatCurrency(totalGeral)}</div>
              </CardContent>
            </Card>
            <Card className="p-3 min-w-[150px]">
              <CardContent className="p-0">
                <div className="text-xs text-muted-foreground">Ticket Médio por Nota</div>
                <div className="font-bold">{formatCurrency(ticketMedio)}</div>
              </CardContent>
            </Card>
            <Card className="p-3 min-w-[150px]">
              <CardContent className="p-0">
                <div className="text-xs text-muted-foreground">Notas Pendentes</div>
                <div className="font-bold text-orange-600">{formatCurrency(totalPendentes)}</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Contatos */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 border-t pt-4">
          <div>
            <p className="text-xs text-muted-foreground">Vendedor / Contato</p>
            <p className="font-medium">{fornecedor.nomeContato || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">WhatsApp</p>
            {fornecedor.telefoneWhatsapp ? (
              <a
                href={`https://wa.me/${fornecedor.telefoneWhatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-medium hover:underline"
              >
                Abrir WhatsApp
              </a>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Prazo de Pagamento</p>
            <p className="font-medium">{fornecedor.prazoPagamentoPadrao || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Cidade / Estado</p>
            <p className="font-medium">
              {fornecedor.cidade} - {fornecedor.estado}
            </p>
          </div>
        </div>
      </div>

      {/* Abas */}
      <div className="flex gap-2 border-b border-border mb-4">
        <button className="border-b-2 border-primary pb-2 text-primary font-medium">Histórico de Compras</button>
        <button className="text-muted-foreground hover:text-primary transition-colors">Raio-X de Preços</button>
        <button className="text-muted-foreground hover:text-primary transition-colors">Observações</button>
      </div>

      {/* Aba: Histórico de Compras */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold">Histórico de Compras</h2>

        {notas.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            Nenhuma nota fiscal cadastrada para este fornecedor.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Número da Nota</th>
                  <th className="p-3 text-center">Data Emissão</th>
                  <th className="p-3 text-right">Valor Total</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-center">Itens</th>
                  <th className="p-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {notas.map((nota) => {
                  const statusCor =
                    nota.statusPagamento === 'PAGO'
                      ? 'bg-green-50 text-green-600 border-green-100'
                      : nota.statusPagamento === 'VENCIDO'
                        ? 'bg-red-50 text-red-600 border-red-100'
                        : 'bg-orange-50 text-orange-600 border-orange-100'

                  return (
                    <tr key={nota.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 font-mono text-sm">{nota.numeroNota}</td>
                      <td className="p-3 text-center">
                        {new Date(nota.dataEmissao).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="p-3 text-right font-medium">
                        {formatCurrency(nota.valorTotal)}
                      </td>
                      <td className="p-3 text-center">
                        <Badge variant="outline" className={`text-xs ${statusCor}`}>
                          {nota.statusPagamento}
                        </Badge>
                      </td>
                      <td className="p-3 text-center">{nota.itens.length}</td>
                      <td className="p-3">
                        <button className="text-primary text-sm hover:underline">
                          Ver Itens
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Aba: Raio-X de Preços (resumo visual) */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold">Raio-X de Produtos & Evolução de Preços</h2>
        <p className="text-sm text-muted-foreground">
          Menor, maior e último preço pago por este fornecedor — ideal para negociar descontos.
        </p>

        {Object.values(produtosComprados).length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            Nenhum produto vinculado a notas deste fornecedor.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Produto / Insumo</th>
                  <th className="p-3 text-center">Tipo</th>
                  <th className="p-3 text-right">Menor Preço</th>
                  <th className="p-3 text-right">Maior Preço</th>
                  <th className="p-3 text-right">Último Preço</th>
                  <th className="p-3 text-right">Qtde Total</th>
                  <th className="p-3 text-center">Última Compra</th>
                </tr>
              </thead>
              <tbody>
                {Object.values(produtosComprados).map((p) => {
                  const variacao =
                    p.maiorPreco > 0
                      ? (((p.ultimoPreco - p.menorPreco) / p.menorPreco) * 100).toFixed(0)
                      : '0'
                  return (
                    <tr key={`${p.tipo}-${p.nome}`} className="border-b hover:bg-muted/50">
                      <td className="p-3 font-medium">{p.nome}</td>
                      <td className="p-3 text-center">
                        <Badge variant="outline" className="text-xs">
                          {p.tipo === 'PRODUTO' ? 'Produto' : 'Insumo'}
                        </Badge>
                      </td>
                      <td className="p-3 text-right">
                        {formatCurrency(p.menorPreco)}
                      </td>
                      <td className="p-3 text-right">{formatCurrency(p.maiorPreco)}</td>
                      <td className="p-3 text-right font-medium">
                        {formatCurrency(p.ultimoPreco)}
                      </td>
                      <td className="p-3 text-right">{p.quantidadeTotal.toFixed(2)} {p.unidade}</td>
                      <td className="p-3 text-center text-xs text-muted-foreground">
                        {p.ultimaCompra.toLocaleDateString('pt-BR')}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}