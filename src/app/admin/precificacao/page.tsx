'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Plus, Save, Trash2, Calculator, ShoppingCart, Edit, RefreshCw, AlertTriangle } from 'lucide-react'

type Insumo = any
type Produto = any
type FichaTecnica = any

function formatBrasileiro(valor: number, decimais = 2): string {
  return valor.toFixed(decimais).replace('.', ',')
}

function parseBrasileiro(valor: string): number {
  return parseFloat(valor.replace(',', '.')) || 0
}

function calcularCustoReal(precoCompra: number, perda: number): number {
  const d = 1 - perda / 100
  if (d <= 0) return precoCompra
  return precoCompra / d
}

function calcularCustoItem(insumo: Insumo, qtd: number, unidade: string): number {
  const real = calcularCustoReal(insumo.precoCompra, insumo.fatorPerdaPercentual)
  if (unidade === 'KG') return real * qtd
  if (unidade === 'G') return (real / 1000) * qtd
  return real * qtd
}

function calcularPrecoSugerido(custoUnitario: number, margem: number, fixos: number): number {
  const m = margem / 100
  const f = fixos / 100
  const d = 1 - m - f
  if (d <= 0) return custoUnitario
  return custoUnitario / d
}

export default function PrecificacaoPage() {
  const [activeTab, setActiveTab] = useState<'insumos' | 'fichas'>('insumos')
  const [insumos, setInsumos] = useState<Insumo[]>([])
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [fichas, setFichas] = useState<FichaTecnica[]>([])
  const [loading, setLoading] = useState(true)
  const [editandoInsumoId, setEditandoInsumoId] = useState<number | null>(null)
  const [editandoFichaId, setEditandoFichaId] = useState<number | null>(null)

  const [dadosFicha, setDadosFicha] = useState({
    produtoId: '',
    rendimento: '1',
    margem: '45',
    fixos: '10',
  })
  const [itensFicha, setItensFicha] = useState<any[]>([])

  useEffect(() => {
    carregarDados()
  }, [])

  async function carregarDados() {
    try {
      const [ins, prod, fich] = await Promise.all([
        prisma.insumo.findMany({ orderBy: { nome: 'asc' } }),
        prisma.product.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
        prisma.fichaTecnica.findMany({
          include: { produto: true, itens: { include: { insumo: true } } },
          orderBy: { updatedAt: 'desc' },
        }),
      ])
      setInsumos(ins)
      setProdutos(prod)
      setFichas(fich)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function salvarInsumoLine(id: number, campo: string, valor: string) {
    const insumo = insumos.find((i) => i.id === id)
    if (!insumo) return

    const dados: any = { ...insumo }
    if (campo === 'nome') dados.nome = valor
    if (campo === 'unidadeCompra') dados.unidadeCompra = valor as any
    if (campo === 'precoCompra') dados.precoCompra = parseBrasileiro(valor)
    if (campo === 'fatorPerdaPercentual') dados.fatorPerdaPercentual = parseBrasileiro(valor)

    const custoReal = calcularCustoReal(dados.precoCompra, dados.fatorPerdaPercentual)
    dados.custoRealPorUnidade = custoReal

    try {
      const res = await fetch('/api/insumos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...dados }),
      })
      if (res.ok) {
        const atualizado = await res.json()
        setInsumos(insumos.map((i) => (i.id === id ? atualizado : i)))
      }
    } catch (err) {
      console.error(err)
    }
  }

  async function excluirInsumo(id: number) {
    if (!confirm('Excluir este insumo?')) return
    try {
      await fetch(`/api/insumos?id=${id}`, { method: 'DELETE' })
      setInsumos(insumos.filter((i) => i.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  async function adicionarInsumoRapido() {
    const novo = await fetch('/api/insumos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: 'Novo Insumo',
        unidadeCompra: 'UN',
        precoCompra: 0,
        fatorPerdaPercentual: 0,
      }),
    })
    const data = await novo.json()
    setInsumos([...insumos, data])
    setEditandoInsumoId(data.id)
  }

  // ==================== FICHAS TÉCNICAS ====================

  const fichaEditando = fichas.find((f) => f.id === editandoFichaId)

  const totaisFicha = useMemo(() => {
    let custoTotal = 0
    const itensComCusto = itensFicha.map((it) => {
      const insumo = insumos.find((i) => i.id === it.insumoId)
      const custo = insumo ? calcularCustoItem(insumo, parseBrasileiro(it.quantidade), it.unidade) : 0
      custoTotal += custo
      return { ...it, custoItem: custo }
    })
    const rendimento = parseBrasileiro(dadosFicha.rendimento) || 1
    const custoUnitario = custoTotal / rendimento
    const precoSugerido = calcularPrecoSugerido(
      custoUnitario,
      parseBrasileiro(dadosFicha.margem),
      parseBrasileiro(dadosFicha.fixos)
    )
    return { itensComCusto, custoTotal, custoUnitario, precoSugerido, rendimento }
  }, [itensFicha, dadosFicha, insumos])

  async function salvarFichaTecnica() {
    if (!dadosFicha.produtoId) {
      alert('Selecione o produto')
      return
    }

    const payload = {
      id: editandoFichaId || undefined,
      produtoId: parseInt(dadosFicha.produtoId),
      rendimentoQuantidade: dadosFicha.rendimento,
      margemLucroDesejada: dadosFicha.margem,
      custosFixosPercentual: dadosFicha.fixos,
      itens: itensFicha.map((it) => ({
        insumoId: it.insumoId,
        quantidadeUsada: it.quantidade,
        unidadeUso: it.unidade,
      })),
    }

    try {
      const res = await fetch('/api/fichas-tecnicas', {
        method: editandoFichaId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        setFichas((prev) =>
          editandoFichaId
            ? prev.map((f) => (f.id === data.id ? data : f))
            : [data, ...prev]
        )
        setEditandoFichaId(null)
        setDadosFicha({ produtoId: '', rendimento: '1', margem: '45', fixos: '10' })
        setItensFicha([])
      } else {
        alert(data.message || 'Erro ao salvar')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao salvar ficha técnica')
    }
  }

  async function excluirFicha(id: number) {
    if (!confirm('Excluir esta ficha técnica?')) return
    try {
      await fetch(`/api/fichas-tecnicas?id=${id}`, { method: 'DELETE' })
      setFichas(fichas.filter((f) => f.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  function iniciarNovaFicha() {
    setEditandoFichaId(null)
    setDadosFicha({ produtoId: '', rendimento: '1', margem: '45', fixos: '10' })
    setItensFicha([])
  }

  function editarFichaExistente(ficha: FichaTecnica) {
    setEditandoFichaId(ficha.id)
    setDadosFicha({
      produtoId: String(ficha.produtoId),
      rendimento: String(ficha.rendimentoQuantidade),
      margem: String(ficha.margemLucroDesejada),
      fixos: String(ficha.custosFixosPercentual),
    })
    setItensFicha(
      ficha.itens.map((it: any) => ({
        id: it.id,
        insumoId: it.insumoId,
        insumoNome: it.insumo.nome,
        quantidade: String(it.quantidadeUsada),
        unidade: it.unidadeUso as 'G' | 'KG' | 'UN',
        custoItem: it.custoCalculadoItem,
      }))
    )
  }

  function adicionarItemFicha() {
    setItensFicha([
      ...itensFicha,
      { insumoId: 0, insumoNome: '', quantidade: '0', unidade: 'UN', custoItem: 0 },
    ])
  }

  function removerItemFicha(index: number) {
    setItensFicha(itensFicha.filter((_, i) => i !== index))
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Ficha Técnica e Precificação</h1>
        <p className="text-muted-foreground">
          Custo de produção, margem de lucro e preços de venda — Fábrica de Espetos, Pentecoste - CE
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="insumos" onClick={() => setActiveTab('insumos')}>
            <Calculator className="h-4 w-4 mr-2" /> Matérias-Primas e Insumos
          </TabsTrigger>
          <TabsTrigger value="fichas" onClick={() => setActiveTab('fichas')}>
            <ShoppingCart className="h-4 w-4 mr-2" /> Fichas Técnicas
          </TabsTrigger>
        </TabsList>

        {activeTab === 'insumos' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <CardHeader>
                <CardTitle>Insumos — Edição Inline (Preços Reais do Dia)</CardTitle>
              </CardHeader>
              <Button onClick={adicionarInsumoRapido}>
                <Plus className="h-4 w-4 mr-1" /> Novo Insumo Rápido
              </Button>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="p-3">Nome do Insumo</th>
                        <th className="p-3 text-center">Unid. Compra</th>
                        <th className="p-3 text-right">Preço Compra (R$)</th>
                        <th className="p-3 text-center">% Perda</th>
                        <th className="p-3 text-right">Custo Real Líquido</th>
                        <th className="p-3 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {insumos.map((insumo) => {
                        const editando = editandoInsumoId === insumo.id
                        const custoReal = calcularCustoReal(
                          insumo.precoCompra,
                          insumo.fatorPerdaPercentual
                        )
                        return (
                          <tr key={insumo.id} className="border-b">
                            <td className="p-3">
                              {editando ? (
                                <Input
                                  value={insumo.nome}
                                  onChange={(e) => salvarInsumoLine(insumo.id, 'nome', e.target.value)}
                                  className="text-sm h-8 w-full"
                                  autoFocus
                                />
                              ) : (
                                insumo.nome
                              )}
                            </td>
                            <td className="p-3 text-center">
                              {editando ? (
                                <Select
                                  value={insumo.unidadeCompra}
                                  onValueChange={(v) => salvarInsumoLine(insumo.id, 'unidadeCompra', v)}
                                >
                                  <SelectTrigger className="w-full text-xs p-1">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="KG">KG</SelectItem>
                                    <SelectItem value="UN">UN</SelectItem>
                                    <SelectItem value="LT">LT</SelectItem>
                                    <SelectItem value="PCT">PCT</SelectItem>
                                  </SelectContent>
                                </Select>
                              ) : (
                                <span className="capitalize text-xs">{insumo.unidadeCompra}</span>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <Input
                                type="text"
                                value={formatBrasileiro(insumo.precoCompra, 2)}
                                onChange={(e) =>
                                  salvarInsumoLine(insumo.id, 'precoCompra', e.target.value)
                                }
                                className="text-sm h-8 w-24 text-right font-mono"
                              />
                            </td>
                            <td className="p-3 text-center">
                              <Input
                                type="text"
                                value={formatBrasileiro(insumo.fatorPerdaPercentual, 1)}
                                onChange={(e) =>
                                  salvarInsumoLine(insumo.id, 'fatorPerdaPercentual', e.target.value)
                                }
                                className="text-sm h-8 w-16 text-center font-mono"
                              />
                            </td>
                            <td className="p-3 text-right font-bold">
                              {formatCurrency(custoReal)}
                            </td>
                            <td className="p-3">
                              {editando ? (
                                <div className="flex gap-1">
                                  <Button size="sm" onClick={() => setEditandoInsumoId(null)}>
                                    <Save className="h-3 w-3" />
                                  </Button>
                                  <Button variant="outline" size="sm" onClick={() => setEditandoInsumoId(null)}>
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              ) : (
                                <div className="flex gap-1">
                                  <Button size="sm" onClick={() => setEditandoInsumoId(insumo.id)}>
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                  <Button variant="destructive" size="sm" onClick={() => excluirInsumo(insumo.id)}>
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="p-4 bg-amber-50 border border-amber-100 rounded-lg">
              <AlertTriangle className="h-4 w-4 mr-1 text-amber-600" />
              <span className="text-sm text-amber-800">
                Alterar o preço de compra ou a % de perda recalcula automaticamente o custo de
                <strong>todas as fichas técnicas</strong> que utilizam este insumo.
              </span>
            </div>
          </div>
        )}

        {activeTab === 'fichas' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Fichas Técnicas Cadastradas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {fichas.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      Nenhuma ficha técnica cadastrada.
                    </p>
                  ) : (
                    fichas.map((ficha) => (
                      <div
                        key={ficha.id}
                        className="flex items-center justify-between p-3 border rounded-lg bg-card"
                      >
                        <div>
                          <h4 className="font-semibold">{ficha.produto.name}</h4>
                          <p className="text-xs text-muted-foreground">
                            Custo/un: {formatCurrency(ficha.custoUnitario)} •
                            Sugerido: {formatCurrency(ficha.precoVendaSugerido)} •
                            Margem: {ficha.margemLucroDesejada}%
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            onClick={() => editarFichaExistente(ficha)}
                            className="bg-primary text-primary-foreground"
                          >
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => excluirFicha(ficha.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex items-center justify-between">
                <CardTitle>
                  {editandoFichaId ? 'Editar Ficha Técnica' : 'Nova Ficha Técnica'}
                </CardTitle>
                <Button onClick={iniciarNovaFicha} variant="outline">
                  <RefreshCw className="h-3 w-3 mr-1" /> Novo
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Produto</label>
                    <select
                      value={dadosFicha.produtoId}
                      onChange={(e) => setDadosFicha({ ...dadosFicha, produtoId: e.target.value })}
                      className="w-full border border-input rounded-md px-3 py-2 bg-background text-sm"
                    >
                      <option value="">Selecione o produto</option>
                      {produtos.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Rendimento (un)</label>
                    <Input
                      type="text"
                      value={dadosFicha.rendimento}
                      onChange={(e) => setDadosFicha({ ...dadosFicha, rendimento: e.target.value })}
                      className="text-sm h-8"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Margem Lucro (%)</label>
                    <Input
                      type="text"
                      value={dadosFicha.margem}
                      onChange={(e) => setDadosFicha({ ...dadosFicha, margem: e.target.value })}
                      className="text-sm h-8"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Custos Fixos (%)</label>
                    <Input
                      type="text"
                      value={dadosFicha.fixos}
                      onChange={(e) => setDadosFicha({ ...dadosFicha, fixos: e.target.value })}
                      className="text-sm h-8"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-medium text-muted-foreground">Ingredientes</label>
                    <Button size="sm" onClick={adicionarItemFicha}>
                      <Plus className="h-3 w-3 mr-1" /> Adicionar Ingrediente
                    </Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b text-left text-muted-foreground">
                          <th className="p-2">Ingrediente</th>
                          <th className="p-2 text-center">Qtde</th>
                          <th className="p-2 text-center">Unid.</th>
                          <th className="p-2 text-right">Custo Item (R$)</th>
                          <th className="p-2 text-center">Impacto %</th>
                          <th className="p-2 text-right">Ação</th>
                        </tr>
                      </thead>
                      <tbody>
                        {itensFicha.map((it, idx) => {
                          const insumo = insumos.find((i) => i.id === it.insumoId)
                          const impacto =
                            totaisFicha.custoTotal > 0
                              ? (it.custoItem / totaisFicha.custoTotal) * 100
                              : 0
                          return (
                            <tr key={idx} className="border-b">
                              <td className="p-2">
                                <select
                                  value={String(it.insumoId)}
                                  onChange={(e) => {
                                    const novoId = parseInt(e.target.value)
                                    const ins = insumos.find((i) => i.id === novoId)
                                    setItensFicha(
                                      itensFicha.map((x, i) =>
                                        i === idx
                                          ? {
                                              ...x,
                                              insumoId: novoId,
                                              insumoNome: ins?.nome || '',
                                            }
                                          : x
                                      )
                                    )
                                  }}
                                  className="border border-input rounded-md px-2 py-1 bg-background text-sm w-full"
                                >
                                  <option value="">Selecione...</option>
                                  {insumos.map((i) => (
                                    <option key={i.id} value={i.id}>
                                      {i.nome}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-2 text-center">
                                <Input
                                  type="text"
                                  value={it.quantidade}
                                  onChange={(e) => {
                                    setItensFicha(
                                      itensFicha.map((x, i) =>
                                        i === idx ? { ...x, quantidade: e.target.value } : x
                                      )
                                    )
                                  }}
                                  className="text-sm h-7 w-20 text-center font-mono"
                                />
                              </td>
                              <td className="p-2 text-center">
                                <select
                                  value={it.unidade}
                                  onChange={(e) => {
                                    setItensFicha(
                                      itensFicha.map((x, i) =>
                                        i === idx ? { ...x, unidade: e.target.value } : x
                                      )
                                    )
                                  }}
                                  className="border border-input rounded-md px-2 py-1 bg-background text-sm w-full"
                                >
                                  <option value="G">g</option>
                                  <option value="KG">kg</option>
                                  <option value="UN">un</option>
                                </select>
                              </td>
                              <td className="p-2 text-right font-mono">
                                {formatCurrency(it.custoItem, 2)}
                              </td>
                              <td className="p-2 text-center">
                                <span className="text-xs">{impacto.toFixed(0)}%</span>
                              </td>
                              <td className="p-2">
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => removerItemFicha(idx)}
                                  className="h-7 w-7 p-0"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-semibold">Resultado Financeiro em Tempo Real</h5>
                    <Badge variant="secondary">Atualiza ao digitar</Badge>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-3 rounded-lg bg-muted/50 border">
                      <div className="text-xs text-muted-foreground">Custo Total da Receita</div>
                      <div className="font-bold text-lg">{formatCurrency(totaisFicha.custoTotal)}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50 border">
                      <div className="text-xs text-muted-foreground">Custo por Unidade/Kg</div>
                      <div className="font-bold text-lg">{formatCurrency(totaisFicha.custoUnitario)}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50 border">
                      <div className="text-xs text-muted-foreground">Preço Sugerido de Venda</div>
                      <div className="font-bold text-lg text-primary">{formatCurrency(totaisFicha.precoSugerido)}</div>
                    </div>
                  </div>
                  <Button
                    onClick={salvarFichaTecnica}
                    className="w-full mt-4 bg-primary text-primary-foreground py-2 font-bold"
                  >
                    Salvar Ficha e Atualizar Preços no Site
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </Tabs>
    </div>
  )
}